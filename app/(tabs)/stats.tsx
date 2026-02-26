/**
 * ============================================================
 *  STATS TAB — app/(tabs)/stats.tsx
 *
 *  Shows analytics & summaries:
 *  ✅ Income vs Expense donut-style summary
 *  ✅ Category-wise expense breakdown (bar chart style)
 *  ✅ Top spending categories ranked
 *  ✅ Recurring payments schedule
 *  ✅ Monthly net savings rate
 * ============================================================
 */

import React, { useState } from "react";
import {
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// ── Status bar height fix ─────────────────────────────────
const STATUS_BAR_HEIGHT =
  Platform.OS === "android" ? (StatusBar.currentHeight ?? 24) : 0;

// ── Currency formatter ────────────────────────────────────
const formatINR = (amount: number): string =>
  "₹" + amount.toLocaleString("en-IN");

// ── Seed data (mirrors ExpenseTrackerApp) ─────────────────
const TRANSACTIONS = [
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

const CATEGORY_COLORS: Record<string, string> = {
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

// ── Derived totals ────────────────────────────────────────
const totalIncome = TRANSACTIONS.filter((t) => t.type === "income").reduce(
  (a, t) => a + t.amount,
  0,
);
const totalExpense = TRANSACTIONS.filter((t) => t.type === "expense").reduce(
  (a, t) => a + t.amount,
  0,
);
const balance = totalIncome - totalExpense;
const savingsRate = Math.round(
  ((totalIncome - totalExpense) / totalIncome) * 100,
);

// ── Category totals for expenses ─────────────────────────
type CatStat = { category: string; amount: number; color: string };

const getCategoryStats = (): CatStat[] => {
  const map: Record<string, number> = {};
  TRANSACTIONS.filter((t) => t.type === "expense").forEach((t) => {
    map[t.category] = (map[t.category] ?? 0) + t.amount;
  });
  return Object.entries(map)
    .map(([category, amount]) => ({
      category,
      amount,
      color: CATEGORY_COLORS[category] ?? "#94A3B8",
    }))
    .sort((a, b) => b.amount - a.amount);
};

const PERIOD_TABS = ["This Month", "Last Month", "3 Months"];

export default function StatsScreen() {
  const [period, setPeriod] = useState(0);
  const catStats = getCategoryStats();
  const maxCatAmt = catStats[0]?.amount ?? 1;
  const recurringTotal = RECURRING_ITEMS.reduce((a, i) => a + i.amount, 0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* ── HEADER ── */}
      <View style={[styles.header, { paddingTop: STATUS_BAR_HEIGHT + 16 }]}>
        <View>
          <Text style={styles.headerTitle}>📊 Analytics</Text>
          <Text style={styles.headerSub}>Financial overview</Text>
        </View>
        <View
          style={[
            styles.savingsBadge,
            { backgroundColor: savingsRate >= 20 ? "#10B981" : "#F43F5E" },
          ]}
        >
          <Text style={styles.savingsBadgeText}>
            {savingsRate >= 20 ? "✅" : "⚠️"} {savingsRate}% saved
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── PERIOD SELECTOR ── */}
        <View style={styles.periodRow}>
          {PERIOD_TABS.map((p, i) => (
            <TouchableOpacity
              key={p}
              style={[styles.periodTab, period === i && styles.periodTabActive]}
              onPress={() => setPeriod(i)}
            >
              <Text
                style={[
                  styles.periodTabText,
                  period === i && styles.periodTabTextActive,
                ]}
              >
                {p}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── INCOME vs EXPENSE CARDS ── */}
        <View style={styles.metricsRow}>
          <View style={[styles.metricCard, { borderTopColor: "#10B981" }]}>
            <Text style={styles.metricIcon}>📥</Text>
            <Text style={[styles.metricValue, { color: "#10B981" }]}>
              {formatINR(totalIncome)}
            </Text>
            <Text style={styles.metricLabel}>Total Income</Text>
          </View>
          <View style={[styles.metricCard, { borderTopColor: "#F43F5E" }]}>
            <Text style={styles.metricIcon}>📤</Text>
            <Text style={[styles.metricValue, { color: "#F43F5E" }]}>
              {formatINR(totalExpense)}
            </Text>
            <Text style={styles.metricLabel}>Total Spent</Text>
          </View>
        </View>

        {/* ── NET BALANCE BANNER ── */}
        <View
          style={[
            styles.balanceBanner,
            { backgroundColor: balance >= 0 ? "#ECFDF5" : "#FFF1F2" },
          ]}
        >
          <Text style={styles.balanceBannerLabel}>💰 Net Balance</Text>
          <Text
            style={[
              styles.balanceBannerValue,
              { color: balance >= 0 ? "#10B981" : "#F43F5E" },
            ]}
          >
            {balance >= 0 ? "+" : ""}
            {formatINR(balance)}
          </Text>
          <Text style={styles.balanceBannerSub}>
            You saved <Text style={{ fontWeight: "800" }}>{savingsRate}%</Text>{" "}
            of your income this month
          </Text>
        </View>

        {/* ── SAVINGS RATE BAR ── */}
        <View style={styles.savingsCard}>
          <View style={styles.savingsHeader}>
            <Text style={styles.savingsLabel}>Savings Rate</Text>
            <Text
              style={[
                styles.savingsPct,
                { color: savingsRate >= 20 ? "#10B981" : "#F43F5E" },
              ]}
            >
              {savingsRate}%
            </Text>
          </View>
          <View style={styles.savingsBarBg}>
            {/* 20% target marker */}
            <View style={[styles.savingsTarget, { left: "20%" }]} />
            <View
              style={[
                styles.savingsBarFill,
                {
                  width: `${Math.min(savingsRate, 100)}%`,
                  backgroundColor: savingsRate >= 20 ? "#10B981" : "#F59E0B",
                },
              ]}
            />
          </View>
          <Text style={styles.savingsHint}>
            Target: 20% · Marker shown on bar
          </Text>
        </View>

        {/* ── EXPENSE BREAKDOWN (horizontal bars) ── */}
        <View style={styles.breakdownCard}>
          <Text style={styles.breakdownTitle}>🏷️ Expense Breakdown</Text>
          <Text style={styles.breakdownSub}>Tap any row to see share</Text>

          {catStats.map((cat, idx) => {
            const pct = Math.round((cat.amount / totalExpense) * 100);
            const barPct = Math.round((cat.amount / maxCatAmt) * 100);
            return (
              <View key={cat.category} style={styles.catRow}>
                <View style={styles.catRowLeft}>
                  <Text style={styles.catRank}>#{idx + 1}</Text>
                  <Text style={styles.catName}>{cat.category}</Text>
                </View>
                <View style={styles.catBarWrap}>
                  <View style={styles.catBarBg}>
                    <View
                      style={[
                        styles.catBarFill,
                        { width: `${barPct}%`, backgroundColor: cat.color },
                      ]}
                    />
                  </View>
                  <Text style={[styles.catAmt, { color: cat.color }]}>
                    {formatINR(cat.amount)}
                    <Text style={styles.catPct}> {pct}%</Text>
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* ── QUICK STATS GRID ── */}
        <View style={styles.statsGrid}>
          <Text style={styles.statsGridTitle}>⚡ Quick Facts</Text>
          <View style={styles.statsGridRow}>
            <View style={styles.statChip}>
              <Text style={styles.statChipIcon}>🔢</Text>
              <Text style={styles.statChipVal}>{TRANSACTIONS.length}</Text>
              <Text style={styles.statChipLabel}>Transactions</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={styles.statChipIcon}>📈</Text>
              <Text style={styles.statChipVal}>
                {TRANSACTIONS.filter((t) => t.type === "income").length}
              </Text>
              <Text style={styles.statChipLabel}>Income Entries</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={styles.statChipIcon}>📉</Text>
              <Text style={styles.statChipVal}>
                {TRANSACTIONS.filter((t) => t.type === "expense").length}
              </Text>
              <Text style={styles.statChipLabel}>Expenses</Text>
            </View>
          </View>
          <View style={styles.statsGridRow}>
            <View style={styles.statChip}>
              <Text style={styles.statChipIcon}>🏆</Text>
              <Text style={styles.statChipVal}>
                {catStats[0]?.category ?? "—"}
              </Text>
              <Text style={styles.statChipLabel}>Top Category</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={styles.statChipIcon}>💸</Text>
              <Text style={styles.statChipVal}>
                {formatINR(
                  Math.round(
                    totalExpense /
                      TRANSACTIONS.filter((t) => t.type === "expense").length,
                  ),
                )}
              </Text>
              <Text style={styles.statChipLabel}>Avg Expense</Text>
            </View>
          </View>
        </View>

        {/* ── RECURRING PAYMENTS ── */}
        <View style={styles.recurringCard}>
          <View style={styles.recurringHeader}>
            <Text style={styles.recurringTitle}>🔁 Recurring Payments</Text>
            <Text style={styles.recurringTotal}>
              {formatINR(recurringTotal)}/mo
            </Text>
          </View>
          {RECURRING_ITEMS.map((item) => (
            <View key={item.label} style={styles.recurringRow}>
              <View>
                <Text style={styles.recurringLabel}>{item.label}</Text>
                <Text style={styles.recurringMeta}>
                  {item.category} · Every {item.day}th
                </Text>
              </View>
              <Text style={styles.recurringAmt}>{formatINR(item.amount)}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F8FAFF" },

  // ── Header ──────────────────────────────
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: "#1E1B4B",
  },
  headerTitle: { fontSize: 22, fontWeight: "800", color: "#fff" },
  headerSub: { fontSize: 13, color: "#A5B4FC", marginTop: 2 },
  savingsBadge: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  savingsBadgeText: { color: "#fff", fontWeight: "800", fontSize: 12 },

  // ── Period Tabs ──────────────────────────
  periodRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 4,
    backgroundColor: "#E8EAF6",
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  periodTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 9,
  },
  periodTabActive: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  periodTabText: { fontSize: 12, color: "#94A3B8", fontWeight: "600" },
  periodTabTextActive: { color: "#1E1B4B", fontWeight: "800" },

  // ── Metric Cards ─────────────────────────
  metricsRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 14,
    gap: 10,
  },
  metricCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    borderTopWidth: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  metricIcon: { fontSize: 24, marginBottom: 6 },
  metricValue: { fontSize: 15, fontWeight: "800" },
  metricLabel: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
    fontWeight: "600",
  },

  // ── Balance Banner ────────────────────────
  balanceBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
    marginBottom: 12,
  },
  balanceBannerLabel: { fontSize: 13, color: "#6B7280", fontWeight: "700" },
  balanceBannerValue: { fontSize: 28, fontWeight: "900", marginVertical: 4 },
  balanceBannerSub: { fontSize: 12, color: "#6B7280", textAlign: "center" },

  // ── Savings Rate Bar ─────────────────────
  savingsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  savingsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  savingsLabel: { fontSize: 13, fontWeight: "700", color: "#6B7280" },
  savingsPct: { fontSize: 13, fontWeight: "800" },
  savingsBarBg: {
    height: 12,
    backgroundColor: "#F1F5F9",
    borderRadius: 6,
    overflow: "hidden",
    position: "relative",
    marginBottom: 6,
  },
  savingsBarFill: { height: "100%", borderRadius: 6, position: "absolute" },
  savingsTarget: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: "#1E1B4B",
    zIndex: 1,
  },
  savingsHint: { fontSize: 11, color: "#94A3B8", textAlign: "right" },

  // ── Breakdown Card ────────────────────────
  breakdownCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  breakdownTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1E1B4B",
    marginBottom: 2,
  },
  breakdownSub: { fontSize: 11, color: "#94A3B8", marginBottom: 14 },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F8FAFF",
  },
  catRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    width: 130,
    gap: 6,
  },
  catRank: { fontSize: 11, color: "#CBD5E1", fontWeight: "700", width: 18 },
  catName: { fontSize: 13, color: "#374151", fontWeight: "600", flex: 1 },
  catBarWrap: { flex: 1, gap: 4 },
  catBarBg: {
    height: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 4,
    overflow: "hidden",
  },
  catBarFill: { height: "100%", borderRadius: 4 },
  catAmt: { fontSize: 12, fontWeight: "800" },
  catPct: { fontSize: 11, color: "#94A3B8", fontWeight: "500" },

  // ── Stats Grid ────────────────────────────
  statsGrid: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  statsGridTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1E1B4B",
    marginBottom: 14,
  },
  statsGridRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  statChip: {
    flex: 1,
    backgroundColor: "#F8FAFF",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E7FF",
  },
  statChipIcon: { fontSize: 20, marginBottom: 4 },
  statChipVal: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1E1B4B",
    textAlign: "center",
  },
  statChipLabel: {
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 2,
    textAlign: "center",
  },

  // ── Recurring Card ────────────────────────
  recurringCard: {
    backgroundColor: "#1E1B4B",
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
  },
  recurringHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  recurringTitle: { fontSize: 15, fontWeight: "800", color: "#C4B5FD" },
  recurringTotal: { fontSize: 14, fontWeight: "800", color: "#fff" },
  recurringRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#2D2A6E",
  },
  recurringLabel: { fontSize: 13, fontWeight: "700", color: "#fff" },
  recurringMeta: { fontSize: 11, color: "#6C63FF", marginTop: 2 },
  recurringAmt: { fontSize: 13, fontWeight: "800", color: "#F43F5E" },
});
