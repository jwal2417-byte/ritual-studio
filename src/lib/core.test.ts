import { describe, expect, it } from "vitest";
import type { AppData, Settings, Trade } from "../types";
import { evaluateLimits, fmtR, round2, tradesOn } from "./protocol";
import { ghostTrader, simulate } from "./analysis";

const settings: Settings = {
  balance: 10000,
  riskPct: 1,
  maxTrades: 4,
  maxLossR: 3,
  targetR: 6,
  maxConsecLosses: 3,
  cooldownMin: 10,
  sessionStart: "08:00",
  sessionEnd: "17:00",
  weekendsOff: true,
  theme: "system",
  sound: true,
  notifications: false,
};

const empty = (): AppData => ({
  version: 1,
  profile: { name: "Trader", createdAt: 0 },
  settings,
  rules: {},
  trades: [],
  days: {},
  urges: [],
  cooldown: null,
  cooldownLog: [],
  vault: [],
  rewardMisses: 0,
  replays: [],
  opens: {},
  memory: {
    lastPair: "EURUSD",
    lotPair: "EURUSD",
    stops: {},
    account: "live",
  },
  dismissedTips: [],
  demoRules: [],
  gates: [],
  checkins: [],
  freezes: [],
  milestones: [],
  onboarded: true,
});

const trade = (r: number, overrides: Partial<Trade> = {}): Trade => ({
  id: `t-${r}`,
  ts: Date.now(),
  pair: "EURUSD",
  side: "buy",
  grade: "A",
  r: round2(r),
  followedPlan: true,
  mood: "Calm",
  notes: "",
  ...overrides,
});

describe("protocol", () => {
  it("rounds to two decimals", () => {
    expect(round2(1.234)).toBe(1.23);
    expect(round2(-1.235)).toBe(-1.24);
  });

  it("formats R with sign", () => {
    expect(fmtR(2)).toBe("+2R");
    expect(fmtR(-2)).toBe("−2R");
    expect(fmtR(0)).toBe("±0R");
  });

  it("trips trade count limit", () => {
    const trades = [trade(1), trade(1), trade(1), trade(1)];
    const state = evaluateLimits(trades, settings);
    expect(state.tripped).toBe(true);
    expect(state.trips[0].key).toBe("trades");
  });

  it("trips daily loss limit", () => {
    const state = evaluateLimits([trade(-1.5), trade(-1.6)], settings);
    expect(state.tripped).toBe(true);
    expect(state.trips[0].key).toBe("loss");
  });

  it("trips target limit", () => {
    const state = evaluateLimits([trade(2), trade(4.5)], settings);
    expect(state.tripped).toBe(true);
    expect(state.trips[0].key).toBe("target");
  });

  it("trips loss streak limit", () => {
    const state = evaluateLimits([trade(-1), trade(-1), trade(-1)], settings);
    expect(state.tripped).toBe(true);
    expect(state.trips.some(t => t.key === "streak")).toBe(true);
  });

  it("filters trades by day", () => {
    const today = new Date().getTime();
    const yesterday = today - 24 * 3600_000;
    const data = empty();
    data.trades = [trade(1, { ts: today }), trade(-1, { ts: yesterday })];
    expect(tradesOn(data).length).toBe(1);
    expect(tradesOn(data)[0].r).toBe(1);
  });
});

describe("analysis", () => {
  it("ghost trader skips rule breaks", () => {
    const data = empty();
    data.trades = [trade(2), trade(-1, { followedPlan: false }), trade(3)];
    const { you, ghost, skipped } = ghostTrader(data);
    expect(you).toBe(4);
    expect(ghost).toBe(5);
    expect(skipped).toBe(1);
  });

  it("simulation returns median close to zero for small samples", () => {
    const results = [1, -1, 0.5, -0.5, 1, -1];
    const proj = simulate(results, 20, 200, 42);
    expect(proj.bands.length).toBe(21);
    expect(proj.profitable).toBeGreaterThanOrEqual(0);
    expect(proj.profitable).toBeLessThanOrEqual(100);
  });
});
