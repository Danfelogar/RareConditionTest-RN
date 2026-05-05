import React, { memo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import type { ParticipantState, PaymentStatus } from "../types/vaquita";

interface Props {
  participant: ParticipantState;
  onPay: () => void;
}

const STATUS_CONFIG: Record<
  PaymentStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  idle:     { label: "Pagar",      bg: "#FFFFFF", text: "#1A1A1A", border: "#E0E0E0" },
  pending:  { label: "Procesando", bg: "#EFF6FF", text: "#1D6FA8", border: "#BFDBFE" },
  success:  { label: "Pagado ✓",   bg: "#F0FDF4", text: "#166534", border: "#BBF7D0" },
  rejected: { label: "Rechazado",  bg: "#FEF2F2", text: "#991B1B", border: "#FECACA" },
  error:    { label: "Error",      bg: "#FEF2F2", text: "#991B1B", border: "#FECACA" },
};

export const ParticipantCard = memo(({ participant, onPay }: Props) => {
  const cfg = STATUS_CONFIG[participant.status];
  const isDisabled = participant.status !== "idle";

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: participant.avatarColor }]}>
          <Text style={styles.avatarText}>{participant.avatarText}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{participant.name}</Text>
          <Text style={styles.amount}>${participant.amount}.00</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          { backgroundColor: cfg.bg, borderColor: cfg.border },
          isDisabled && styles.buttonDisabled,
        ]}
        onPress={onPay}
        disabled={isDisabled}
        activeOpacity={0.7}
      >
        {participant.status === "pending" ? (
          <ActivityIndicator size="small" color={cfg.text} />
        ) : (
          <Text style={[styles.buttonText, { color: cfg.text }]}>{cfg.label}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
});

ParticipantCard.displayName = "ParticipantCard";

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
    borderWidth: 0.5,
    borderColor: "#E5E7EB",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#374151",
  },
  info: { flex: 1 },
  name: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  amount: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 1,
  },
  button: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 34,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: {
    fontSize: 12,
    fontWeight: "600",
  },
});