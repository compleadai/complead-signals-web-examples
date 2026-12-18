import { CompleadSignals, Region } from "@compleadai/signals-web";

export function startSignals(): void {
  CompleadSignals.init({
    publishableKey: import.meta.env.VITE_SIGNALS_KEY,
    // SANDBOX goes with pk_test_ keys; TR and EU go with pk_live_ keys.
    region: Region[(import.meta.env.VITE_SIGNALS_REGION ?? "SANDBOX") as keyof typeof Region],
  });
}

export function setConsent(granted: boolean): void {
  CompleadSignals.setConsent(granted);
}

export function endSession(): void {
  CompleadSignals.logout();
}
