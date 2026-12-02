import { XMLParser } from "fast-xml-parser";
import * as cheerio from "cheerio";
import type { ArticleSource } from "./types";

const UA = "Mozilla/5.0 (compatible; quiz-anti-arnaques-prototype/0.1)";
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", cdataPropName: false });

function texte(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (typeof v === "object" && "#text" in (v as Record<string, unknown>)) return String((v as Record<string, unknown>)["#text"]);
  return "";
}

function nettoyer(html: string): string {
  return cheerio.load(`<div>${html}</div>`)("div").text().replace(/\s+/g, " ").trim();
}

/** Lit un flux Atom ou RSS 2.0 et renvoie ses articles, du plus récent au plus ancien. */
export async function lireFlux(url: string): Promise<ArticleSource[]> {
  const res = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store" });
  if (!res.ok) throw new Error(`Flux ${url} : HTTP ${res.status}`);
  const xml = parser.parse(await res.text());

  const atom = xml.feed?.entry;
  const rss = xml.rss?.channel?.item;
  const items: Record<string, unknown>[] = [atom ?? rss ?? []].flat();

  const articles = items.map((it): ArticleSource => {
    const link = it.link as { "@_href"?: string } | string | undefined;
    const href = typeof link === "string" ? link : link?.["@_href"] ?? texte(it.id);
    return {
      url: href.trim(),
      titre: nettoyer(texte(it.title)),
      date: texte(it.published) || texte(it.pubDate) || texte(it.updated) || null,
      resume: nettoyer(texte(it.summary) || texte(it.description)),
    };
  });
  return articles.filter((a) => a.url.startsWith("http"));
}

/**
 * Récupère le texte principal d'un article. Les résumés des flux font ~250 caractères :
 * trop peu pour une fiche fiable, on lit donc la page.
 */
export async function lireArticle(url: string): Promise<string> {
  const res = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store" });
  if (!res.ok) throw new Error(`Article ${url} : HTTP ${res.status}`);
  const $ = cheerio.load(await res.text());
  $("script, style, nav, header, footer, form, button, .generic-content__menu, .generic-content__share, .generic-content__survey").remove();
  const zone = $(".LAME_article_content").first().length ? $(".LAME_article_content").first() : $("article, main").first();
  const blocs: string[] = [];
  zone.find("h1, h2, h3, h4, p, li").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t) blocs.push($(el).is("h1,h2,h3,h4") ? `\n## ${t}` : t);
  });
  const texteArticle = blocs.join("\n").trim();
  return texteArticle || zone.text().replace(/\s+/g, " ").trim();
}
