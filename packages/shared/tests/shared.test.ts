import { describe, expect, it } from "vitest";
import { locationVisibilitySchema, roleSchema } from "../src/index.js";

describe("shared schemas", () => {
  it("validates roles and location visibility", () => {
    expect(roleSchema.parse("teacher")).toBe("teacher");
    expect(locationVisibilitySchema.parse("all_authenticated")).toBe("all_authenticated");
  });
});
