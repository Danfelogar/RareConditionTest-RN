import { useState, useCallback } from "react";
import type { StressResult } from "../types/vaquita";
import { fakeNetworkDelay, fakeAtomicDelay } from "../services/paymentService";

interface UseStressTestOptions {
  mode: "bad" | "good";
}

interface UseStressTestReturn {
  isRunning: boolean;
  result: StressResult | null;
  run: (attempts: number, amountPerPayment: number) => Promise<void>;
}

const STRESS_INITIAL_BALANCE = 1_000;

/**
 * Isolated stress test — runs entirely in local variables so it
 * doesn't pollute the main store state.
 */
export const useStressTest = ({ mode }: UseStressTestOptions): UseStressTestReturn => {
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<StressResult | null>(null);

  const run = useCallback(
    async (attempts: number, amountPerPayment: number): Promise<void> => {
      setIsRunning(true);
      setResult(null);

      let localBalance = STRESS_INITIAL_BALANCE;
      let succeeded = 0;

      if (mode === "bad") {
        // ─── BAD: all operations fire concurrently with no coordination ───────
        await Promise.all(
          Array.from({ length: attempts }, async () => {
            await fakeNetworkDelay();
            const snapshot = localBalance; // each reads the same snapshot
            await fakeNetworkDelay();
            if (snapshot >= amountPerPayment) {
              localBalance = snapshot - amountPerPayment; // last write wins
              succeeded++;
            }
          })
        );
      } else {
        // ─── GOOD: a simple in-memory mutex serializes all operations ─────────
        type Op = () => Promise<void>;
        const queue: Op[] = [];
        let locked = false;

        const drain = async (): Promise<void> => {
          locked = true;
          while (queue.length > 0) {
            const op = queue.shift();
            if (op) await op();
          }
          locked = false;
        };

        const enqueue = (op: Op): Promise<void> =>
          new Promise<void>((resolve) => {
            queue.push(async () => {
              await op();
              resolve();
            });
            if (!locked) drain();
          });

        await Promise.all(
          Array.from({ length: attempts }, () =>
            enqueue(async () => {
              await fakeAtomicDelay();
              if (localBalance >= amountPerPayment) {
                localBalance -= amountPerPayment;
                succeeded++;
              }
            })
          )
        );
      }

      const expectedBalance =
        STRESS_INITIAL_BALANCE -
        Math.min(
          attempts,
          Math.floor(STRESS_INITIAL_BALANCE / amountPerPayment)
        ) *
          amountPerPayment;

      const ghostCharges =
        localBalance < 0
          ? Math.ceil(Math.abs(localBalance) / amountPerPayment)
          : 0;

      setResult({
        attempts,
        succeeded,
        ghostCharges,
        finalBalance: localBalance,
        expectedBalance,
      });

      setIsRunning(false);
    },
    [mode]
  );

  return { isRunning, result, run };
};