import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
} from "react-native";
import { BadPracticeScreen } from "./BadPracticeScreen";
import { GoodPracticeScreen } from "./GoodPracticeScreen";

type Tab = "bad" | "good";

export const HomeScreen = () => {
  const [activeTab, setActiveTab] = useState<Tab>("bad");

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Race Condition Demo</Text>
        <Text style={styles.headerSub}>La Vaquita — split de cuenta</Text>
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "bad" && styles.tabBad]}
          onPress={() => setActiveTab("bad")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "bad" && styles.tabTextBad,
            ]}
          >
            Mala práctica
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "good" && styles.tabGood]}
          onPress={() => setActiveTab("good")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "good" && styles.tabTextGood,
            ]}
          >
            Buena práctica
          </Text>
        </TouchableOpacity>
      </View>

      {/* Screen */}
      <View style={styles.screenContainer}>
        {activeTab === "bad" ? <BadPracticeScreen /> : <GoodPracticeScreen />}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },

  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 0.5,
    borderBottomColor: "#E5E7EB",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  headerSub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 1,
  },

  tabBar: {
    flexDirection: "row",
    padding: 6,
    backgroundColor: "#F3F4F6",
    margin: 12,
    borderRadius: 12,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: "center",
  },
  tabBad: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  tabGood: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#6B7280",
  },
  tabTextBad: {
    color: "#991B1B",
    fontWeight: "700",
  },
  tabTextGood: {
    color: "#166534",
    fontWeight: "700",
  },

  screenContainer: { flex: 1 },
});