import { ChangelogItem } from '@/lib/types';

export async function scrapeGenericChangelog(name: string, url: string): Promise<ChangelogItem[]> {
  try {
    console.log(`[v0] Starting scrape for ${name} from ${url}`);

    // Strategy 0: Payload CMS JSON API — detect by fetching /api/<slug> path
    const payloadItems = await tryPayloadCmsApi(name, url);
    if (payloadItems.length > 0) return payloadItems;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ChangelogBot/1.0)',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error(`[v0] Generic fetch failed for ${name}:`, response.status);
      return [];
    }

    // Strategy 0b: RSS/Atom feed
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('xml') || url.match(/\.(xml|rss|atom)$/i)) {
      const xml = await response.text();
      return parseRssFeed(name, url, xml);
    }

    const html = await response.text();
    console.log(`[v0] ${name} - Fetched HTML, length: ${html.length}`);

    const items: ChangelogItem[] = [];

    // Strategy 1: H2/H3/H4 headers with following paragraphs
    const entryRegex = /<h[2-4][^>]*>([^<]+)<\/h[2-4]>[\s\S]*?<(?:p|div)[^>]*>([^<]*(?:<[^>]*>[^<]*)*[^<])<\/(?:p|div)>/gi;
    let match;

    while ((match = entryRegex.exec(html)) !== null && items.length < 20) {
      const title = match[1].trim();
      const description = match[2].replace(/<[^>]*>/g, '').trim() || `New ${name} update`;

      const dateContext = html.substring(Math.max(0, match.index - 300), match.index + 300);
      const dateMatch = dateContext.match(/(\d{1,2}\s+\w+\s+\d{4})|(\d{4}-\d{2}-\d{2})|(\w+\s+\d{1,2},\s+\d{4})/i);

      let date = new Date();
      if (dateMatch) {
        const parsed = new Date(dateMatch[0]);
        if (!isNaN(parsed.getTime())) date = parsed;
      }

      if (title && title.length > 3) {
        items.push({
          id: `${name.toLowerCase()}-${items.length}`,
          title,
          description: description.substring(0, 200),
          date,
          source: name.toLowerCase() as any,
          category: 'Update',
          isNew: isRecentDate(date),
          url,
        });
      }
    }

    // Strategy 2: article tags
    if (items.length === 0) {
      console.log(`[v0] ${name} - Strategy 1 found nothing, trying article tags`);
      const articleRegex = /<article[^>]*>[\s\S]*?<h[2-4][^>]*>([^<]+)<\/h[2-4]>[\s\S]*?<p[^>]*>([^<]+)<\/p>/gi;

      while ((match = articleRegex.exec(html)) !== null && items.length < 20) {
        const title = match[1].trim();
        const description = match[2].trim().substring(0, 200);

        if (title && title.length > 3) {
          items.push({
            id: `${name.toLowerCase()}-${items.length}`,
            title,
            description: description || `New ${name} update`,
            date: new Date(),
            source: name.toLowerCase() as any,
            category: 'Update',
            isNew: true,
            url,
          });
        }
      }
    }

    // Strategy 3: divs with changelog-like class names
    if (items.length === 0) {
      console.log(`[v0] ${name} - Strategy 2 found nothing, trying divs`);
      const divRegex = /<div[^>]*class="[^"]*(?:entry|item|post|changelog)[^"]*"[^>]*>[\s\S]*?<(?:h[2-4]|strong|b)[^>]*>([^<]+)<\/(?:h[2-4]|strong|b)>[\s\S]*?<(?:p|span|div)[^>]*>([^<]+)<\/(?:p|span|div)>/gi;

      while ((match = divRegex.exec(html)) !== null && items.length < 20) {
        const title = match[1].trim();
        const description = match[2].trim().substring(0, 200);

        if (title && title.length > 3) {
          items.push({
            id: `${name.toLowerCase()}-${items.length}`,
            title,
            description: description || `New ${name} update`,
            date: new Date(),
            source: name.toLowerCase() as any,
            category: 'Update',
            isNew: true,
            url,
          });
        }
      }
    }

    console.log(`[v0] ${name} scraped: ${items.length} items`);
    return items;
  } catch (error) {
    console.error(`[v0] Error scraping ${name}:`, error);
    return [];
  }
}

async function tryPayloadCmsApi(name: string, url: string): Promise<ChangelogItem[]> {
  try {
    // Derive base origin and try /api/<last-path-segment>
    const parsed = new URL(url);
    const slug = parsed.pathname.replace(/^\/+|\/+$/g, '').split('/').pop() || 'changelog';
    const apiUrl = `${parsed.origin}/api/${slug}`;

    if (apiUrl === url) return []; // avoid infinite loop if URL already is the API

    const res = await fetch(apiUrl, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return [];

    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('json')) return [];

    const data = await res.json();
    if (!data?.docs || !Array.isArray(data.docs)) return [];

    console.log(`[v0] ${name} - Payload CMS API found at ${apiUrl}, ${data.docs.length} docs`);

    return data.docs.map((doc: any, i: number) => {
      const date = doc.releaseDate || doc.publishedAt || doc.createdAt
        ? new Date(doc.releaseDate ?? doc.publishedAt ?? doc.createdAt)
        : new Date();

      const description = extractPayloadText(doc);
      const itemUrl = doc.slug ? `${parsed.origin}/changelog/${doc.slug}` : url;

      return {
        id: `${name.toLowerCase()}-${doc.id ?? i}`,
        title: doc.title ?? `${name} Update`,
        description: description.substring(0, 200),
        date,
        source: name.toLowerCase() as any,
        category: doc.version ? `v${doc.version}`.replace(/^vv/, 'v') : 'Update',
        isNew: isRecentDate(date),
        url: itemUrl,
      };
    });
  } catch {
    return [];
  }
}

function extractPayloadText(doc: any): string {
  // Try rich text fields in priority order
  for (const field of ['summaryContent', 'features', 'improvements', 'fixes', 'content', 'body']) {
    const val = doc[field];
    if (!val) continue;
    if (typeof val === 'string') return val;
    if (Array.isArray(val) && val[0]?.children?.[0]?.text) {
      return val.map((b: any) => b.children?.map((c: any) => c.text).join('') ?? '').join(' ');
    }
    if (val?.root?.children) {
      return val.root.children
        .flatMap((node: any) => node.children ?? [])
        .map((c: any) => c.text ?? '')
        .join(' ');
    }
  }
  return '';
}

function parseRssFeed(name: string, url: string, xml: string): ChangelogItem[] {
  const items: ChangelogItem[] = [];
  const itemRegex = /<item[^>]*>([\s\S]*?)<\/item>/gi;
  let match;

  while ((match = itemRegex.exec(xml)) !== null && items.length < 20) {
    const block = match[1];
    const title = (/<title[^>]*><!\[CDATA\[([^\]]+)\]\]><\/title>|<title[^>]*>([^<]+)<\/title>/i.exec(block) ?? [])[1] ?? (/<title[^>]*>([^<]+)<\/title>/i.exec(block) ?? [])[1] ?? '';
    const desc = (/<description[^>]*><!\[CDATA\[([^\]]+)\]\]><\/description>|<description[^>]*>([^<]+)<\/description>/i.exec(block) ?? [])[1] ?? '';
    const pubDate = (/<pubDate[^>]*>([^<]+)<\/pubDate>/i.exec(block) ?? [])[1] ?? '';
    const link = (/<link[^>]*>([^<]+)<\/link>/i.exec(block) ?? [])[1] ?? url;

    const date = pubDate ? new Date(pubDate) : new Date();
    const cleanTitle = title.trim().replace(/<[^>]*>/g, '');
    const cleanDesc = desc.trim().replace(/<[^>]*>/g, '').substring(0, 200);

    if (cleanTitle && cleanTitle.length > 3) {
      items.push({
        id: `${name.toLowerCase()}-${items.length}`,
        title: cleanTitle,
        description: cleanDesc || `New ${name} update`,
        date,
        source: name.toLowerCase() as any,
        category: 'Update',
        isNew: isRecentDate(date),
        url: link.trim(),
      });
    }
  }

  console.log(`[v0] ${name} - RSS parsed: ${items.length} items`);
  return items;
}

function isRecentDate(date: Date): boolean {
  const daysDiff = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  return daysDiff <= 7;
}
