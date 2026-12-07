// Parses the markdown guides in src/content/blog/ once, at module load, so
// the exact same parsed HTML is used by the client bundle, the dev server,
// and the build-time prerender script (scripts/prerender.tsx) — all via
// Vite's `?raw` loader instead of a filesystem read at runtime. Each file
// is a static import rather than a glob: with only a handful of guides,
// that keeps the registry simple and fully type-checked.

import { marked } from "marked";
import usedMotorcycleInspectionChecklist from "../content/blog/used-motorcycle-inspection-checklist.md?raw";
import howToPriceYourMotorcycle from "../content/blog/how-to-price-your-motorcycle.md?raw";
import firstMotorcycleBuyingGuide from "../content/blog/first-motorcycle-buying-guide.md?raw";

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  html: string;
}

function parseFrontMatter(raw: string): { attrs: Record<string, string>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { attrs: {}, body: raw };
  const [, frontMatter, body] = match;
  const attrs: Record<string, string> = {};
  for (const line of frontMatter.split(/\r?\n/)) {
    const lineMatch = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!lineMatch) continue;
    const [, key, rawValue] = lineMatch;
    attrs[key] = rawValue.trim().replace(/^["'](.*)["']$/, "$1");
  }
  return { attrs, body };
}

function toBlogPost(raw: string): BlogPost {
  const { attrs, body } = parseFrontMatter(raw);
  if (!attrs.title || !attrs.slug || !attrs.description || !attrs.date) {
    throw new Error(`Blog post is missing required front matter (title/slug/description/date): "${attrs.slug ?? attrs.title ?? "unknown"}"`);
  }
  return {
    slug: attrs.slug,
    title: attrs.title,
    description: attrs.description,
    date: attrs.date,
    html: marked.parse(body.trim(), { async: false }) as string,
  };
}

export const BLOG_POSTS: BlogPost[] = [usedMotorcycleInspectionChecklist, howToPriceYourMotorcycle, firstMotorcycleBuyingGuide]
  .map(toBlogPost)
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function formatBlogDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}
