import React, { useState, memo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import Slider from "@react-native-community/slider";
import { useStressTest } from "../hooks/useStressTest";

interface Props {
  mode: "bad" | "good";
}

export const StressTestPanel = memo(({ mode }: Props) => {
  const [attempts, setAttempts] = useState(50);
  const [amountPerPayment, setAmountPerPayment] = useState(10);
  const { isRunning, result, run } = useStressTest({ mode });

  const handleRun = (): void => {
    run(attempts, amountPerPayment);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Stress test</Text>

      <View style={styles.sliderRow}>
        <Text style={styles.sliderLabel}>
          Intentos: <Text style={styles.sliderValue}>{attempts}</Text>
        </Text>
        <Slider
          style={styles.slider}
          minimumValue={10}
          maximumValue={200}
          step={10}
          value={attempts}
          onValueChange={(v) => setAttempts(Math.round(v))}
          minimumTrackTintColor="#3B82F6"
          maximumTrackTintColor="#D1D5DB"
          thumbTintColor="#3B82F6"
        />
      </View>

      <View style={styles.sliderRow}>
        <Text style={styles.sliderLabel}>
          Monto c/u: <Text style={styles.sliderValue}>${amountPerPayment}</Text>
        </Text>
        <Slider
          style={styles.slider}
          minimumValue={5}
          maximumValue={50}
          step={5}
          value={amountPerPayment}
          onValueChange={(v) => setAmountPerPayment(Math.round(v))}
          minimumTrackTintColor="#3B82F6"
          maximumTrackTintColor="#D1D5DB"
          thumbTintColor="#3B82F6"
        />
      </View>

      <TouchableOpacity
        style={[styles.runButton, isRunning && styles.runButtonDisabled]}
        onPress={handleRun}
        disabled={isRunning}
        activeOpacity={0.7}
      >
        {isRunning ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Text style={styles.runButtonText}>Ejecutar test</Text>
        )}
      </TouchableOpacity>

      {result !== null && (
        <View style={styles.metrics}>
          <MetricCard label="Intentos" value={result.attempts} />
          <MetricCard label="Éxitos" value={result.succeeded} color="#166534" />
          <MetricCard
            label="Cobros fantasma"
            value={result.ghostCharges}
            color={result.ghostCharges > 0 ? "#991B1B" : "#166534"}
          />
        </View>
      )}

      {result !== null && (
        <View style={styles.balanceSummary}>
          <Text style={styles.balanceText}>
            Saldo final:{" "}
            <Text style={{ color: result.finalBalance < 0 ? "#991B1B" : "#166534" }}>
              ${result.finalBalance.toFixed(2)}
            </Text>
            {"  "}esperado:{" "}
            <Text style={{ color: "#374151" }}>
              ${result.expectedBalance.toFixed(2)}
            </Text>
          </Text>
        </View>
      )}
    </View>
  );
});

StressTestPanel.displayName = "StressTestPanel";

// ─── MetricCard ───────────────────────────────────────────────────────────────

interface MetricCardProps {
  label: string;
  value: number;
  color?: string;
}

const MetricCard = ({ label, value, color = "#111827" }: MetricCardProps) => (
  <View style={metricStyles.card}>
    <Text style={[metricStyles.value, { color }]}>{value}</Text>
    <Text style={metricStyles.label}>{label}</Text>
  </View>
);

const metricStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#E5E7EB",
  },
  value: {
    fontSize: 22,
    fontWeight: "600",
  },
  label: {
    fontSize: 10,
    color: "#6B7280",
    marginTop: 2,
    textAlign: "center",
  },
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 0.5,
    borderColor: "#E5E7EB",
    marginTop: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 14,
  },
  sliderRow: {
    marginBottom: 10,
  },
  sliderLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  sliderValue: {
    fontWeight: "600",
    color: "#111827",
  },
  slider: {
    width: "100%",
    height: 32,
  },
  runButton: {
    backgroundColor: "#1D4ED8",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
    marginTop: 4,
    marginBottom: 12,
  },
  runButtonDisabled: {
    opacity: 0.6,
  },
  runButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  metrics: {
    flexDirection: "row",
    gap: 8,
  },
  balanceSummary: {
    marginTop: 10,
    padding: 10,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: "#E5E7EB",
  },
  balanceText: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
  },
});