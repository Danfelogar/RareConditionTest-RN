import { create } from "zustand";

import {
  type VaquitaStore,
  type ParticipantId,
  type LogEntry,
  type LogLevel,
  buildInitialState,
} from "../types/vaquita";
import { atomicProcessPayment } from "../services/paymentService";

// ─── Mutex queue ──────────────────────────────────────────────────────────────

type QueuedOperation = () => Promise<void>;

class AsyncMutex {
  private queue: QueuedOperation[] = [];
  private locked = false;

  enqueue(op: QueuedOperation): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.queue.push(async () => {
        try {
          await op();
          resolve();
        } catch (err) {
          reject(err);
        }
      });
      if (!this.locked) this.drain();
    });
  }

  private async drain(): Promise<void> {
    this.locked = true;
    while (this.queue.length > 0) {
      const next = this.queue.shift();
      if (next) await next();
    }
    this.locked = false;
  }

  get isLocked(): boolean {
    return this.locked;
  }

  get pendingCount(): number {
    return this.queue.length;
  }
}

// One mutex per store instance — reset creates a new one
let paymentMutex = new AsyncMutex();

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
 * GOOD PRACTICE store.
 *
 * Every payment goes through AsyncMutex.enqueue().
 * The mutex drains the queue sequentially — only one payment
 * executes at a time. No two calls can read the same balance snapshot
 * because the second call doesn't start until the first has finished writing.
 *
 * This mirrors:
 *   - SQL: SELECT FOR UPDATE / BEGIN TRANSACTION
 *   - Firestore: runTransaction()
 *   - Supabase: RPC with row-level lock
 */
export const useVaquitaGoodStore = create<VaquitaStore>((set, get) => ({
  ...buildInitialState(),

  pay: async (id: ParticipantId): Promise<void> => {
    const participant = get().participants.find((p) => p.id === id);
    if (!participant || participant.status === "pending") return;

    set((s) => ({
      participants: s.participants.map((p) =>
        p.id === id ? { ...p, status: "pending" } : p
      ),
      log: [
        ...s.log,
        makeLog(
          `${participant.name} en cola de pago... (mutex: ${paymentMutex.isLocked ? "ocupado" : "libre"})`,
          "info"
        ),
      ],
    }));

    // The entire read-check-write block is inside the mutex.
    // It will not start until all previous enqueued operations finish.
    await paymentMutex.enqueue(async () => {
      // ✅ Read happens INSIDE the lock — guaranteed fresh value
      const currentBalance = get().balance;

      set((s) => ({
        log: [
          ...s.log,
          makeLog(
            `${participant.name} lee saldo fresco: $${currentBalance} (dentro del lock)`,
            "info"
          ),
        ],
      }));

      const result = await atomicProcessPayment(currentBalance, participant.amount);

      if (result.ok) {
        // ✅ Write is also inside the lock — no other call can interleave
        const newBalance = currentBalance - participant.amount;

        set((s) => ({
          balance: newBalance,
          participants: s.participants.map((p) =>
            p.id === id ? { ...p, status: "success" } : p
          ),
          log: [
            ...s.log,
            makeLog(
              `${participant.name} pago OK — nuevo saldo: $${newBalance.toFixed(2)}`,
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
            makeLog(
              `${participant.name} rechazado — saldo insuficiente (saldo actual: $${currentBalance})`,
              "error"
            ),
          ],
        }));
      }
    });
  },

  simultaneousPay: async (
    idA: ParticipantId,
    idB: ParticipantId
  ): Promise<void> => {
    set((s) => ({
      log: [
        ...s.log,
        makeLog("⚡ DOS PAGOS SIMULTÁNEOS — protegidos por mutex", "info"),
      ],
    }));
    // Both fire at the same time — but AsyncMutex serializes them
    await Promise.all([get().pay(idA), get().pay(idB)]);

    set((s) => ({
      log: [
        ...s.log,
        makeLog(
          `✅ Ambos procesados en orden — saldo final: $${get().balance.toFixed(2)}`,
          "success"
        ),
      ],
    }));
  },

  reset: (): void => {
    paymentMutex = new AsyncMutex(); // fresh mutex on reset
    set(buildInitialState());
  },
}));