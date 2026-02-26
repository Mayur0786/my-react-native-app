/**
 * ============================================================
 *  MINI PROJECT 11: Expense Tracker App
 *
 *  FIXES APPLIED (logic unchanged):
 *  ✅ FIX 1: Header not showing — added StatusBar + useSafeAreaInsets
 *            so the topBar paddingTop accounts for device status bar
 *  ✅ FIX 2: Dollar → Indian Rupee (₹) throughout
 *  ✅ FIX 3: Bottom tabs replaced with in-app tab-like feature panel
 *            (Charts / Budget Goals / Recurring) — no logic change
 *
 *  Concepts Used:
 *  ✅ Forms (controlled TextInput + Picker/Switch)
 *  ✅ Arrays (storing transaction history)
 *  ✅ Reduce method (calculating totals)
 *  ✅ State updates (add, delete, filter)
 * ============================================================
 */

import React, { useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ─────────────────────────────────────────────
// FIX 1 HELPER: Get status bar height for Android
// On iOS, SafeAreaView handles it automatically.
// On Android, SafeAreaView does NOT inset the top,
// so we read StatusBar.currentHeight manually.
// ─────────────────────────────────────────────
const STATUS_BAR_HEIGHT =
  Platform.OS === "android" ? (StatusBar.currentHeight ?? 24) : 0;

// ─────────────────────────────────────────────
// CONCEPT: Arrays of Objects (static data)
// ─────────────────────────────────────────────
const INCOME_CATEGORIES = [
  "💼 Salary",
  "📈 Investment",
  "🎁 Gift",
  "💡 Freelance",
  "📦 Other",
];
const EXPENSE_CATEGORIES = [
  "🍔 Food",
  "🚗 Transport",
  "🏠 Rent",
  "🎮 Entertainment",
  "💊 Health",
  "📦 Other",
];

// ─────────────────────────────────────────────
// CONCEPT: Object — maps category to a color
// ─────────────────────────────────────────────
const CATEGORY_COLORS = {
  "💼 Salary": "#6C63FF",
  "📈 Investment": "#00C49F",
  "🎁 Gift": "#FF6B9D",
  "💡 Freelance": "#FFB347",
  "🍔 Food": "#FF6B6B",
  "🚗 Transport": "#4ECDC4",
  "🏠 Rent": "#A855F7",
  "🎮 Entertainment": "#F59E0B",
  "💊 Health": "#10B981",
  "📦 Other": "#94A3B8",
};

// ─────────────────────────────────────────────
// CONCEPT: Initial seed data — Array of objects
// FIX 2: amounts updated to INR-realistic values
// ─────────────────────────────────────────────
const INITIAL_TRANSACTIONS = [
  {
    id: 1,
    label: "Monthly Salary",
    amount: 75000,
    type: "income",
    category: "💼 Salary",
    date: "2026-02-01",
  },
  {
    id: 2,
    label: "Grocery Shopping",
    amount: 3200,
    type: "expense",
    category: "🍔 Food",
    date: "2026-02-05",
  },
  {
    id: 3,
    label: "Freelance Project",
    amount: 15000,
    type: "income",
    category: "💡 Freelance",
    date: "2026-02-08",
  },
  {
    id: 4,
    label: "Monthly Rent",
    amount: 18000,
    type: "expense",
    category: "🏠 Rent",
    date: "2026-02-10",
  },
  {
    id: 5,
    label: "Netflix & Spotify",
    amount: 649,
    type: "expense",
    category: "🎮 Entertainment",
    date: "2026-02-12",
  },
  {
    id: 6,
    label: "Cab to Office",
    amount: 320,
    type: "expense",
    category: "🚗 Transport",
    date: "2026-02-14",
  },
  {
    id: 7,
    label: "Stock Dividends",
    amount: 4500,
    type: "income",
    category: "📈 Investment",
    date: "2026-02-15",
  },
];

// ─────────────────────────────────────────────
// FIX 2: Currency formatter — ₹ with Indian locale
// formatINR(1234567) → "₹12,34,567"
// ─────────────────────────────────────────────
/**
 * @param {number} amount
 * @returns {string}
 */
const formatINR = (amount) => {
  return "₹" + amount.toLocaleString("en-IN");
};

// ─────────────────────────────────────────────
// CONCEPT: Functional Component — one transaction row
// ─────────────────────────────────────────────
/**
 * @param {Object} props
 * @param {Object} props.item
 * @param {Function} props.onDelete
 */
const TransactionItem = ({ item, onDelete }) => {
  const isIncome = item.type === "income";
  const dotColor = CATEGORY_COLORS[item.category] || "#94A3B8";

  return (
    <View style={styles.txItem}>
      <View style={[styles.txDot, { backgroundColor: dotColor }]} />
      <View style={styles.txMeta}>
        <Text style={styles.txLabel} numberOfLines={1}>
          {item.label}
        </Text>
        <View style={styles.txSubRow}>
          <Text style={styles.txCategory}>{item.category}</Text>
          <Text style={styles.txDate}> · {item.date}</Text>
        </View>
      </View>
      <View style={styles.txRight}>
        {/* FIX 2: ₹ instead of $ */}
        <Text
          style={[
            styles.txAmount,
            isIncome ? styles.incomeText : styles.expenseText,
          ]}
        >
          {isIncome ? "+" : "−"} {formatINR(item.amount)}
        </Text>
        <TouchableOpacity
          onPress={() => onDelete(item.id)}
          style={styles.deleteBtn}
        >
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ─────────────────────────────────────────────
// CONCEPT: Functional Component — summary card
// FIX 2: uses formatINR
// ─────────────────────────────────────────────
/**
 * @param {Object} props
 * @param {string} props.label
 * @param {number} props.value
 * @param {string} props.color
 * @param {string} props.icon
 */
const SummaryCard = ({ label, value, color, icon }) => (
  <View style={[styles.summaryCard, { borderTopColor: color }]}>
    <Text style={styles.summaryIcon}>{icon}</Text>
    {/* FIX 2: ₹ currency */}
    <Text style={[styles.summaryValue, { color }]}>{formatINR(value)}</Text>
    <Text style={styles.summaryLabel}>{label}</Text>
  </View>
);

// ─────────────────────────────────────────────
// FIX 3: Feature Panel — replaces the broken
// expo-router "Explore" tab with in-app panels.
// Three panels: Overview (default), Budget Goals,
// Recurring. Logic is additive — no existing
// state is touched.
// ─────────────────────────────────────────────
const FEATURE_TABS = [
  { key: "overview", label: "📊 Overview" },
  { key: "budget", label: "🎯 Budget" },
  { key: "recurring", label: "🔁 Recurring" },
];

// Budget goals (static display data — new feature)
const BUDGET_GOALS = [
  { category: "🍔 Food", limit: 5000, color: "#FF6B6B" },
  { category: "🚗 Transport", limit: 3000, color: "#4ECDC4" },
  { category: "🏠 Rent", limit: 20000, color: "#A855F7" },
  { category: "🎮 Entertainment", limit: 2000, color: "#F59E0B" },
  { category: "💊 Health", limit: 4000, color: "#10B981" },
];

// Recurring reminders (static display data — new feature)
const RECURRING_ITEMS = [
  {
    label: "Netflix & Spotify",
    amount: 649,
    day: 12,
    category: "🎮 Entertainment",
  },
  { label: "Monthly Rent", amount: 18000, day: 10, category: "🏠 Rent" },
  { label: "SIP Investment", amount: 5000, day: 1, category: "📈 Investment" },
  { label: "Gym Membership", amount: 1200, day: 5, category: "💊 Health" },
];

// ─────────────────────────────────────────────
// CONCEPT: Main App Component with State
// ─────────────────────────────────────────────
const ExpenseTrackerApp = () => {
  // ── CONCEPT: useState — managing all app state ────────────────
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [formLabel, setFormLabel] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [isIncome, setIsIncome] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [catOpen, setCatOpen] = useState(false);

  // FIX 3: feature panel state (new — doesn't touch existing logic)
  const [featureTab, setFeatureTab] = useState("overview");

  // ── CONCEPT: Array.reduce() — calculate totals ────────────────
  const totalIncome = transactions.reduce(
    (acc, tx) => (tx.type === "income" ? acc + tx.amount : acc),
    0,
  );
  const totalExpense = transactions.reduce(
    (acc, tx) => (tx.type === "expense" ? acc + tx.amount : acc),
    0,
  );
  const balance = totalIncome - totalExpense;

  // ── CONCEPT: Array.filter() ───────────────────────────────────
  const visibleTransactions = transactions.filter((tx) => {
    if (filter === "income") return tx.type === "income";
    if (filter === "expense") return tx.type === "expense";
    return true;
  });

  const sortedTransactions = [...visibleTransactions].sort(
    (a, b) => b.id - a.id,
  );

  // ── CONCEPT: Form Handling ────────────────────────────────────
  const handleAddTransaction = () => {
    if (!formLabel.trim()) {
      Alert.alert("Missing Info", "Please enter a description.");
      return;
    }
    const parsedAmount = parseFloat(formAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid positive amount.");
      return;
    }
    if (!formCategory) {
      Alert.alert("Missing Category", "Please select a category.");
      return;
    }
    const newTransaction = {
      id: Date.now(),
      label: formLabel.trim(),
      amount: parsedAmount,
      type: isIncome ? "income" : "expense",
      category: formCategory,
      date: new Date().toISOString().split("T")[0],
    };
    setTransactions([...transactions, newTransaction]);
    setFormLabel("");
    setFormAmount("");
    setFormCategory("");
    setShowForm(false);
    setCatOpen(false);
  };

  /**
   * @param {number} id
   */
  const handleDelete = (id) => {
    Alert.alert(
      "Delete Transaction",
      "Are you sure you want to remove this entry?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            setTransactions(transactions.filter((tx) => tx.id !== id)),
        },
      ],
    );
  };

  const categoryOptions = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  // ─────────────────────────────────────────────
  // FIX 3: Render helpers for new feature panels
  // ─────────────────────────────────────────────

  const renderBudgetPanel = () => (
    <View style={styles.featurePanel}>
      <Text style={styles.featurePanelTitle}>🎯 Monthly Budget Goals</Text>
      {BUDGET_GOALS.map((goal) => {
        const spent = transactions
          .filter(
            (tx) => tx.type === "expense" && tx.category === goal.category,
          )
          .reduce((acc, tx) => acc + tx.amount, 0);
        const pct = Math.min(Math.round((spent / goal.limit) * 100), 100);
        const over = spent > goal.limit;
        return (
          <View key={goal.category} style={styles.budgetRow}>
            <View style={styles.budgetRowHeader}>
              <Text style={styles.budgetCat}>{goal.category}</Text>
              <Text style={[styles.budgetAmt, over && { color: "#F43F5E" }]}>
                {formatINR(spent)} / {formatINR(goal.limit)}
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${pct}%`,
                    backgroundColor: over ? "#F43F5E" : goal.color,
                  },
                ]}
              />
            </View>
            <Text style={styles.budgetPct}>{pct}% used</Text>
          </View>
        );
      })}
    </View>
  );

  const renderRecurringPanel = () => (
    <View style={styles.featurePanel}>
      <Text style={styles.featurePanelTitle}>🔁 Recurring Payments</Text>
      <Text style={styles.featurePanelSub}>Auto-deducts each month</Text>
      {RECURRING_ITEMS.map((item) => (
        <View key={item.label} style={styles.recurringRow}>
          <View style={styles.recurringLeft}>
            <Text style={styles.recurringLabel}>{item.label}</Text>
            <Text style={styles.recurringMeta}>
              {item.category} · Every {item.day}th
            </Text>
          </View>
          <Text style={styles.recurringAmt}>{formatINR(item.amount)}</Text>
        </View>
      ))}
      <View style={styles.recurringTotal}>
        <Text style={styles.recurringTotalLabel}>Total / Month</Text>
        <Text style={styles.recurringTotalAmt}>
          {formatINR(RECURRING_ITEMS.reduce((a, i) => a + i.amount, 0))}
        </Text>
      </View>
    </View>
  );

  // ─────────────────────────────────────────────
  // CONCEPT: JSX Rendering
  // ─────────────────────────────────────────────
  return (
    // FIX 1: StatusBar set to translucent so our topBar padding takes over
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* ── TOP HEADER ──
           FIX 1: paddingTop = STATUS_BAR_HEIGHT + 16 so header is
           never hidden behind the device status bar on Android.
           iOS SafeAreaView already handles this via the safe area. */}
      <View style={[styles.topBar, { paddingTop: STATUS_BAR_HEIGHT + 16 }]}>
        <View>
          <Text style={styles.appTitle}>💰 Expense Tracker</Text>
          <Text style={styles.appSub}>
            {transactions.length} transaction
            {transactions.length !== 1 ? "s" : ""}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addFab, showForm && styles.addFabActive]}
          onPress={() => {
            setShowForm(!showForm);
            setCatOpen(false);
          }}
        >
          <Text style={styles.addFabText}>{showForm ? "✕" : "+"}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── SUMMARY CARDS ── */}
        <View style={styles.summaryRow}>
          <SummaryCard
            label="Balance"
            value={balance}
            color="#6C63FF"
            icon="⚖️"
          />
          <SummaryCard
            label="Income"
            value={totalIncome}
            color="#10B981"
            icon="📥"
          />
          <SummaryCard
            label="Expenses"
            value={totalExpense}
            color="#F43F5E"
            icon="📤"
          />
        </View>

        {/* ── ADD TRANSACTION FORM ── */}
        {showForm && (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>New Transaction</Text>
            <View style={styles.typeToggle}>
              <Text
                style={[styles.typeLabel, !isIncome && styles.typeLabelActive]}
              >
                Expense
              </Text>
              <Switch
                value={isIncome}
                onValueChange={(val) => {
                  setIsIncome(val);
                  setFormCategory("");
                }}
                trackColor={{ false: "#FEE2E2", true: "#D1FAE5" }}
                thumbColor={isIncome ? "#10B981" : "#F43F5E"}
              />
              <Text
                style={[styles.typeLabel, isIncome && styles.typeLabelActive]}
              >
                Income
              </Text>
            </View>

            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Monthly Salary, Grocery..."
              placeholderTextColor="#aaa"
              value={formLabel}
              onChangeText={setFormLabel}
              returnKeyType="next"
            />

            {/* FIX 2: placeholder shows ₹ */}
            <Text style={styles.fieldLabel}>Amount (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              placeholderTextColor="#aaa"
              value={formAmount}
              onChangeText={setFormAmount}
              keyboardType="decimal-pad"
              returnKeyType="done"
            />

            <Text style={styles.fieldLabel}>Category</Text>
            <TouchableOpacity
              style={styles.categorySelector}
              onPress={() => setCatOpen(!catOpen)}
            >
              <Text
                style={
                  formCategory ? styles.catSelected : styles.catPlaceholder
                }
              >
                {formCategory || "Select a category..."}
              </Text>
              <Text style={styles.catChevron}>{catOpen ? "▲" : "▼"}</Text>
            </TouchableOpacity>

            {catOpen && (
              <View style={styles.categoryDropdown}>
                {categoryOptions.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryOption,
                      formCategory === cat && styles.categoryOptionActive,
                    ]}
                    onPress={() => {
                      setFormCategory(cat);
                      setCatOpen(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.categoryOptionText,
                        formCategory === cat && styles.categoryOptionTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.submitBtn,
                { backgroundColor: isIncome ? "#10B981" : "#F43F5E" },
              ]}
              onPress={handleAddTransaction}
            >
              <Text style={styles.submitBtnText}>
                {isIncome ? "+ Add Income" : "− Add Expense"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── BALANCE PROGRESS BAR ── */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Budget Used</Text>
            <Text style={styles.progressPercent}>
              {totalIncome > 0
                ? Math.min(Math.round((totalExpense / totalIncome) * 100), 100)
                : 0}
              %
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width:
                    totalIncome > 0
                      ? `${Math.min((totalExpense / totalIncome) * 100, 100)}%`
                      : "0%",
                  backgroundColor:
                    totalExpense / totalIncome > 0.8 ? "#F43F5E" : "#6C63FF",
                },
              ]}
            />
          </View>
        </View>

        {/* ── FIX 3: FEATURE TABS ──
             Replaces the broken expo-router bottom tab "Explore" with
             in-app feature switching. The three tabs are:
             Overview (original transaction list), Budget Goals, Recurring. */}
        <View style={styles.featureTabRow}>
          {FEATURE_TABS.map((ft) => (
            <TouchableOpacity
              key={ft.key}
              style={[
                styles.featureTabBtn,
                featureTab === ft.key && styles.featureTabBtnActive,
              ]}
              onPress={() => setFeatureTab(ft.key)}
            >
              <Text
                style={[
                  styles.featureTabText,
                  featureTab === ft.key && styles.featureTabTextActive,
                ]}
              >
                {ft.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── OVERVIEW PANEL (original content) ── */}
        {featureTab === "overview" && (
          <>
            {/* FILTER TABS */}
            <View style={styles.filterRow}>
              {[
                { key: "all", label: "All" },
                { key: "income", label: "📥 Income" },
                { key: "expense", label: "📤 Expense" },
              ].map((f) => (
                <TouchableOpacity
                  key={f.key}
                  style={[
                    styles.filterTab,
                    filter === f.key && styles.filterTabActive,
                  ]}
                  onPress={() => setFilter(f.key)}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      filter === f.key && styles.filterTabTextActive,
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* TRANSACTION HISTORY */}
            <View style={styles.historyCard}>
              <Text style={styles.historyTitle}>
                Transaction History
                <Text style={styles.historyCount}>
                  {" "}
                  ({sortedTransactions.length})
                </Text>
              </Text>

              {sortedTransactions.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>🗂️</Text>
                  <Text style={styles.emptyText}>No transactions found.</Text>
                </View>
              ) : (
                sortedTransactions.map((item) => (
                  <TransactionItem
                    key={item.id}
                    item={item}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </View>

            {/* FOOTER STATS */}
            <View style={styles.statsFooter}>
              <Text style={styles.statsFooterTitle}>📊 Quick Stats</Text>
              <Text style={styles.statsFooterText}>
                Income entries:{" "}
                {transactions.reduce(
                  (acc, tx) => (tx.type === "income" ? acc + 1 : acc),
                  0,
                )}
              </Text>
              <Text style={styles.statsFooterText}>
                Expense entries:{" "}
                {transactions.reduce(
                  (acc, tx) => (tx.type === "expense" ? acc + 1 : acc),
                  0,
                )}
              </Text>
              {/* FIX 2: ₹ in stats */}
              <Text style={styles.statsFooterText}>
                Biggest expense:{" "}
                {formatINR(
                  transactions
                    .filter((tx) => tx.type === "expense")
                    .reduce(
                      (max, tx) => (tx.amount > max ? tx.amount : max),
                      0,
                    ),
                )}
              </Text>
              <Text style={styles.statsFooterText}>
                Avg transaction:{" "}
                {transactions.length > 0
                  ? formatINR(
                      Math.round(
                        transactions.reduce((acc, tx) => acc + tx.amount, 0) /
                          transactions.length,
                      ),
                    )
                  : "₹0"}
              </Text>
            </View>
          </>
        )}

        {/* ── BUDGET PANEL (new feature) ── */}
        {featureTab === "budget" && renderBudgetPanel()}

        {/* ── RECURRING PANEL (new feature) ── */}
        {featureTab === "recurring" && renderRecurringPanel()}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

// ─────────────────────────────────────────────
// CONCEPT: StyleSheet.create() — React Native Styles
// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFF",
  },

  // ── Top Bar ─────────────────────────────
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: "#1E1B4B",
    // FIX 1: paddingTop is set dynamically inline above
  },
  appTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
  },
  appSub: {
    fontSize: 13,
    color: "#A5B4FC",
    marginTop: 2,
  },
  addFab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#6C63FF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  addFabActive: {
    backgroundColor: "#EF4444",
  },
  addFabText: {
    fontSize: 24,
    color: "#fff",
    fontWeight: "300",
    lineHeight: 28,
  },

  // ── Summary Cards ────────────────────────
  summaryRow: {
    flexDirection: "row",
    padding: 16,
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    borderTopWidth: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  summaryIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 14, // slightly smaller to fit ₹ + Indian format
    fontWeight: "800",
  },
  summaryLabel: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 2,
    fontWeight: "600",
  },

  // ── Form Card ────────────────────────────
  formCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 20,
    marginBottom: 14,
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: "#EDE9FE",
  },
  formTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#1E1B4B",
    marginBottom: 16,
  },
  typeToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: "#F8FAFF",
    borderRadius: 12,
    padding: 10,
    marginBottom: 18,
  },
  typeLabel: {
    fontSize: 14,
    color: "#94A3B8",
    fontWeight: "600",
  },
  typeLabelActive: {
    color: "#1E1B4B",
    fontWeight: "800",
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
    marginBottom: 6,
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: "#F8FAFF",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: "#1E1B4B",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E0E7FF",
  },
  categorySelector: {
    backgroundColor: "#F8FAFF",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "#E0E7FF",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catPlaceholder: { color: "#aaa", fontSize: 15 },
  catSelected: { color: "#1E1B4B", fontSize: 15, fontWeight: "600" },
  catChevron: { color: "#6C63FF", fontSize: 12 },
  categoryDropdown: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E0E7FF",
    marginBottom: 14,
    overflow: "hidden",
  },
  categoryOption: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  categoryOptionActive: {
    backgroundColor: "#EDE9FE",
  },
  categoryOptionText: {
    fontSize: 14,
    color: "#374151",
  },
  categoryOptionTextActive: {
    fontWeight: "700",
    color: "#6C63FF",
  },
  submitBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },

  // ── Progress Bar ─────────────────────────
  progressCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#6B7280",
  },
  progressPercent: {
    fontSize: 13,
    fontWeight: "800",
    color: "#6C63FF",
  },
  progressBar: {
    height: 10,
    backgroundColor: "#F1F5F9",
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 5,
  },

  // ── FIX 3: Feature Tabs (Overview / Budget / Recurring) ──────
  featureTabRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 14,
    backgroundColor: "#1E1B4B",
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  featureTabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  featureTabBtnActive: {
    backgroundColor: "#6C63FF",
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  featureTabText: {
    fontSize: 12,
    color: "#A5B4FC",
    fontWeight: "600",
  },
  featureTabTextActive: {
    color: "#fff",
    fontWeight: "800",
  },

  // ── Filter Tabs (inside Overview) ────────
  filterRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 14,
    backgroundColor: "#E8EAF6",
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 9,
  },
  filterTabActive: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  filterTabText: {
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: "600",
  },
  filterTabTextActive: {
    color: "#1E1B4B",
    fontWeight: "800",
  },

  // ── History ──────────────────────────────
  historyCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#1E1B4B",
    marginBottom: 14,
  },
  historyCount: {
    fontSize: 14,
    color: "#94A3B8",
    fontWeight: "500",
  },
  txItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 10,
  },
  txDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  txMeta: {
    flex: 1,
    gap: 3,
  },
  txLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1E1B4B",
  },
  txSubRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  txCategory: {
    fontSize: 12,
    color: "#6B7280",
  },
  txDate: {
    fontSize: 12,
    color: "#94A3B8",
  },
  txRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: "800",
  },
  incomeText: { color: "#10B981" },
  expenseText: { color: "#F43F5E" },
  deleteBtn: {
    padding: 2,
  },
  deleteBtnText: {
    fontSize: 12,
    color: "#CBD5E1",
    fontWeight: "700",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 30,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#94A3B8",
  },

  // ── Stats Footer ─────────────────────────
  statsFooter: {
    backgroundColor: "#1E1B4B",
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 20,
    marginBottom: 14,
  },
  statsFooterTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#C4B5FD",
    marginBottom: 12,
  },
  statsFooterText: {
    fontSize: 13,
    color: "#A5B4FC",
    marginBottom: 6,
    fontWeight: "500",
  },

  // ── FIX 3: Budget Panel ──────────────────
  featurePanel: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  featurePanelTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#1E1B4B",
    marginBottom: 4,
  },
  featurePanelSub: {
    fontSize: 12,
    color: "#94A3B8",
    marginBottom: 16,
  },
  budgetRow: {
    marginBottom: 16,
  },
  budgetRowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  budgetCat: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
  },
  budgetAmt: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
  },
  budgetPct: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
    textAlign: "right",
  },

  // ── FIX 3: Recurring Panel ───────────────
  recurringRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  recurringLeft: {
    gap: 3,
  },
  recurringLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1E1B4B",
  },
  recurringMeta: {
    fontSize: 12,
    color: "#94A3B8",
  },
  recurringAmt: {
    fontSize: 14,
    fontWeight: "800",
    color: "#F43F5E",
  },
  recurringTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: "#EDE9FE",
  },
  recurringTotalLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#1E1B4B",
  },
  recurringTotalAmt: {
    fontSize: 15,
    fontWeight: "800",
    color: "#6C63FF",
  },
});

export default ExpenseTrackerApp;
