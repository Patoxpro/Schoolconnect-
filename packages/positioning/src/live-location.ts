export type LiveLocation = {
  level: "room" | "area" | "campus";
  label: string;
  roomId?: string;
  updatedAt: number;
  source: "qr" | "ml" | "gps";
};

export interface LiveLocationStore {
  set(userId: string, state: LiveLocation): void;
  get(userId: string): LiveLocation | undefined;
  remove(userId: string): void;
  listAll(): Array<{ userId: string; state: LiveLocation }>;
}

export class MemoryLiveLocationStore implements LiveLocationStore {
  private readonly states = new Map<string, LiveLocation>();

  set(userId: string, state: LiveLocation): void {
    this.states.set(userId, state);
  }

  get(userId: string): LiveLocation | undefined {
    return this.states.get(userId);
  }

  remove(userId: string): void {
    this.states.delete(userId);
  }

  listAll(): Array<{ userId: string; state: LiveLocation }> {
    return [...this.states].map(([userId, state]) => ({ userId, state }));
  }
}
