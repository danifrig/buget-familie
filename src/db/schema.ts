import {
  pgTable,
  serial,
  text,
  integer,
  numeric,
  timestamp,
  boolean,
} from "drizzle-orm/pg-core";

// Conturi: cash / card pentru dani si diana
export const accounts = pgTable("accounts", {
  id: serial("id").primaryKey(),
  owner: text("owner").notNull(), // 'dani' | 'diana' | 'comun'
  type: text("type").notNull(), // 'cash' | 'card'
  name: text("name").notNull(),
  balance: numeric("balance", { precision: 12, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Bugete (plicuri de bani)
export const budgets = pgTable("budgets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  icon: text("icon").default("💰"),
  color: text("color").default("#6366f1"),
  balance: numeric("balance", { precision: 12, scale: 2 }).notNull().default("0"),
  target: numeric("target", { precision: 12, scale: 2 }).notNull().default("0"),
  priority: integer("priority").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Rate / credite
export const installments = pgTable("installments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull().default("0"),
  remainingAmount: numeric("remaining_amount", { precision: 12, scale: 2 }).notNull().default("0"),
  monthlyAmount: numeric("monthly_amount", { precision: 12, scale: 2 }).notNull().default("0"),
  dueDay: integer("due_day").default(1), // ziua scadenta din luna
  lastPaidAt: timestamp("last_paid_at"), // ultima data cand s-a platit
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Abonamente
export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull().default("0"),
  billingDay: integer("billing_day").default(1),
  icon: text("icon").default("📺"),
  active: boolean("active").default(true),
  lastPaidAt: timestamp("last_paid_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Liste de cumparaturi
export const shoppingLists = pgTable("shopping_lists", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const shoppingItems = pgTable("shopping_items", {
  id: serial("id").primaryKey(),
  listId: integer("list_id").notNull(),
  name: text("name").notNull(),
  price: numeric("price", { precision: 12, scale: 2 }).notNull().default("0"),
  quantity: integer("quantity").default(1),
  checked: boolean("checked").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Facturi / utilitati
export const bills = pgTable("bills", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").default("utilitati"), // curent, apa, gaz, internet...
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull().default("0"),
  consumption: numeric("consumption", { precision: 12, scale: 2 }).default("0"),
  unit: text("unit").default("kWh"),
  issueDate: text("issue_date"),
  dueDate: text("due_date"),
  paid: boolean("paid").default(false),
  paidAt: timestamp("paid_at"),
  icon: text("icon").default("🧾"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Obiective / dorinte
export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  owner: text("owner").default("comun"), // dani / diana / comun
  target: numeric("target", { precision: 12, scale: 2 }).notNull().default("0"),
  saved: numeric("saved", { precision: 12, scale: 2 }).notNull().default("0"),
  icon: text("icon").default("🎯"),
  completed: boolean("completed").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Venituri stabile recurente
export const recurringIncomes = pgTable("recurring_incomes", {
  id: serial("id").primaryKey(),
  owner: text("owner").notNull(), // dani / diana
  name: text("name").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull().default("0"),
  accountType: text("account_type").default("card"), // cash / card
  payDay: integer("pay_day").default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tranzactii - jurnalul complet
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // 'income' | 'expense' | 'transfer' | 'allocation'
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull().default("0"),
  description: text("description").notNull(),
  owner: text("owner"), // dani / diana / comun
  accountType: text("account_type"), // cash / card
  category: text("category"),
  budgetId: integer("budget_id"),
  fromBudgetId: integer("from_budget_id"),
  toBudgetId: integer("to_budget_id"),
  icon: text("icon").default("💸"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
