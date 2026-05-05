// ─── Domain ───────────────────────────────────────────────────────────────────

export type ParticipantId = "ANA" | "BETO" | "CARLA" | "DIEGO";

export interface Participant {
  readonly id: ParticipantId;
  readonly name: string;
  readonly amount: number;
  readonly avatarColor: string;
  readonly avatarText: string;
}

export type PaymentStatus = "idle" | "pending" | "success" | "rejected" | "error";

export interface ParticipantState extends Participant {
  status: PaymentStatus;
}

// ─── Log ──────────────────────────────────────────────────────────────────────

export type LogLevel = "info" | "success" | "error" | "warning";

export interface LogEntry {
  readonly id: string;
  readonly timestamp: string;
  readonly message: string;
  readonly level: LogLevel;
}

// ─── Store shape ──────────────────────────────────────────────────────────────

export interface VaquitaState {
  balance: number;
  participants: ParticipantState[];
  log: LogEntry[];
}

export interface VaquitaActions {
  pay: (id: ParticipantId) => Promise<void>;
  simultaneousPay: (idA: ParticipantId, idB: ParticipantId) => Promise<void>;
  reset: () => void;
}

export type VaquitaStore = VaquitaState & VaquitaActions;

// ─── Stress test ──────────────────────────────────────────────────────────────

export interface StressResult {
  attempts: number;
  succeeded: number;
  ghostCharges: number;
  finalBalance: number;
  expectedBalance: number;
}


//  helpers

export const INITIAL_BALANCE = 200;
 
export const PARTICIPANTS: Readonly<Participant[]> = [
  { id: "ANA",   name: "Ana",   amount: 50, avatarColor: "#EEEDFE", avatarText: "AN" },
  { id: "BETO",  name: "Beto",  amount: 60, avatarColor: "#E1F5EE", avatarText: "BE" },
  { id: "CARLA", name: "Carla", amount: 50, avatarColor: "#FAEEDA", avatarText: "CA" },
  { id: "DIEGO", name: "Diego", amount: 40, avatarColor: "#FAECE7", avatarText: "DI" },
] as const;
 
export const buildInitialState = (): VaquitaState => ({
  balance: INITIAL_BALANCE,
  log: [],
  participants: PARTICIPANTS.map(
    (p): ParticipantState => ({ ...p, status: "idle" })
  ),
});
