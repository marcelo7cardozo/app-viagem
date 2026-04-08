import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  Alert, RefreshControl, Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, CATEGORIES } from '../constants';
import { getExpenses, getActiveTrip, deleteExpense, formatCurrency, formatDate } from '../storage';

export default function ExpensesScreen({ navigation }) {
  const [expenses, setExpenses] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState(null);

  const load = async () => {
    const activeTrip = await getActiveTrip();
    if (!activeTrip) { setExpenses([]); return; }
    const data = await getExpenses(activeTrip.id);
    setExpenses(data);
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const handleDelete = (id, desc) => {
    Alert.alert('Excluir gasto', `Excluir "${desc}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => { await deleteExpense(id); load(); } },
    ]);
  };

  const filtered = filter ? expenses.filter(e => e.categoria === filter) : expenses;
  const total = filtered.reduce((s, e) => s + Number(e.valor), 0);

  const renderItem = ({ item: e }) => {
    const c = CATEGORIES[e.categoria] || CATEGORIES.outros;
    return (
      <TouchableOpacity
        style={styles.item}
        onLongPress={() => handleDelete(e.id, e.descricao)}
        activeOpacity={0.7}
      >
        <View style={[styles.iconWrap, { backgroundColor: c.bg }]}>
          <Text style={styles.icon}>{c.icon}</Text>
        </View>
        <View style={styles.itemInfo}>
          <Text style={styles.itemDesc} numberOfLines={1}>{e.descricao}</Text>
          <Text style={styles.itemMeta}>{c.label}{e.data ? ' · ' + formatDate(e.data) : ''}</Text>
          {e.observacao ? <Text style={styles.itemObs} numberOfLines={1}>{e.observacao}</Text> : null}
        </View>
        <View style={styles.itemRight}>
          <Text style={styles.itemAmount}>{formatCurrency(e.valor)}</Text>
          {e.receiptUri && <Text style={styles.receiptBadge}>📎</Text>}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Filtros por categoria */}
      <View style={styles.filterWrap}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[{ key: null, label: 'Todos' }, ...Object.entries(CATEGORIES).map(([k, v]) => ({ key: k, label: v.icon + ' ' + v.label }))]}
          keyExtractor={item => String(item.key)}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterChip, filter === item.key && styles.filterChipActive]}
              onPress={() => setFilter(item.key)}
            >
              <Text style={[styles.filterChipText, filter === item.key && styles.filterChipTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Total filtrado */}
      <View style={styles.totalBar}>
        <Text style={styles.totalLabel}>{filtered.length} gasto{filtered.length !== 1 ? 's' : ''}</Text>
        <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        contentContainerStyle={filtered.length === 0 ? styles.emptyList : { paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🧾</Text>
            <Text style={styles.emptyTitle}>Nenhum gasto aqui</Text>
            <Text style={styles.emptyText}>Toque em + para registrar</Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      <Text style={styles.hint}>Segure um item para excluir</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  filterWrap: { paddingVertical: 12, backgroundColor: COLORS.white, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 7,
    backgroundColor: COLORS.background, borderRadius: 20,
    borderWidth: 0.5, borderColor: COLORS.border,
  },
  filterChipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  filterChipText: { fontSize: 13, color: COLORS.textSecondary },
  filterChipTextActive: { color: COLORS.primary, fontWeight: '600' },
  totalBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10, backgroundColor: COLORS.white,
    borderBottomWidth: 0.5, borderBottomColor: COLORS.border,
  },
  totalLabel: { fontSize: 13, color: COLORS.textSecondary },
  totalValue: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  item: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, paddingHorizontal: 16, paddingVertical: 14,
  },
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  icon: { fontSize: 20 },
  itemInfo: { flex: 1 },
  itemDesc: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  itemMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  itemObs: { fontSize: 12, color: COLORS.textMuted, marginTop: 2, fontStyle: 'italic' },
  itemRight: { alignItems: 'flex-end' },
  itemAmount: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  receiptBadge: { fontSize: 13, marginTop: 3 },
  separator: { height: 0.5, backgroundColor: COLORS.border, marginLeft: 72 },
  emptyList: { flex: 1, justifyContent: 'center' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 6 },
  emptyText: { fontSize: 14, color: COLORS.textSecondary },
  hint: { textAlign: 'center', fontSize: 11, color: COLORS.textMuted, paddingBottom: 12, paddingTop: 4 },
});
