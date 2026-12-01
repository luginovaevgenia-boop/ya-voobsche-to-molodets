import type { Category } from "../data/categories";
export type AwardCategory =
  | "general"
  | "finance"
  | "prices"
  | "business"
  | "work"
  | "family"
  | "relationships"
  | "renovation"
  | "health"
  | "soulful";
export interface Award {
  id: number;
  text: string;
  category: AwardCategory;
}
export const omittedIds = new Set([11, 12, 29, 36, 37, 62, 70, 76, 84, 88]);
export const EXPECTED_COUNT = 106;
export function validateAwards(items: readonly Award[]): string[] {
  const errors: string[] = [];
  if (items.length !== EXPECTED_COUNT)
    errors.push(
      `Ожидается ${EXPECTED_COUNT} формулировок; получено ${items.length}.`,
    );
  if (new Set(items.map((a) => a.id)).size !== items.length)
    errors.push("Повторяющиеся ID.");
  if (new Set(items.map((a) => a.text)).size !== items.length)
    errors.push("Повторяющиеся тексты.");
  for (const a of items) {
    if (!Number.isInteger(a.id) || a.id < 1 || omittedIds.has(a.id))
      errors.push(`Недопустимый ID: ${a.id}.`);
    if (!a.text.trim() || !a.category) errors.push(`Неполная запись: ${a.id}.`);
  }
  return errors;
}
const categoryMap: Record<Category, readonly AwardCategory[]> = {
  work: ["work"],
  business: ["business"],
  finance: ["finance", "prices"],
  bills: ["finance"],
  parenting: ["family"],
  relationships: ["relationships"],
  home: ["renovation"],
  health: ["health"],
  beginnings: ["general"],
  heart: ["soulful"],
  random: [],
  general: ["general"],
};
export function selectPool(
  items: readonly Award[],
  selected: readonly Category[],
): Award[] {
  if (!selected.length || selected.includes("random")) return [...items];
  const match = new Set(selected.flatMap((c) => categoryMap[c]));
  return items.filter((a) => match.has(a.category));
}
export function drawAward(
  pool: readonly Award[],
  seen: ReadonlySet<number>,
  random = Math.random,
): Award | null {
  const remaining = pool.filter((a) => !seen.has(a.id));
  return remaining.length
    ? remaining[
        Math.min(
          remaining.length - 1,
          Math.floor(Math.max(0, random()) * remaining.length),
        )
      ]
    : null;
}
export function normalizeName(value: string): string {
  return value.replace(/\s+/gu, " ").trim().slice(0, 60);
}
export function fileName(name: string, format: "png" | "jpeg"): string {
  const slug = normalizeName(name)
    .toLocaleLowerCase("ru")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
  return `gramota${slug ? "-" + slug : ""}.${format === "jpeg" ? "jpg" : "png"}`;
}
