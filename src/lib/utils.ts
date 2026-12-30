export const slugify = (text: string) =>
  text.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export const parseTags = (text: string) =>
  [...new Set(text.split(",").map((t) => t.trim()).filter(Boolean))].slice(0, 12);

export const readingTime = (markdown: string) =>
  Math.max(1, Math.round(markdown.trim().split(/\s+/).length / 200));

export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });
