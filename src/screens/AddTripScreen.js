import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Switch } from 'react-native';
import { saveTrip, getTodayString } from '../storage';
import { COLORS } from '../constants';

export default function AddTripScreen({ navigation }) {
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState(getTodayString());
  const [endDate, setEndDate] = useState('');
  const [active, setActive] = useState(true);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Aviso', 'Informe o nome da viagem'); return; }
    
    await saveTrip({
      name: name.trim(),
      destination: destination.trim(),
      startDate,
      endDate,
      active
    });
    
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.label}>Nome da Viagem (Ex: Reunião SP)</Text>
        <TextInput 
          style={styles.input} 
          value={name} 
          onChangeText={setName} 
          placeholderTextColor={COLORS.textMuted} 
          placeholder="Nome da viagem" 
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Destino</Text>
        <TextInput 
          style={styles.input} 
          value={destination} 
          onChangeText={setDestination} 
          placeholderTextColor={COLORS.textMuted} 
          placeholder="Cidade / País" 
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Data de Início</Text>
        <TextInput 
          style={styles.input} 
          value={startDate} 
          onChangeText={setStartDate}
          placeholder="YYYY-MM-DD"
        />
      </View>

      <View style={styles.section}>
        <View style={styles.switchRow}>
          <Text style={styles.label}>Tornar viagem ativa agora</Text>
          <Switch value={active} onValueChange={setActive} />
        </View>
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Cadastrar Viagem</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  section: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary, marginBottom: 7 },
  input: {
    backgroundColor: COLORS.white, borderRadius: 12, borderWidth: 0.5,
    borderColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: COLORS.textPrimary,
  },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  saveBtn: {
    marginTop: 20, backgroundColor: COLORS.primary,
    borderRadius: 14, paddingVertical: 16, alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
