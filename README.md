# 📱 Controle de Viagem — App Android

App React Native com Expo para controle de gastos em viagens, com análise de comprovantes por IA.

---

## ✅ O que o app faz

- 📷 **Tira foto do comprovante** e a IA preenche os campos automaticamente
- 🏷️ Categorias: Alimentação, Hospedagem, Pedágio, Lavanderia, Transporte, Outros
- 📊 Resumo visual com gráfico de barras por categoria
- 🔍 Lista de gastos com filtro por categoria
- 📄 **Gera relatório profissional** com IA para enviar ao RH/financeiro
- 💾 Dados salvos localmente no celular (AsyncStorage)

---

## 🚀 Passo a passo para rodar (sem precisar de experiência)

### 1. Instale o Node.js
Acesse https://nodejs.org e instale a versão LTS (botão verde).

### 2. Instale o Expo Go no seu celular Android
Procure "Expo Go" na Play Store e instale.

### 3. Abra o terminal (Prompt de Comando no Windows)
No Windows: pressione Win+R, digite `cmd`, Enter.

### 4. Navegue até a pasta do projeto
```
cd caminho/para/travel-app
```

### 5. Instale as dependências
```
npm install
```
Aguarde — pode demorar 2-3 minutos.

### 6. Configure sua chave da API Anthropic
- Acesse https://console.anthropic.com e crie uma conta
- Vá em "API Keys" e crie uma chave
- Abra o arquivo `src/constants.js`
- Substitua `SUA_CHAVE_AQUI` pela sua chave

### 7. Inicie o app
```
npm start
```

### 8. Escaneie o QR code
Abra o Expo Go no celular e escaneie o QR code que apareceu no terminal.
O app vai abrir no seu celular! 🎉

---

## 📦 Gerar o APK (arquivo instalável)

Para gerar um .apk para instalar em qualquer Android sem precisar do Expo Go:

### 1. Instale o EAS CLI
```
npm install -g eas-cli
```

### 2. Faça login no Expo
```
eas login
```
Crie uma conta gratuita em https://expo.dev se não tiver.

### 3. Configure o build
```
eas build:configure
```

### 4. Gere o APK
```
eas build --platform android --profile preview
```
Aguarde o build na nuvem (5-10 min). Você recebe o link para baixar o .apk por e-mail.

### 5. Instale no celular
Baixe o .apk, abra no celular e instale (pode precisar permitir "fontes desconhecidas" nas configurações de segurança).

---

## 📁 Estrutura do projeto

```
travel-app/
├── App.js                    # Navegação principal
├── app.json                  # Configurações do Expo
├── src/
│   ├── constants.js          # Cores, categorias e chave API
│   ├── screens/
│   │   ├── DashboardScreen.js   # Tela de resumo
│   │   ├── ExpensesScreen.js    # Lista de gastos
│   │   ├── AddExpenseScreen.js  # Adicionar gasto + câmera + IA
│   │   └── ReportScreen.js      # Relatório com IA
│   └── storage/
│       ├── index.js          # Salvar/ler dados locais
│       └── aiService.js      # Integração com API Anthropic
└── assets/                   # Ícones do app (coloque aqui)
```

---

## ⚙️ Personalizações fáceis

**Mudar nome da viagem:** Edite `src/storage/index.js`, função `getDefaultTrips()`

**Adicionar categoria:** Edite `src/constants.js`, objeto `CATEGORIES`

**Mudar cores:** Edite `src/constants.js`, objeto `COLORS`

---

## ❓ Problemas comuns

**"Command not found: npm"** → Reinstale o Node.js

**"Network error" ao analisar foto** → Verifique sua chave da API em `src/constants.js`

**App não abre no celular** → Certifique-se que o celular e o computador estão na mesma rede Wi-Fi
