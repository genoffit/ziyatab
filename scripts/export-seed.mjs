/**
 * src/books.js faylındakı ilkin kitabları server üçün JSON-a çevirir.
 * Admin paneldəki «İlkin kitabları əlavə et» düyməsi bu faylı oxuyur.
 *
 * İstifadə: npm run seed:export
 */

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { BOOKS } from "../src/books.js";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "server", "seed-books.json");

const seed = BOOKS.map((b, i) => ({
  slug: b.id,
  title: b.title,
  author: b.author,
  cover: b.cover,
  color: b.color,
  bg: b.bg,
  age: b.age,
  tag: b.tag,
  summary: b.summary,
  // Səhifələr "---" ilə, abzaslar boş sətirlə ayrılır — admin panelin formatı.
  body: b.pages.map((page) => page.join("\n\n")).join("\n\n---\n\n"),
  sort_order: i + 1,
}));

writeFileSync(out, JSON.stringify(seed, null, 2) + "\n", "utf8");
console.log(`${seed.length} kitab yazıldı → ${out}`);
