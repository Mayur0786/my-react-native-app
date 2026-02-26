/**
 * ============================================================
 *  BUDGET TAB — app/(tabs)/budget.tsx
 *
 *  Shows per-category monthly budget limits with:
 *  ✅ Live progress bars (calculated from shared transactions)
 *  ✅ Over-budget alerts (red highlight)
 *  ✅ Remaining vs spent breakdown
 *  ✅ Tip card at the bottom
 *
 *  NOTE: In a real app, transactions would come from a shared
 *  context/store. Here we import INITIAL_TRANSACTIONS directly
 *  from the component file to keep it self-contained for
 *  the mini project.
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

// ── Status bar height fix (same as main ExpenseTrackerApp) ──
const STATUS_BAR_HEIGHT =
  Platform.OS === "android" ? (StatusBar.currentHeight ?? 24) : 0;

// ── Currency formatter — Indian Rupee ──────────────────────
const formatINR = (amount: number): string =>
  "₹" + amount.toLocaleString("en-IN");

// ── Seed transactions (mirrors ExpenseTrackerApp) ──────────
// In a production app, lift this state to a Context provider.
const SEED_TRANSACTIONS = [
  { id: 2, amount: 3200, type: "expense", category: "🍔 Food" },
  { id: 4, amount: 18000, type: "expense", category: "🏠 Rent" },
  { id: 5, amount: 649, type: "expense", category: "🎮 Entertainment" },
  { id: 6, amount: 320, type: "expense", category: "🚗 Transport" },
];

// ── Budget goal definitions ────────────────────────────────
type BudgetGoal = {
  category: string;
  icon: string;
  limit: number;
  color: string;
  tip: string;
};

const BUDGET_GOALS: BudgetGoal[] = [
  {
    category: "🍔 Food",
    icon: "🍔",
    limit: 5000,
    color: "#FF6B6B",
    tip: "Meal prep on Sundays to cut costs",
  },
  {
    category: "🚗 Transport",
    icon: "🚗",
    limit: 3000,
    color: "#4ECDC4",
    tip: "Use metro/bus for daily commute",
  },
  {
    category: "🏠 Rent",
    icon: "🏠",
    limit: 20000,
    color: "#A855F7",
    tip: "Consider splitting rent with a flatmate",
  },
  {
    category: "🎮 Entertainment",
    icon: "🎮",
    limit: 2000,
    color: "#F59E0B",
    tip: "Share subscriptions with family",
  },
  {
    category: "💊 Health",
    icon: "💊",
    limit: 4000,
    color: "#10B981",
    tip: "Prevention is cheaper than cure",
  },
];

// ── Month labels for selector ───────────────────────────────
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const CURRENT_MONTH = new Date().getMonth(); // 0-indexed

export default function BudgetScreen() {
  const [selectedMonth, setSelectedMonth] = useState(CURRENT_MONTH);
  const [expandedGoal, setExpandedGoal] = useState<string | null>(null);

  // ── Calculate spent per category from seed data ──────────
  const getSpent = (category: string): number =>
    SEED_TRANSACTIONS.filter(
      (tx) => tx.type === "expense" && tx.category === category,
    ).reduce((acc, tx) => acc + tx.amount, 0);

  // ── Total budget & total spent ────────────────────────────
  const totalBudget = BUDGET_GOALS.reduce((a, g) => a + g.limit, 0);
  const totalSpent = BUDGET_GOALS.reduce((a, g) => a + getSpent(g.category), 0);
  const totalPct = Math.min(Math.round((totalSpent / totalBudget) * 100), 100);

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
          <Text style={styles.headerTitle}>🎯 Budget Goals</Text>
          <Text style={styles.headerSub}>February 2026</Text>
        </View>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{totalPct}% used</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── MONTH STRIP ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.monthStrip}
          contentContainerStyle={styles.monthStripContent}
        >
          {MONTHS.map((m, i) => (
            <TouchableOpacity
              key={m}
              style={[
                styles.monthChip,
                selectedMonth === i && styles.monthChipActive,
              ]}
              onPress={() => setSelectedMonth(i)}
            >
              <Text
                style={[
                  styles.monthChipText,
                  selectedMonth === i && styles.monthChipTextActive,
                ]}
              >
                {m}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── OVERALL SUMMARY CARD ── */}
        <View style={styles.overallCard}>
          <View style={styles.overallRow}>
            <View style={styles.overallItem}>
              <Text style={styles.overallLabel}>Total Budget</Text>
              <Text style={[styles.overallValue, { color: "#6C63FF" }]}>
                {formatINR(totalBudget)}
              </Text>
            </View>
            <View style={styles.overallDivider} />
            <View style={styles.overallItem}>
              <Text style={styles.overallLabel}>Spent</Text>
              <Text style={[styles.overallValue, { color: "#F43F5E" }]}>
                {formatINR(totalSpent)}
              </Text>
            </View>
            <View style={styles.overallDivider} />
            <View style={styles.overallItem}>
              <Text style={styles.overallLabel}>Remaining</Text>
              <Text style={[styles.overallValue, { color: "#10B981" }]}>
                {formatINR(totalBudget - totalSpent)}
              </Text>
            </View>
          </View>

          {/* Overall progress bar */}
          <View style={styles.overallBarBg}>
            <View
              style={[
                styles.overallBarFill,
                {
                  width: `${totalPct}%`,
                  backgroundColor: totalPct > 80 ? "#F43F5E" : "#6C63FF",
                },
              ]}
            />
          </View>
          <Text style={styles.overallPctText}>
            {totalPct}% of monthly budget used
          </Text>
        </View>

        {/* ── PER-CATEGORY BUDGET ROWS ── */}
        <View style={styles.goalsCard}>
          <Text style={styles.goalsTitle}>Category Breakdown</Text>

          {BUDGET_GOALS.map((goal) => {
            const spent = getSpent(goal.category);
            const remaining = goal.limit - spent;
            const pct = Math.min(Math.round((spent / goal.limit) * 100), 100);
            const over = spent > goal.limit;
            const isOpen = expandedGoal === goal.category;

            return (
              <TouchableOpacity
                key={goal.category}
                activeOpacity={0.85}
                onPress={() => setExpandedGoal(isOpen ? null : goal.category)}
                style={styles.goalRow}
              >
                {/* Top row: category + amount */}
                <View style={styles.goalHeader}>
                  <Text style={styles.goalCat}>{goal.category}</Text>
                  <Text
                    style={[styles.goalAmounts, over && { color: "#F43F5E" }]}
                  >
                    {formatINR(spent)}{" "}
                    <Text style={styles.goalLimit}>
                      / {formatINR(goal.limit)}
                    </Text>
                  </Text>
                </View>

                {/* Progress bar */}
                <View style={styles.goalBarBg}>
                  <View
                    style={[
                      styles.goalBarFill,
                      {
                        width: `${pct}%`,
                        backgroundColor: over ? "#F43F5E" : goal.color,
                      },
                    ]}
                  />
                </View>

                {/* Percentage + status */}
                <View style={styles.goalFooter}>
                  <Text
                    style={[
                      styles.goalPct,
                      { color: over ? "#F43F5E" : "#94A3B8" },
                    ]}
                  >
                    {over
                      ? `⚠️ Over by ${formatINR(Math.abs(remaining))}`
                      : `${pct}% used · ${formatINR(remaining)} left`}
                  </Text>
                  <Text style={styles.goalChevron}>{isOpen ? "▲" : "▼"}</Text>
                </View>

                {/* Expanded detail */}
                {isOpen && (
                  <View style={styles.goalDetail}>
                    <View
                      style={[
                        styles.goalDetailBar,
                        { borderLeftColor: goal.color },
                      ]}
                    >
                      <Text style={styles.goalDetailText}>💡 {goal.tip}</Text>
                    </View>
                    <View style={styles.goalDetailStats}>
                      <View style={styles.goalStatChip}>
                        <Text style={styles.goalStatLabel}>Spent</Text>
                        <Text
                          style={[styles.goalStatVal, { color: "#F43F5E" }]}
                        >
                          {formatINR(spent)}
                        </Text>
                      </View>
                      <View style={styles.goalStatChip}>
                        <Text style={styles.goalStatLabel}>Budget</Text>
                        <Text
                          style={[styles.goalStatVal, { color: "#6C63FF" }]}
                        >
                          {formatINR(goal.limit)}
                        </Text>
                      </View>
                      <View style={styles.goalStatChip}>
                        <Text style={styles.goalStatLabel}>
                          {over ? "Over" : "Left"}
                        </Text>
                        <Text
                          style={[
                            styles.goalStatVal,
                            { color: over ? "#F43F5E" : "#10B981" },
                          ]}
                        >
                          {formatINR(Math.abs(remaining))}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── SAVINGS TIP CARD ── */}
        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>💡 Smart Saving Tip</Text>
          <Text style={styles.tipText}>
            Follow the <Text style={styles.tipHighlight}>50/30/20 rule</Text>:
            spend 50% on needs (rent, food), 30% on wants (entertainment), and
            save 20% every month. Your current savings rate is{" "}
            <Text style={styles.tipHighlight}>
              {Math.max(
                0,
                Math.round(((totalBudget - totalSpent) / totalBudget) * 100),
              )}
              %
            </Text>
            .
          </Text>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFF",
  },

  // ── Header ────────────────────────────────
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: "#1E1B4B",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
  },
  headerSub: {
    fontSize: 13,
    color: "#A5B4FC",
    marginTop: 2,
  },
  headerBadge: {
    backgroundColor: "#6C63FF",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  headerBadgeText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 13,
  },

  // ── Month Strip ───────────────────────────
  monthStrip: {
    marginTop: 16,
    marginBottom: 4,
  },
  monthStripContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  monthChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#E8EAF6",
  },
  monthChipActive: {
    backgroundColor: "#6C63FF",
  },
  monthChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  monthChipTextActive: {
    color: "#fff",
    fontWeight: "800",
  },

  // ── Overall Card ──────────────────────────
  overallCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  overallRow: {
    flexDirection: "row",
    marginBottom: 16,
  },
  overallItem: {
    flex: 1,
    alignItems: "center",
  },
  overallDivider: {
    width: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 4,
  },
  overallLabel: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
  },
  overallValue: {
    fontSize: 15,
    fontWeight: "800",
  },
  overallBarBg: {
    height: 10,
    backgroundColor: "#F1F5F9",
    borderRadius: 5,
    overflow: "hidden",
    marginBottom: 8,
  },
  overallBarFill: {
    height: "100%",
    borderRadius: 5,
  },
  overallPctText: {
    fontSize: 12,
    color: "#94A3B8",
    textAlign: "center",
  },

  // ── Goals Card ────────────────────────────
  goalsCard: {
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
  goalsTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1E1B4B",
    marginBottom: 16,
  },
  goalRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  goalCat: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1E1B4B",
  },
  goalAmounts: {
    fontSize: 14,
    fontWeight: "800",
    color: "#374151",
  },
  goalLimit: {
    fontWeight: "500",
    color: "#94A3B8",
    fontSize: 12,
  },
  goalBarBg: {
    height: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 6,
  },
  goalBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  goalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  goalPct: {
    fontSize: 11,
    fontWeight: "600",
  },
  goalChevron: {
    fontSize: 10,
    color: "#CBD5E1",
  },
  goalDetail: {
    marginTop: 12,
    gap: 10,
  },
  goalDetailBar: {
    borderLeftWidth: 3,
    paddingLeft: 10,
  },
  goalDetailText: {
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 18,
    fontStyle: "italic",
  },
  goalDetailStats: {
    flexDirection: "row",
    gap: 8,
  },
  goalStatChip: {
    flex: 1,
    backgroundColor: "#F8FAFF",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E7FF",
  },
  goalStatLabel: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  goalStatVal: {
    fontSize: 13,
    fontWeight: "800",
  },

  // ── Tip Card ──────────────────────────────
  tipCard: {
    backgroundColor: "#1E1B4B",
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#C4B5FD",
    marginBottom: 8,
  },
  tipText: {
    fontSize: 13,
    color: "#A5B4FC",
    lineHeight: 20,
  },
  tipHighlight: {
    color: "#fff",
    fontWeight: "800",
  },
});
