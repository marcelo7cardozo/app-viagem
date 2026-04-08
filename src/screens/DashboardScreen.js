import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, CATEGORIES } from '../constants';
import { getExpenses, getActiveTrip, formatCurrency, getTodayString } from '../storage';

export default function DashboardScreen({ navigation }) {
  const [expenses, setExpenses] = useState([]);
  const [trip, setTrip] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const activeTrip = await getActiveTrip();
    setTrip(activeTrip);
    if (!activeTrip) return;
    const data = await getExpenses(activeTrip.id);
    setExpenses(data);
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const total = expenses.reduce((s, e) => s + Number(e.valor), 0);
  const today = expenses.filter(e => e.data === getTodayString()).reduce((s, e) => s + Number(e.valor), 0);
  const withReceipt = expenses.filter(e => e.receiptUri).length;

  const catTotals = {};
  expenses.forEach(e => { catTotals[e.categoria] = (catTotals[e.categoria] || 0) + Number(e.valor); });
  const maxCat = Math.max(...Object.values(catTotals), 1);
  const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);

  const recent = expenses.slice(0, 4);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
    >
      {/* Hero card */}
      <View style={styles.heroCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <Text style={styles.heroLabel}>{trip?.name || 'Nenhuma viagem ativa'}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Trips')} style={{ backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 }}>
            <Text style={{ color: '#fff', fontSize: 11, fontWeight: '600' }}>Trocar</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.heroValue}>{formatCurrency(total)}</Text>
        <View style={styles.heroRow}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatVal}>{expenses.length}</Text>
            <Text style={styles.heroStatLbl}>registros</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatVal}>{withReceipt}</Text>
            <Text style={styles.heroStatLbl}>com comprovante</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatVal}>{formatCurrency(today)}</Text>
            <Text style={styles.heroStatLbl}>hoje</Text>
          </View>
        </View>
      </View>

      {/* Categorias */}
      {sortedCats.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Por categoria</Text>
          {sortedCats.map(([cat, val]) => {
            const c = CATEGORIES[cat] || CATEGORIES.outros;
            return (
              <View key={cat} style={styles.catRow}>
                <Text style={styles.catIcon}>{c.icon}</Text>
                <View style={styles.catInfo}>
                  <View style={styles.catHeader}>
                    <Text style={styles.catLabel}>{c.label}</Text>
                    <Text style={styles.catAmount}>{formatCurrency(val)}</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${(val / maxCat) * 100}%`, backgroundColor: c.color }]} />
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Recentes */}
      {recent.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Recentes</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Gastos')}>
              <Text style={styles.seeAll}>ver todos</Text>
            </TouchableOpacity>
          </View>
          {recent.map(e => {
            const c = CATEGORIES[e.categoria] || CATEGORIES.outros;
            return (
              <View key={e.id} style={styles.expItem}>
                <View style={[styles.expIconWrap, { backgroundColor: c.bg }]}>
                  <Text style={styles.expIcon}>{c.icon}</Text>
                </View>
                <View style={styles.expInfo}>
                  <Text style={styles.expDesc} numberOfLines={1}>{e.descricao}</Text>
                  <Text style={styles.expMeta}>{c.label}{e.data ? ' · ' + e.data.split('-').reverse().join('/') : ''}</Text>
                </View>
                <Text style={styles.expAmount}>{formatCurrency(e.valor)}</Text>
              </View>
            );
          })}
        </View>
      )}

      {expenses.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🧾</Text>
          <Text style={styles.emptyTitle}>Nenhum gasto ainda</Text>
          <Text style={styles.emptyText}>Toque no botão + para registrar seu primeiro gasto</Text>
        </View>
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  heroCard: {
    margin: 16, padding: 20, backgroundColor: COLORS.primary,
    borderRadius: 20,
  },
  heroLabel: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginBottom: 4 },
  heroValue: { fontSize: 36, fontWeight: '700', color: '#fff', marginBottom: 16 },
  heroRow: { flexDirection: 'row', alignItems: 'center' },
  heroStat: { flex: 1, alignItems: 'center' },
  heroStatVal: { fontSize: 15, fontWeight: '600', color: '#fff' },
  heroStatLbl: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  heroDivider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.25)' },
  section: {
    marginHorizontal: 16, marginBottom: 16, backgroundColor: COLORS.white,
    borderRadius: 16, padding: 16, borderWidth: 0.5, borderColor: COLORS.border,
  },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 14 },
  seeAll: { fontSize: 13, color: COLORS.primary, marginBottom: 14 },
  catRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  catIcon: { fontSize: 20, marginRight: 10, width: 28, textAlign: 'center' },
  catInfo: { flex: 1 },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  catLabel: { fontSize: 13, color: COLORS.textPrimary },
  catAmount: { fontSize: 13, color: COLORS.textSecondary },
  barTrack: { height: 5, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: 5, borderRadius: 3 },
  expItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  expIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  expIcon: { fontSize: 18 },
  expInfo: { flex: 1 },
  expDesc: { fontSize: 14, fontWeight: '500', color: COLORS.textPrimary },
  expMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  expAmount: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  empty: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 6 },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
});
