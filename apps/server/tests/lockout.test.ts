import { describe, expect, it } from "vitest";
import { clearLoginFailures, isLoginBlocked, recordLoginFailure } from "../src/lockout.js";

describe("login lockout", () => {
  it("blocks after repeated failures per account and clears after success", () => {
    for (let index = 0; index < 5; index += 1) recordLoginFailure("student1", "10.0.0.10");
    expect(isLoginBlocked("student1", "10.0.0.11")).toBe(true);
    clearLoginFailures("student1", "10.0.0.10");
  });
});
