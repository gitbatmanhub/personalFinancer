import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { CardsScreen } from '../screens/CardsScreen';
import { CardDetailScreen } from '../screens/CardDetailScreen';
import { CardFormScreen } from '../screens/CardFormScreen';
import { CompanionDetailScreen } from '../screens/CompanionDetailScreen';
import { CompanionFormScreen } from '../screens/CompanionFormScreen';
import { CompanionsScreen } from '../screens/CompanionsScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { SummaryScreen } from '../screens/SummaryScreen';
import { TransactionFormScreen } from '../screens/TransactionFormScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { RootStackParamList, TabsParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabsParamList>();

const tabIcons: Record<keyof TabsParamList, keyof typeof Ionicons.glyphMap> = {
  Dashboard: 'grid-outline',
  Cards: 'card-outline',
  Transactions: 'swap-horizontal-outline',
  Companions: 'people-outline',
  Settings: 'settings-outline',
};

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarLabelStyle: { fontSize: 11 },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={tabIcons[route.name]} color={color} size={size} />
        ),
      })}
    >
      <Tabs.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Inicio' }} />
      <Tabs.Screen name="Cards" component={CardsScreen} options={{ title: 'Tarjetas' }} />
      <Tabs.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{ title: 'Movimientos' }}
      />
      <Tabs.Screen
        name="Companions"
        component={CompanionsScreen}
        options={{ title: 'Companeros' }}
      />
      <Tabs.Screen name="Settings" component={SettingsScreen} options={{ title: 'Ajustes' }} />
    </Tabs.Navigator>
  );
}

export function AppNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="CardDetail" component={CardDetailScreen} options={{ title: 'Tarjeta' }} />
      <Stack.Screen name="CardForm" component={CardFormScreen} options={{ title: 'Editar tarjeta' }} />
      <Stack.Screen
        name="TransactionForm"
        component={TransactionFormScreen}
        options={{ title: 'Nueva transaccion' }}
      />
      <Stack.Screen
        name="CompanionDetail"
        component={CompanionDetailScreen}
        options={{ title: 'Companero' }}
      />
      <Stack.Screen
        name="CompanionForm"
        component={CompanionFormScreen}
        options={{ title: 'Editar companero' }}
      />
      <Stack.Screen name="Summary" component={SummaryScreen} options={{ title: 'Resumen' }} />
    </Stack.Navigator>
  );
}
