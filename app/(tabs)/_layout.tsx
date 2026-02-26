/**
 * ============================================================
 *  TAB LAYOUT — Expense Tracker (FIXED)
 *
 *  ROOT CAUSE of broken tab bar:
 *  1. explore.tsx still exists in (tabs)/ folder → expo-router
 *     auto-registers it and shows it as an extra tab slot.
 *     FIX: Add `href: null` to completely hide it from the bar.
 *
 *  2. Android gesture navigation bar overlaps the tab bar,
 *     making the system back/home/recents render INSIDE it.
 *     FIX: Increase height + paddingBottom on Android.
 *
 *  3 tabs only — Tracker / Budget / Stats
 * ============================================================
 */

import { Tabs } from "expo-router";
import React from "react";
import { Platform, StyleSheet, Text } from "react-native";

import { HapticTab } from "@/components/haptic-tab";

// ── Emoji tab icon (no SF Symbols needed) ────────────────────
const TabIcon = ({ emoji, focused }: { emoji: string; focused: boolean }) => (
  <Text style={[styles.tabIcon, { opacity: focused ? 1 : 0.45 }]}>{emoji}</Text>
);

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: "#1E1B4B",
          borderTopColor: "#2D2A6E",
          borderTopWidth: 1,
          // ── FIX 2: Android gesture nav bar is ~48px tall.
          // Extra height + paddingBottom pushes our tab content
          // above the system back/home/recents buttons.
          height: Platform.OS === "ios" ? 150 : 100,
          paddingBottom: Platform.OS === "ios" ? 26 : 12,
          paddingTop: 8,
        },
        tabBarActiveTintColor: "#A5B4FC",
        tabBarInactiveTintColor: "#4B5563",
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
          marginTop: 1,
          letterSpacing: 0.2,
        },
      }}
    >
      {/* ── Tab 1: Tracker (index.tsx) ── */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Tracker",
          tabBarIcon: ({ focused }) => <TabIcon emoji="💰" focused={focused} />,
        }}
      />

      {/* ── Tab 2: Budget (budget.tsx) ── */}
      <Tabs.Screen
        name="budget"
        options={{
          title: "Budget",
          tabBarIcon: ({ focused }) => <TabIcon emoji="🎯" focused={focused} />,
        }}
      />

      {/* ── Tab 3: Stats (stats.tsx) ── */}
      <Tabs.Screen
        name="stats"
        options={{
          title: "Stats",
          tabBarIcon: ({ focused }) => <TabIcon emoji="📊" focused={focused} />,
        }}
      />

      {/*
       * ── FIX 1: HIDE explore.tsx ──────────────────────────────
       * expo-router auto-registers EVERY .tsx file in (tabs)/ as
       * a tab — including the old default explore.tsx. That's what
       * was causing the extra ghost slots (back-button icons +
       * "explore" label) in your tab bar.
       *
       * href: null removes it from the tab bar completely.
       * You can also just DELETE explore.tsx from your project
       * entirely, in which case remove this block too.
       */}
      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    fontSize: 22,
    lineHeight: 28,
  },
});
