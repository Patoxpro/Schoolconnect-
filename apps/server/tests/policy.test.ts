import { describe, expect, it } from "vitest";
import { messagingPolicy } from "../src/policy.js";

describe("messaging policy", () => {
  it("allows admins and staff broadly", () => {
    expect(messagingPolicy({ senderRole: "admin", recipientRole: "student" })).toEqual({ allowed: true });
    expect(messagingPolicy({ senderRole: "staff", recipientRole: "parent" })).toEqual({ allowed: true });
  });
  it("restricts students to teachers and classmates", () => {
    expect(messagingPolicy({ senderRole: "student", recipientRole: "teacher" })).toEqual({ allowed: true });
    expect(messagingPolicy({ senderRole: "student", recipientRole: "student", sameClass: true })).toEqual({ allowed: true });
    expect(messagingPolicy({ senderRole: "student", recipientRole: "student", sameClass: false })).toEqual({ allowed: false });
  });
  it("limits parents to linked teachers and staff", () => {
    expect(messagingPolicy({ senderRole: "parent", recipientRole: "teacher", linked: true })).toEqual({ allowed: true });
    expect(messagingPolicy({ senderRole: "parent", recipientRole: "teacher", linked: false })).toEqual({ allowed: false });
  });
});
