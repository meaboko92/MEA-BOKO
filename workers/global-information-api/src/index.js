const FEEDS = [
  { id: "un-news", name: "UN News", topic: "world", url: "https://news.un.org/feed/subscribe/en/news/all/rss.xml" },
  { id: "wto-news", name: "World Trade Organization", topic: "trade", url: "https://www.wto.org/library/rss/latest_news_e.xml" },
  { id: "fao-news", name: "Food and Agriculture Organization", topic: "resources", url: "https://www.fao.org/feeds/fao-newsroom-rss" },
  { id: "who-afro", name: "WHO Regional Office for Africa", topic: "science", url: "https://www.afro.who.int/rss/featured-news.xml" }
];
const TOPICS = new Set(["all", "world", "trade", "politics", "religion", "economy", "science", "resources", "law", "education"]);
const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" };

function response(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=180", ...extra } });
}
function decodeEntities(value) {
  return value.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"').replace(/&apos;/gi, "'");
}
function cleanText(value = "") {
  return decodeEntities(value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()).slice(0, 900);
}
function tagValue(block, tag) {
  const match = block.match(new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/" + tag + ">", "i"));
  return match ? match[1].trim() : "";
}
function safeArticleUrl(raw) {
  try { const u = new URL(cleanText(raw)); return u.protocol === "https:" ? u.toString() : null; } catch { return null; }
}
function parseFeed(xml, feed) {
  const rss = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(m => m[1]);
  const entries = rss.length ? rss : [...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)].map(m => m[1]);
  return entries.slice(0, 15).map(block => {
    const title = cleanText(tagValue(block, "title"));
    const linkTag = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i);
    const link = safeArticleUrl(tagValue(block, "link") || (linkTag ? linkTag[1] : ""));
    const date = cleanText(tagValue(block, "pubDate") || tagValue(block, "published") || tagValue(block, "updated") || tagValue(block, "dc:date"));
    const excerpt = cleanText(tagValue(block, "description") || tagValue(block, "summary") || tagValue(block, "content:encoded") || tagValue(block, "content"));
    if (!title || !link) return null;
    const parsedDate = date ? new Date(date) : null;
    return { id: feed.id + ":" + link, title, url: link, excerpt, source: feed.name, sourceFeed: feed.url, topic: feed.topic,
      publishedAt: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : null, verification: "publisher-feed" };
  }).filter(Boolean);
}
async function getFeed(feed) {
  try {
    const upstream = await fetch(feed.url, { headers: { "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml" }, signal: AbortSignal.timeout(10000), cf: { cacheTtl: 180, cacheEverything: true } });
    if (!upstream.ok) throw new Error("upstream status " + upstream.status);
    const xml = await upstream.text();
    if (!xml || xml.length > 2000000) throw new Error("invalid feed size");
    return { feed, items: parseFeed(xml, feed), ok: true };
  } catch { return { feed, items: [], ok: false }; }
}
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
    if (request.method !== "GET") return response({ error: "Method not allowed" }, 405, { Allow: "GET, OPTIONS" });
    if (url.pathname === "/health") return response({ service: "MEA BOKO Global Information API", status: "ok", version: "1.0.0" });
    if (url.pathname !== "/feeds") return response({ error: "Not found" }, 404);
    const topic = (url.searchParams.get("topic") || "all").toLowerCase();
    if (!TOPICS.has(topic)) return response({ error: "Unsupported topic", allowedTopics: [...TOPICS] }, 400);
    const selected = FEEDS.filter(feed => topic === "all" || feed.topic === topic);
    const results = await Promise.all(selected.map(getFeed));
    const items = results.flatMap(r => r.items).sort((a, b) => (Date.parse(b.publishedAt || "") || 0) - (Date.parse(a.publishedAt || "") || 0)).slice(0, 50);
    return response({
      service: "MEA BOKO Global Information API", fetchedAt: new Date().toISOString(), topic,
      feedCount: selected.length, successfulFeeds: results.filter(r => r.ok).length,
      failedFeeds: results.filter(r => !r.ok).map(r => r.feed.name), itemCount: items.length, items,
      editorialNotice: "Items are supplied by their named publishers. Inclusion is not independent fact-checking or endorsement. Open the original source and verify important claims."
    }, 200, { "Cache-Control": "public, max-age=180, s-maxage=180" });
  }
};
