import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getTrips, setActiveTrip, formatDate } from '../storage';
import { COLORS } from '../constants';

export default function TripsScreen({ navigation }) {
  const [trips, setTrips] = useState([]);

  useFocusEffect(useCallback(() => {
    load();
  }, []));

  const load = async () => {
    const data = await getTrips();
    setTrips(data);
  };

  const handleSetActive = async (id) => {
    await setActiveTrip(id);
    load();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.addBtn}
        onPress={() => navigation.navigate('AddTrip')}
      >
        <Text style={styles.addBtnText}>+ Nova Viagem</Text>
      </TouchableOpacity>

      <FlatList
        data={trips}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[styles.tripItem, item.active && styles.tripItemActive]}
            onPress={() => handleSetActive(item.id)}
          >
            <View style={styles.tripInfo}>
              <Text style={styles.tripName}>{item.name}</Text>
              <Text style={styles.tripMeta}>
                {item.destination ? `${item.destination} • ` : ''}
                {formatDate(item.startDate)} {item.endDate ? `a ${formatDate(item.endDate)}` : ''}
              </Text>
            </View>
            <View>
              {item.active ? (
                <View style={styles.activeBadge}><Text style={styles.activeText}>Ativa</Text></View>
              ) : (
                <Text style={styles.selectText}>Ativar</Text>
              )}
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  addBtn: {
    margin: 16, backgroundColor: COLORS.primary, borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
  },
  addBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '600' },
  tripItem: {
    flexDirection: 'row', backgroundColor: COLORS.white, padding: 16,
    marginHorizontal: 16, marginBottom: 12, borderRadius: 12,
    alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: COLORS.border,
  },
  tripItemActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  tripInfo: { flex: 1 },
  tripName: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 4 },
  tripMeta: { fontSize: 13, color: COLORS.textSecondary },
  activeBadge: { backgroundColor: COLORS.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  activeText: { color: COLORS.white, fontSize: 12, fontWeight: '600' },
  selectText: { color: COLORS.primary, fontSize: 13, fontWeight: '500' },
});
