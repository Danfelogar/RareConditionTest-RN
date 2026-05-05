import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { useVaquitaBadStore } from "../store/vaquitaBadStore";
import { ParticipantCard } from "../components/ParticipantCard";
import { LogBox } from "../components/LogBox";
import { BalanceHeader } from "../components/BalanceHeader";
import { StressTestPanel } from "../components/StressTestPanel";
import type { ParticipantId } from "../types/vaquita";

const MODE_BADGE = {
  label: "sin bloqueo ⚠️",
  bg: "#FEF3C7",
  text: "#92400E",
} as const;

export const BadPracticeScreen = () => {
  const { balance, participants, log, pay, simultaneousPay, reset } =
    useVaquitaBadStore();

  const handleSimultaneous = (): void => {
    simultaneousPay("ANA", "CARLA");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Warning banner */}
        <View style={styles.warningBanner}>
          <Text style={styles.warningTitle}>Mala práctica — Race condition</Text>
          <Text style={styles.warningBody}>
            El store lee el saldo, espera la red, luego escribe. Si dos pagos
            leen el mismo snapshot, ambos "pasan" y el saldo queda incorrecto.
          </Text>
        </View>

        {/* Main card */}
        <View style={styles.card}>
          <BalanceHeader balance={balance} modeBadge={MODE_BADGE} />

          <View style={styles.grid}>
            {participants.map((p) => (
              <View key={p.id} style={styles.gridItem}>
                <ParticipantCard
                  participant={p}
                  onPay={() => pay(p.id as ParticipantId)}
                />
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.simultaneousBtn}
              onPress={handleSimultaneous}
              activeOpacity={0.7}
            >
              <Text style={styles.simultaneousBtnText}>
                ⚡ Simular 2 pagos simultáneos
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resetBtn}
              onPress={reset}
              activeOpacity={0.7}
            >
              <Text style={styles.resetBtnText}>Reiniciar</Text>
            </TouchableOpacity>
          </View>

          <LogBox entries={log} />
        </View>

        <StressTestPanel mode="bad" />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F9FAFB" },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },

  warningBanner: {
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  warningTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#991B1B",
    marginBottom: 4,
  },
  warningBody: {
    fontSize: 12,
    color: "#7F1D1D",
    lineHeight: 18,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 0.5,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 12,
  },
  gridItem: { width: "47.5%" },

  actions: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  simultaneousBtn: {
    flex: 1,
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  simultaneousBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#991B1B",
  },
  resetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  resetBtnText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },
});