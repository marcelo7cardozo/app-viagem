import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import DashboardScreen from './src/screens/DashboardScreen';
import ExpensesScreen from './src/screens/ExpensesScreen';
import AddExpenseScreen from './src/screens/AddExpenseScreen';
import ReportScreen from './src/screens/ReportScreen';
import TripsScreen from './src/screens/TripsScreen';
import AddTripScreen from './src/screens/AddTripScreen';

import { COLORS } from './src/constants';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabIcon({ emoji, focused }) {
  return <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>;
}

function MainTabs({ navigation }) {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          borderTopWidth: 0.5,
          borderTopColor: COLORS.border,
          paddingBottom: 6,
          paddingTop: 6,
          height: 62,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
        headerStyle: { backgroundColor: COLORS.white },
        headerTitleStyle: { fontSize: 17, fontWeight: '600', color: COLORS.textPrimary },
        headerShadowVisible: false,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Resumo',
          tabBarIcon: ({ focused }) => <TabIcon emoji="📊" focused={focused} />,
          headerTitle: 'Controle de Viagem',
          headerRight: () => (
            <TouchableOpacity
              onPress={() => navigation.navigate('AddExpense')}
              style={{ marginRight: 16, backgroundColor: COLORS.primary, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 }}
            >
              <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>+ Gasto</Text>
            </TouchableOpacity>
          ),
        }}
      />
      <Tab.Screen
        name="Gastos"
        component={ExpensesScreen}
        options={{
          title: 'Gastos',
          tabBarIcon: ({ focused }) => <TabIcon emoji="🧾" focused={focused} />,
          headerRight: () => (
            <TouchableOpacity
              onPress={() => navigation.navigate('AddExpense')}
              style={{ marginRight: 16 }}
            >
              <Text style={{ color: COLORS.primary, fontSize: 22 }}>＋</Text>
            </TouchableOpacity>
          ),
        }}
      />
      <Tab.Screen
        name="Relatório"
        component={ReportScreen}
        options={{
          title: 'Relatório',
          tabBarIcon: ({ focused }) => <TabIcon emoji="📄" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main">
            {({ navigation }) => <MainTabs navigation={navigation} />}
          </Stack.Screen>
          <Stack.Screen
            name="AddExpense"
            component={AddExpenseScreen}
            options={{
              headerShown: true,
              title: 'Novo gasto',
              presentation: 'modal',
              headerStyle: { backgroundColor: COLORS.white },
              headerTitleStyle: { fontSize: 17, fontWeight: '600', color: COLORS.textPrimary },
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen 
            name="Trips" 
            component={TripsScreen} 
            options={{ 
              title: 'Minhas Viagens', 
              headerShown: true,
              headerStyle: { backgroundColor: COLORS.white } 
            }} 
          />
          <Stack.Screen 
            name="AddTrip" 
            component={AddTripScreen} 
            options={{ 
              headerShown: true, 
              title: 'Nova Viagem', 
              presentation: 'modal', 
              headerStyle: { backgroundColor: COLORS.white } 
            }} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
