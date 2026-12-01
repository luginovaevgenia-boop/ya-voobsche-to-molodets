import { categories, type Category } from "../data/categories";
export interface Preferences {
  name: string;
  recipient: "self" | "other";
  selected: Category[];
  template: number;
  seen: number[];
}
export const defaults: Preferences = {
  name: "",
  recipient: "self",
  selected: [],
  template: 0,
  seen: [],
};
const key = "molodets:v1";
export function readPreferences(): Preferences {
  try {
    const p = JSON.parse(localStorage.getItem(key) || "null");
    if (!p || typeof p !== "object") return { ...defaults };
    const valid = new Set<string>([...categories.map(([id]) => id), "general"]);
    return {
      name: typeof p.name === "string" ? p.name.slice(0, 60) : "",
      recipient: p.recipient === "other" ? "other" : "self",
      selected: Array.isArray(p.selected)
        ? p.selected.filter(
            (c: unknown): c is Category =>
              typeof c === "string" && valid.has(c),
          )
        : [],
      template:
        Number.isInteger(p.template) && p.template >= 0 && p.template < 5
          ? p.template
          : 0,
      seen: Array.isArray(p.seen)
        ? p.seen.filter(
            (id: unknown) =>
              typeof id === "number" && Number.isInteger(id) && id > 0,
          )
        : [],
    };
  } catch {
    return { ...defaults };
  }
}
export function writePreferences(p: Preferences): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}
