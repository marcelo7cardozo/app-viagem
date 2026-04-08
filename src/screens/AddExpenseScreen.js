import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet,
  Image, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { COLORS, CATEGORIES } from '../constants';
import { saveExpense, getTodayString } from '../storage';
import { analyzeReceiptImage } from '../storage/aiService';

export default function AddExpenseScreen({ navigation }) {
  const [categoria, setCategoria] = useState(null);
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [data, setData] = useState(getTodayString());
  const [observacao, setObservacao] = useState('');
  const [receiptUri, setReceiptUri] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiDone, setAiDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const pickImage = async (fromCamera) => {
    let result;
    if (fromCamera) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) { Alert.alert('Permissão necessária', 'Preciso de acesso à câmera.'); return; }
      result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, base64: true });
    } else {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) { Alert.alert('Permissão necessária', 'Preciso de acesso à galeria.'); return; }
      result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, base64: true });
    }

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setReceiptUri(asset.uri);
      setAiDone(false);
      await analyzeImage(asset);
    }
  };

  const analyzeImage = async (asset) => {
    setAnalyzing(true);
    try {
      let base64 = asset.base64;
      if (!base64) {
        base64 = await FileSystem.readAsStringAsync(asset.uri, { encoding: FileSystem.EncodingType.Base64 });
      }
      const mime = asset.mimeType || 'image/jpeg';
      const result = await analyzeReceiptImage(base64, mime);
      if (result.success && result.data) {
        const d = result.data;
        if (d.valor) setValor(String(d.valor));
        if (d.descricao) setDescricao(d.descricao);
        if (d.data) setData(d.data);
        if (d.observacao) setObservacao(d.observacao);
        if (d.categoria && CATEGORIES[d.categoria]) setCategoria(d.categoria);
        setAiDone(true);
      } else {
        Alert.alert('IA não identificou', 'Preencha os dados manualmente.');
      }
    } catch {
      Alert.alert('Erro na análise', 'Não foi possível analisar. Preencha manualmente.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!valor || isNaN(parseFloat(valor))) { Alert.alert('Informe o valor'); return; }
    if (!descricao.trim()) { Alert.alert('Informe a descrição'); return; }
    if (!categoria) { Alert.alert('Selecione uma categoria'); return; }
    setSaving(true);
    await saveExpense({
      categoria,
      valor: parseFloat(valor),
      descricao: descricao.trim(),
      data,
      observacao: observacao.trim(),
      receiptUri,
    });
    setSaving(false);
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">

        {/* Foto do comprovante */}
        {receiptUri ? (
          <View style={styles.previewWrap}>
            <Image source={{ uri: receiptUri }} style={styles.preview} />
            {analyzing && (
              <View style={styles.analyzeOverlay}>
                <ActivityIndicator color="#fff" size="large" />
                <Text style={styles.analyzeText}>Analisando com IA...</Text>
              </View>
            )}
            {aiDone && !analyzing && (
              <View style={styles.aiBadge}>
                <Text style={styles.aiBadgeText}>✓ Preenchido pela IA</Text>
              </View>
            )}
            <TouchableOpacity style={styles.changePhoto} onPress={() => pickImage(true)}>
              <Text style={styles.changePhotoText}>Trocar foto</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.photoSection}>
            <TouchableOpacity style={styles.photoBtn} onPress={() => pickImage(true)}>
              <Text style={styles.photoBtnIcon}>📷</Text>
              <Text style={styles.photoBtnTitle}>Tirar foto</Text>
              <Text style={styles.photoBtnSub}>do comprovante</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.photoBtn} onPress={() => pickImage(false)}>
              <Text style={styles.photoBtnIcon}>🖼️</Text>
              <Text style={styles.photoBtnTitle}>Da galeria</Text>
              <Text style={styles.photoBtnSub}>selecionar imagem</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.dividerRow}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>ou preencha manualmente</Text>
          <View style={styles.divider} />
        </View>

        {/* Categoria */}
        <View style={styles.section}>
          <Text style={styles.label}>Categoria</Text>
          <View style={styles.catGrid}>
            {Object.entries(CATEGORIES).map(([key, cat]) => (
              <TouchableOpacity
                key={key}
                style={[styles.catBtn, categoria === key && { backgroundColor: cat.bg, borderColor: cat.color, borderWidth: 1.5 }]}
                onPress={() => setCategoria(key)}
              >
                <Text style={styles.catBtnIcon}>{cat.icon}</Text>
                <Text style={[styles.catBtnLabel, categoria === key && { color: cat.color, fontWeight: '600' }]}>{cat.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Valor */}
        <View style={styles.section}>
          <Text style={styles.label}>Valor (R$)</Text>
          <TextInput
            style={styles.input}
            value={valor}
            onChangeText={setValor}
            keyboardType="decimal-pad"
            placeholder="0,00"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>

        {/* Descrição */}
        <View style={styles.section}>
          <Text style={styles.label}>Estabelecimento / Descrição</Text>
          <TextInput
            style={styles.input}
            value={descricao}
            onChangeText={setDescricao}
            placeholder="Ex: Restaurante Silva, Ibis Budget..."
            placeholderTextColor={COLORS.textMuted}
          />
        </View>

        {/* Data */}
        <View style={styles.section}>
          <Text style={styles.label}>Data</Text>
          <TextInput
            style={styles.input}
            value={data}
            onChangeText={setData}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>

        {/* Observação */}
        <View style={styles.section}>
          <Text style={styles.label}>Observação (opcional)</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={observacao}
            onChangeText={setObservacao}
            placeholder="Detalhe do gasto, nomes de clientes..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Botão salvar */}
        <TouchableOpacity
          style={[styles.saveBtn, saving && { opacity: 0.7 }]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.saveBtnText}>Salvar gasto</Text>
          }
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  photoSection: { flexDirection: 'row', margin: 16, gap: 12 },
  photoBtn: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: 16,
    borderWidth: 1.5, borderColor: COLORS.border, borderStyle: 'dashed',
    alignItems: 'center', paddingVertical: 20,
  },
  photoBtnIcon: { fontSize: 28, marginBottom: 6 },
  photoBtnTitle: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  photoBtnSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  previewWrap: { margin: 16, borderRadius: 16, overflow: 'hidden', position: 'relative' },
  preview: { width: '100%', height: 200 },
  analyzeOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(83,74,183,0.8)',
    alignItems: 'center', justifyContent: 'center',
  },
  analyzeText: { color: '#fff', marginTop: 10, fontSize: 14, fontWeight: '500' },
  aiBadge: {
    position: 'absolute', top: 12, right: 12,
    backgroundColor: 'rgba(15,110,86,0.9)', paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 20,
  },
  aiBadgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  changePhoto: {
    position: 'absolute', bottom: 12, right: 12,
    backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20,
  },
  changePhotoText: { color: '#fff', fontSize: 13 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 8 },
  divider: { flex: 1, height: 0.5, backgroundColor: COLORS.border },
  dividerText: { fontSize: 12, color: COLORS.textMuted, marginHorizontal: 10 },
  section: { marginHorizontal: 16, marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary, marginBottom: 7 },
  input: {
    backgroundColor: COLORS.white, borderRadius: 12, borderWidth: 0.5,
    borderColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: COLORS.textPrimary,
  },
  textarea: { height: 80, textAlignVertical: 'top' },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catBtn: {
    width: '31%', backgroundColor: COLORS.white, borderRadius: 12,
    borderWidth: 0.5, borderColor: COLORS.border,
    alignItems: 'center', paddingVertical: 12,
  },
  catBtnIcon: { fontSize: 22, marginBottom: 4 },
  catBtnLabel: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center' },
  saveBtn: {
    marginHorizontal: 16, marginTop: 8, backgroundColor: COLORS.primary,
    borderRadius: 14, paddingVertical: 16, alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
