import type { NativeLocationSnapshot } from "@schoolconnect/shared";

export type LocationConsentState = {
  consentAccepted: boolean;
  policyVersion: number;
  sharingEnabled: boolean;
};

export function shouldSendLocation(
  consent: LocationConsentState,
  currentPolicyVersion: number,
  snapshot: NativeLocationSnapshot
): snapshot is NativeLocationSnapshot & { scannedAt: number } {
  return (
    consent.consentAccepted &&
    consent.policyVersion === currentPolicyVersion &&
    consent.sharingEnabled &&
    snapshot.scannedAt > 0
  );
}
