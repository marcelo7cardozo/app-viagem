import { GEMINI_API_KEY } from '../constants';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export async function analyzeReceiptImage(base64Image, mimeType = 'image/jpeg') {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const requestBody = {
      contents: [{
        parts: [
          { text: `Analise esse comprovante/recibo de gasto de viagem.
Retorne APENAS um JSON (sem usar formatação de bloco Markdown do tipo \`\`\`json) com:
{
  "categoria": uma de [alimentacao, hospedagem, pedagio, lavanderia, transporte, outros],
  "valor": número decimal em reais (ex: 45.90),
  "descricao": nome do estabelecimento ou descrição curta (máx 40 chars),
  "data": data no formato YYYY-MM-DD se visível ou null,
  "observacao": observação útil curta ou null
}
Se não conseguir identificar algo, use null para aquele campo.` 
          },
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          }
        ]
      }]
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();
    let text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Limpar possível formatação markdown do Gemini ("```json...```")
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');
    return { success: true, data: JSON.parse(jsonMatch[0]) };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function generateTravelReport(trip, expenses) {
  try {
    const catTotals = {};
    expenses.forEach(e => {
      catTotals[e.categoria] = (catTotals[e.categoria] || 0) + e.valor;
    });

    const expList = expenses
      .map(e => `- ${e.data || 'sem data'}: ${e.categoria} - ${e.descricao}: R$ ${Number(e.valor).toFixed(2)}${e.observacao ? ' (' + e.observacao + ')' : ''}`)
      .join('\n');

    const total = expenses.reduce((s, e) => s + Number(e.valor), 0);

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const requestBody = {
      contents: [{
        parts: [{
          text: `Gere um relatório de prestação de contas profissional para submeter ao RH/financeiro.

Viagem: ${trip.name}
Destino: ${trip.destination || 'não informado'}
Período: ${trip.startDate || ''} a ${trip.endDate || ''}
Total gasto: R$ ${total.toFixed(2)}

Resumo por categoria:
${Object.entries(catTotals).map(([c, v]) => `- ${c}: R$ ${v.toFixed(2)}`).join('\n')}

Detalhamento dos gastos:
${expList}

Formate o relatório de forma clara e profissional em português (não use formatação excessiva, como # titulos gigantes, pois isso irá para um PDF).`
        }]
      }]
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return { success: true, report: text };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function generatePDFReport(trip, expenses, reportText) {
  try {
    const total = expenses.reduce((s, e) => s + Number(e.valor), 0);
    const expList = expenses
      .map(e => `<tr><td>${e.data || '-'}</td><td>${e.categoria}</td><td>${e.descricao}</td><td>R$ ${Number(e.valor).toFixed(2)}</td></tr>`)
      .join('');
      
    const html = `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; color: #333; }
            h1 { color: #534AB7; border-bottom: 2px solid #534AB7; padding-bottom: 10px; }
            .meta { margin-bottom: 30px; background: #f9f9f9; padding: 15px; border-radius: 8px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background-color: #f2f2f2; }
            .total { font-weight: bold; font-size: 1.2em; text-align: right; padding-top: 20px; }
            .report-text { margin-top: 30px; white-space: pre-wrap; font-size: 0.95em; line-height: 1.5; color: #555; }
          </style>
        </head>
        <body>
          <h1>Relatório de Despesas de Viagem</h1>
          <div class="meta">
            <p><strong>Viagem:</strong> ${trip.name}</p>
            <p><strong>Destino:</strong> ${trip.destination || '-'}</p>
            <p><strong>Período:</strong> ${trip.startDate || ''} a ${trip.endDate || ''}</p>
          </div>
          
          <h3>Lista de Despesas</h3>
          <table>
            <tr><th>Data</th><th>Categoria</th><th>Descrição</th><th>Valor</th></tr>
            ${expList}
          </table>
          
          <p class="total">Total: R$ ${total.toFixed(2)}</p>
          
          <h3>Resumo da IA</h3>
          <div class="report-text">${reportText.replace(/\\n/g, '<br/>')}</div>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

