import { describe, expect, it } from "vitest";
import { constantTimeTokenEquals, createRefreshToken, hashRefreshToken, hashPassword, verifyPassword } from "../src/auth.js";

describe("password and refresh token primitives", () => {
  it("hashes with argon2id and verifies correctly", async () => {
    const hash = await hashPassword("A-long-test-password-123");
    expect(hash).toMatch(/^\$argon2id\$/);
    expect(await verifyPassword(hash, "A-long-test-password-123")).toBe(true);
    expect(await verifyPassword(hash, "wrong-password")).toBe(false);
  });

  it("stores only refresh-token digests and rotates unique values", () => {
    const first = createRefreshToken();
    const second = createRefreshToken();
    expect(first).not.toBe(second);
    expect(hashRefreshToken(first)).not.toBe(first);
    expect(constantTimeTokenEquals(hashRefreshToken(first), hashRefreshToken(first))).toBe(true);
  });
});
