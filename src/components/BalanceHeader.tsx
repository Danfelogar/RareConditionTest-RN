import React, { memo } from "react";
import { View, Text, StyleSheet } from "react-native";

interface BadgeCfg {
  label: string;
  bg: string;
  text: string;
}

interface Props {
  balance: number;
  modeBadge: BadgeCfg;
}

export const BalanceHeader = memo(({ balance, modeBadge }: Props) => {
  const balanceColor =
    balance > 100 ? "#166534" : balance > 0 ? "#92400E" : "#991B1B";

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.receiptTitle}>La Vaquita</Text>
        <Text style={styles.receiptSub}>Cena grupal · 4 participantes</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.balanceLabel}>Saldo pendiente</Text>
        <Text style={[styles.balanceAmount, { color: balanceColor }]}>
          ${balance.toFixed(2)}
        </Text>
        <View style={[styles.badge, { backgroundColor: modeBadge.bg }]}>
          <Text style={[styles.badgeText, { color: modeBadge.text }]}>
            {modeBadge.label}
          </Text>
        </View>
      </View>
    </View>
  );
});

BalanceHeader.displayName = "BalanceHeader";

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  receiptTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  receiptSub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  right: { alignItems: "flex-end" },
  balanceLabel: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  badge: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "600",
  },
});