export type Account = {
  id: number;
  owner: string;
  type: string;
  name: string;
  balance: string;
  createdAt: string;
};

export type Budget = {
  id: number;
  name: string;
  icon: string | null;
  color: string | null;
  balance: string;
  target: string;
  priority: number | null;
  createdAt: string;
};

export type Installment = {
  id: number;
  name: string;
  totalAmount: string;
  remainingAmount: string;
  monthlyAmount: string;
  dueDay: number | null;
  lastPaidAt: string | null;
  createdAt: string;
};

export type Subscription = {
  id: number;
  name: string;
  amount: string;
  billingDay: number | null;
  icon: string | null;
  active: boolean | null;
  lastPaidAt: string | null;
  createdAt: string;
};

export type ShoppingList = {
  id: number;
  name: string;
  createdAt: string;
};

export type ShoppingItem = {
  id: number;
  listId: number;
  name: string;
  price: string;
  quantity: number | null;
  checked: boolean | null;
  createdAt: string;
};

export type Bill = {
  id: number;
  name: string;
  type: string | null;
  amount: string;
  consumption: string | null;
  unit: string | null;
  issueDate: string | null;
  dueDate: string | null;
  paid: boolean | null;
  paidAt: string | null;
  icon: string | null;
  createdAt: string;
};

export type Goal = {
  id: number;
  name: string;
  owner: string | null;
  target: string;
  saved: string;
  icon: string | null;
  completed: boolean | null;
  createdAt: string;
};

export type RecurringIncome = {
  id: number;
  owner: string;
  name: string;
  amount: string;
  accountType: string | null;
  payDay: number | null;
  createdAt: string;
};

export type Transaction = {
  id: number;
  type: string;
  amount: string;
  description: string;
  owner: string | null;
  accountType: string | null;
  category: string | null;
  budgetId: number | null;
  fromBudgetId: number | null;
  toBudgetId: number | null;
  icon: string | null;
  createdAt: string;
};
