import AsyncStorage from '@react-native-async-storage/async-storage';

const EXPENSES_KEY = '@expenses';
const TRIPS_KEY = '@trips';

// ── Gastos ────────────────────────────────────────────────
export async function getExpenses(tripId = null) {
  try {
    const json = await AsyncStorage.getItem(EXPENSES_KEY);
    const all = json ? JSON.parse(json) : [];
    if (tripId) return all.filter(e => e.tripId === tripId);
    return all;
  } catch { return []; }
}

export async function saveExpense(expense) {
  const expenses = await getExpenses(); // get all
  if (!expense.tripId) {
    const activeTrip = await getActiveTrip();
    if (activeTrip) expense.tripId = activeTrip.id;
  }
  const newExpense = { ...expense, id: Date.now().toString() };
  expenses.unshift(newExpense);
  await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  return newExpense;
}

export async function deleteExpense(id) {
  const expenses = await getExpenses();
  const filtered = expenses.filter(e => e.id !== id);
  await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(filtered));
}

export async function updateExpense(id, updates) {
  const expenses = await getExpenses();
  const updated = expenses.map(e => e.id === id ? { ...e, ...updates } : e);
  await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
}

// ── Viagens ───────────────────────────────────────────────
export async function getTrips() {
  try {
    const json = await AsyncStorage.getItem(TRIPS_KEY);
    return json ? JSON.parse(json) : getDefaultTrips();
  } catch { return getDefaultTrips(); }
}

export async function getActiveTrip() {
  const trips = await getTrips();
  return trips.find(t => t.active) || trips[0];
}

export async function saveTrip(trip) {
  const trips = await getTrips();
  const newTrip = { ...trip, id: Date.now().toString(), createdAt: new Date().toISOString() };
  if (newTrip.active) trips.forEach(t => t.active = false);
  trips.unshift(newTrip);
  await AsyncStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
  return newTrip;
}

export async function setActiveTrip(tripId) {
  const trips = await getTrips();
  const updated = trips.map(t => ({ ...t, active: t.id === tripId }));
  await AsyncStorage.setItem(TRIPS_KEY, JSON.stringify(updated));
}

function getDefaultTrips() {
  return [{
    id: '1',
    name: 'Minha primeira viagem',
    destination: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '',
    active: true,
    createdAt: new Date().toISOString(),
  }];
}

// ── Helpers ───────────────────────────────────────────────
export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function getTodayString() {
  return new Date().toISOString().slice(0, 10);
}
