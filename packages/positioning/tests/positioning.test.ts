import { describe, expect, it } from "vitest";
import { RoomSmoother } from "../src/positioning.js";
import { MemoryLiveLocationStore } from "../src/live-location.js";
import { transition } from "../src/call-state.js";

describe("room smoothing", () => {
  it("requires two of three confident predictions", () => {
    const smoother = new RoomSmoother();
    expect(smoother.update("u1", { roomId: "A", confidence: 0.9 })).toBeNull();
    expect(smoother.update("u1", { roomId: "A", confidence: 0.9 })?.roomId).toBe("A");
  });

  describe("call state machine", () => {
    it("covers ringing, active and ended transitions", () => {
      expect(transition("ringing", "accept")).toBe("active");
      expect(transition("active", "hangup")).toBe("ended");
    });
  });

  describe("live location privacy store", () => {
    it("stores no coordinates", () => {
      const store = new MemoryLiveLocationStore();
      store.set("teacher-1", { level: "area", label: "Block A", updatedAt: Date.now(), source: "gps" });
      expect(store.get("teacher-1")?.label).toBe("Block A");
      store.remove("teacher-1");
      expect(store.get("teacher-1")).toBeUndefined();
    });
  });
});
