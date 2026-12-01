import { describe, expect, it } from "vitest";
import { shouldSendLocation } from "../src/location-controller.js";

describe("native location consent gate", () => {
  it("drops locations unless consent and sharing are both active", () => {
    const snapshot = { scannedAt: Date.now(), moving: false };
    expect(shouldSendLocation({ consentAccepted: false, policyVersion: 1, sharingEnabled: true }, 1, snapshot)).toBe(false);
    expect(shouldSendLocation({ consentAccepted: true, policyVersion: 1, sharingEnabled: true }, 1, snapshot)).toBe(true);
  });
});
