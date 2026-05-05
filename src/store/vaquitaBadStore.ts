import { create } from "zustand";

import {
  type VaquitaStore,
  type ParticipantId,
  type LogEntry,
  type LogLevel,
  buildInitialState,
} from "../types/vaquita";
import { unsafeProcessPayment } from "../services/paymentService";

// ─── Helpers ──────────────────────────────────────────────────────────────────

let logCounter = 0;

const makeLog = (message: string, level: LogLevel): LogEntry => ({
  id: `log-${++logCounter}-${Date.now()}`,
  timestamp: new Date().toLocaleTimeString("es", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }),
  message,
  level,
});

// ─── Store ────────────────────────────────────────────────────────────────────

/**
 * BAD PRACTICE store.
 *
 * The race condition lives here:
 *   1. pay() reads `get().balance` (snapshot)
 *   2. awaits network (async gap — other calls can run here)
 *   3. writes back `snapshot - amount`
 *
 * If two calls read the same snapshot before either writes,
 * both "succeed" and the balance is only debited once.
 */
export const useVaquitaBadStore = create<VaquitaStore>((set, get) => ({
  ...buildInitialState(),

  pay: async (id: ParticipantId): Promise<void> => {
    const participant = get().participants.find((p) => p.id === id);
    if (!participant || participant.status === "pending") return;

    // Mark as pending
    set((s) => ({
      participants: s.participants.map((p) =>
        p.id === id ? { ...p, status: "pending" } : p
      ),
      log: [
        ...s.log,
        makeLog(`${participant.name} iniciando pago $${participant.amount}...`, "info"),
      ],
    }));

    // ⚠️ RACE WINDOW STARTS HERE
    // We snapshot the balance at this moment.
    // Another concurrent call can read the SAME value before we write.
    const balanceSnapshot = get().balance;

    set((s) => ({
      log: [
        ...s.log,
        makeLog(
          `${participant.name} lee saldo: $${balanceSnapshot} (snapshot)`,
          "warning"
        ),
      ],
    }));

    const result = await unsafeProcessPayment(balanceSnapshot, participant.amount);
    // ⚠️ RACE WINDOW ENDS HERE — another call may have already written

    if (result.ok) {
      // We write based on the OLD snapshot, not the current balance.
      // If another payment landed between our read and write, we overwrite it.
      const newBalance = balanceSnapshot - participant.amount;

      set((s) => ({
        balance: newBalance, // ← overwrites whatever concurrent writes happened
        participants: s.participants.map((p) =>
          p.id === id ? { ...p, status: "success" } : p
        ),
        log: [
          ...s.log,
          makeLog(
            `${participant.name} escribe saldo: $${newBalance.toFixed(2)} ← basado en snapshot viejo`,
            "success"
          ),
        ],
      }));
    } else {
      set((s) => ({
        participants: s.participants.map((p) =>
          p.id === id ? { ...p, status: "rejected" } : p
        ),
        log: [
          ...s.log,
          makeLog(`${participant.name} rechazado — fondos insuficientes`, "error"),
        ],
      }));
    }
  },

  simultaneousPay: async (
    idA: ParticipantId,
    idB: ParticipantId
  ): Promise<void> => {
    set((s) => ({
      log: [
        ...s.log,
        makeLog("⚡ DOS PAGOS SIMULTÁNEOS — race condition activada", "warning"),
      ],
    }));
    // Fire both without awaiting — they race
    await Promise.all([get().pay(idA), get().pay(idB)]);

    const finalBalance = get().balance;
    if (finalBalance < 0) {
      set((s) => ({
        log: [
          ...s.log,
          makeLog(
            `💥 SALDO NEGATIVO: $${finalBalance.toFixed(2)} — cobro fantasma detectado`,
            "error"
          ),
        ],
      }));
    }
  },

  reset: (): void => {
    set(buildInitialState());
  },
}));