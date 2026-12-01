export type RoomPrediction = { roomId: string; confidence: number };

export class RoomSmoother {
  private readonly history = new Map<string, RoomPrediction[]>();
  update(userId: string, prediction: RoomPrediction): RoomPrediction | null {
    const recent = [...(this.history.get(userId) ?? []), prediction].slice(-3);
    this.history.set(userId, recent);
    const counts = new Map<string, number>();
    for (const item of recent) {
      if (item.confidence >= 0.8) counts.set(item.roomId, (counts.get(item.roomId) ?? 0) + 1);
    }
    const winner = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    return winner && winner[1] >= 2 ? { roomId: winner[0], confidence: prediction.confidence } : null;
  }
}
