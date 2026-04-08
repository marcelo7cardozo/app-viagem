import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator, Alert, Share,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, CATEGORIES } from '../constants';
import { getExpenses, getActiveTrip, formatCurrency } from '../storage';
import { generateTravelReport, generatePDFReport } from '../storage/aiService';

export default function ReportScreen() {
  const [expenses, setExpenses] = useState([]);
  const [trip, setTrip] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [report, setReport] = useState(null);

  useFocusEffect(useCallback(() => {
    (async () => {
      const activeTrip = await getActiveTrip();
      setTrip(activeTrip);
      if (activeTrip) {
        const exp = await getExpenses(activeTrip.id);
        setExpenses(exp);
      } else {
        setExpenses([]);
      }
    })();
  }, []));

  const total = expenses.reduce((s, e) => s + Number(e.valor), 0);
  const catTotals = {};
  expenses.forEach(e => { catTotals[e.categoria] = (catTotals[e.categoria] || 0) + Number(e.valor); });

  const handleGenerate = async () => {
    if (expenses.length === 0) { Alert.alert('Sem gastos', 'Registre gastos antes de gerar o relatório.'); return; }
    setGenerating(true);
    const result = await generateTravelReport(trip || {}, expenses);
    setGenerating(false);
    if (result.success) {
      setReport(result.report);
    } else {
      Alert.alert('Erro', 'Não foi possível gerar o relatório. Verifique sua chave da API.');
    }
  };

  const handleShare = async () => {
    if (!report) return;
    await Share.share({ message: report, title: 'Relatório de Viagem' });
  };

  const handlePdf = async () => {
    if (!report) return;
    setGenerating(true);
    const result = await generatePDFReport(trip || {}, expenses, report);
    setGenerating(false);
    if (!result.success) {
      Alert.alert('Erro', 'Não foi possível gerar PDF.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Resumo */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>{trip?.name || 'Viagem atual'}</Text>
        <Text style={styles.summaryTotal}>{formatCurrency(total)}</Text>
        <Text style={styles.summaryMeta}>{expenses.length} gastos registrados</Text>
      </View>

      {/* Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Resumo por categoria</Text>
        {Object.entries(catTotals).sort((a, b) => b[1] - a[1]).map(([cat, val]) => {
          const c = CATEGORIES[cat] || CATEGORIES.outros;
          const pct = total > 0 ? ((val / total) * 100).toFixed(0) : 0;
          return (
            <View key={cat} style={styles.catRow}>
              <View style={[styles.catDot, { backgroundColor: c.color }]} />
              <Text style={styles.catName}>{c.icon} {c.label}</Text>
              <Text style={styles.catPct}>{pct}%</Text>
              <Text style={styles.catVal}>{formatCurrency(val)}</Text>
            </View>
          );
        })}
        {Object.keys(catTotals).length === 0 && (
          <Text style={styles.noData}>Nenhum gasto registrado ainda</Text>
        )}
      </View>

      {/* Botão gerar */}
      {!report && (
        <TouchableOpacity
          style={[styles.generateBtn, generating && { opacity: 0.7 }]}
          onPress={handleGenerate}
          disabled={generating}
        >
          {generating ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <ActivityIndicator color="#fff" />
              <Text style={styles.generateBtnText}>Gerando com IA...</Text>
            </View>
          ) : (
            <Text style={styles.generateBtnText}>✨ Gerar relatório com IA</Text>
          )}
        </TouchableOpacity>
      )}

      {/* Relatório gerado */}
      {report && (
        <View style={styles.reportWrap}>
          <View style={styles.reportHeader}>
            <Text style={styles.reportTitle}>📄 Relatório gerado</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity onPress={handlePdf} style={styles.shareBtn}>
                <Text style={styles.shareBtnText}>PDF</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleShare} style={styles.shareBtn}>
                <Text style={styles.shareBtnText}>Compartilhar</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.reportText}>{report}</Text>
          <TouchableOpacity style={styles.regenBtn} onPress={() => { setReport(null); }}>
            <Text style={styles.regenText}>Regenerar</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  summaryCard: {
    margin: 16, padding: 20, backgroundColor: COLORS.primary,
    borderRadius: 20, alignItems: 'center',
  },
  summaryTitle: { fontSize: 15, color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
  summaryTotal: { fontSize: 38, fontWeight: '700', color: '#fff' },
  summaryMeta: { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 4 },
  section: {
    marginHorizontal: 16, marginBottom: 16, backgroundColor: COLORS.white,
    borderRadius: 16, padding: 16, borderWidth: 0.5, borderColor: COLORS.border,
  },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 14 },
  catRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  catDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  catName: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  catPct: { fontSize: 13, color: COLORS.textMuted, marginRight: 10 },
  catVal: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, minWidth: 80, textAlign: 'right' },
  noData: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', paddingVertical: 16 },
  generateBtn: {
    marginHorizontal: 16, marginBottom: 16, backgroundColor: COLORS.primary,
    borderRadius: 14, paddingVertical: 16, alignItems: 'center',
  },
  generateBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  reportWrap: {
    marginHorizontal: 16, backgroundColor: COLORS.white,
    borderRadius: 16, padding: 16, borderWidth: 0.5, borderColor: COLORS.border,
  },
  reportHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  reportTitle: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  shareBtn: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  shareBtnText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
  reportText: { fontSize: 13, color: COLORS.textPrimary, lineHeight: 21 },
  regenBtn: { marginTop: 14, alignItems: 'center' },
  regenText: { color: COLORS.textSecondary, fontSize: 13 },
});
