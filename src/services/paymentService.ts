// Simulates the async gap that makes race conditions possible.
// In production this would be a fetch() to your banking API.

export type PaymentResult =
  | { ok: true }
  | { ok: false; reason: "insufficient_funds" | "server_error" };

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** Simulates network round-trip latency (50–150ms jitter). */
export const fakeNetworkDelay = (): Promise<void> =>
  delay(50 + Math.random() * 100);

/** Short delay used inside the mutex queue between operations. */
export const fakeAtomicDelay = (): Promise<void> => delay(40);

/**
 * BAD: Simulates what a naive client-side check looks like.
 * Reads balance, waits, then writes — no atomicity guarantee.
 */
export const unsafeProcessPayment = async (
  currentBalance: number,
  amount: number
): Promise<PaymentResult> => {
  await fakeNetworkDelay();
  if (currentBalance >= amount) {
    return { ok: true };
  }
  return { ok: false, reason: "insufficient_funds" };
};

/**
 * GOOD: Simulates an atomic backend operation.
 * The balance check AND deduction happen together server-side.
 * We receive a definitive result — no local read-modify-write.
 */
export const atomicProcessPayment = async (
  currentBalance: number,
  amount: number
): Promise<PaymentResult> => {
  await fakeAtomicDelay();
  if (currentBalance >= amount) {
    return { ok: true };
  }
  return { ok: false, reason: "insufficient_funds" };
};