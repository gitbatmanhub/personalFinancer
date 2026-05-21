import { NavigatorScreenParams } from '@react-navigation/native';

export type TabsParamList = {
  Dashboard: undefined;
  Cards: undefined;
  Transactions: undefined;
  Companions: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabsParamList>;
  CardDetail: { cardId: string };
  CardForm: { cardId?: string } | undefined;
  TransactionForm: { transactionId?: string } | undefined;
  CompanionDetail: { companionId: string };
  CompanionForm: { companionId?: string } | undefined;
  Summary: undefined;
};
