import { describe, it, expect } from "vitest";
import { awards } from "../src/data/awards";
import {
  drawAward,
  selectPool,
  validateAwards,
  omittedIds,
  normalizeName,
  fileName,
} from "../src/lib/awards";
import { readPreferences, writePreferences } from "../src/lib/storage";
describe("approved content", () => {
  it("contains the 106 records remaining after explicit exclusions", () => {
    expect(awards).toHaveLength(106);
    expect(validateAwards(awards)).toEqual([]);
    expect(awards.some((a) => omittedIds.has(a.id))).toBe(false);
  });
  it("filters combined categories without duplicate records", () => {
    const pool = selectPool(awards, ["finance", "bills", "business"]);
    expect(
      pool.every((a) => ["finance", "prices", "business"].includes(a.category)),
    ).toBe(true);
    expect(new Set(pool.map((a) => a.id)).size).toBe(pool.length);
  });
  it("uses all awards on skip or random", () => {
    expect(selectPool(awards, [])).toHaveLength(106);
    expect(selectPool(awards, ["random", "work"])).toHaveLength(106);
  });
  it("never repeats before exhaustion", () => {
    const pool = selectPool(awards, ["work"]);
    const seen = new Set<number>();
    for (let i = 0; i < pool.length; i++) {
      const next = drawAward(pool, seen)!;
      expect(seen.has(next.id)).toBe(false);
      seen.add(next.id);
    }
    expect(drawAward(pool, seen)).toBeNull();
  });
  it("preserves history when filters change", () => {
    const next = drawAward(selectPool(awards, ["work"]), new Set())!;
    expect(drawAward([next], new Set([next.id]))).toBeNull();
  });
  it("supports a new cycle without immediate repetition", () => {
    const last = awards[0];
    for (let i = 0; i < 100; i++)
      expect(drawAward(awards, new Set([last.id]))?.id).not.toBe(last.id);
  });
  it("preserves exact punctuation in representative source entries", () => {
    expect(awards.find((a) => a.id === 2)?.text).toBe(
      "За выдающиеся достижения, ошибочно принятые за «ничего особенного».",
    );
    expect(awards.find((a) => a.id === 64)?.text).toBe(
      "За то, что в 2026 году бизнес всё ещё работает. Уже само по себе достижение.",
    );
  });
  it("normalizes whitespace and supports Sakha letters", () => {
    expect(normalizeName("  ҔҤӨҺҮ   ҕҥөһү  ")).toBe("ҔҤӨҺҮ ҕҥөһү");
    expect(normalizeName("а".repeat(70))).toHaveLength(60);
  });
  it("uses safe file names", () => {
    expect(fileName(" Анна / Иванова ", "jpeg")).toBe(
      "gramota-анна-иванова.jpg",
    );
    expect(fileName("!?", "png")).toBe("gramota.png");
  });
  it("continues when local storage is unavailable", () => {
    expect(readPreferences().name).toBe("");
    expect(writePreferences(readPreferences())).toBe(false);
  });
});
