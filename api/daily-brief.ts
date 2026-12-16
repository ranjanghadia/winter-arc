interface ApiResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (data: unknown) => void };
}

interface ParsedNewsItem {
  id: string;
  title: string;
  snippet: string;
  url: string;
  sourceLabel: string;
  category: 'IT & Tech' | 'Scholarship';
  publishedAt: string;
}

function cleanXmlText(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return match ? cleanXmlText(match[1]) : '';
}

function parseRssItems(
  xml: string,
  sourceLabel: string,
  category: 'IT & Tech' | 'Scholarship',
  limit = 6
): ParsedNewsItem[] {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
  const items: ParsedNewsItem[] = [];

  for (let i = 0; i < Math.min(blocks.length, limit); i++) {
    const block = blocks[i];
    const title = extractTag(block, 'title');
    const url = extractTag(block, 'link');
    const desc = extractTag(block, 'description');
    const pubDate = extractTag(block, 'pubDate') || new Date().toISOString();

    if (title) {
      items.push({
        id: `${category === 'Scholarship' ? 'sch' : 'tech'}_${i}_${Date.now().toString(36)}`,
        title: title.slice(0, 180),
        snippet: (desc || title).slice(0, 220),
        url,
        sourceLabel,
        category,
        publishedAt: pubDate,
      });
    }
  }
  return items;
}

async function safeFetchText(url: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return '';
    return await res.text();
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(_req: unknown, res: ApiResponse) {
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');

  const [techRssXml, aiRssXml, scholarshipRssXml, devtoRaw] = await Promise.all([
    safeFetchText(
      'https://news.google.com/rss/search?q=IT+industry+software+technology+India&hl=en-IN&gl=IN&ceid=IN:en'
    ),
    safeFetchText(
      'https://news.google.com/rss/search?q=artificial+intelligence+developer+tools+breakthrough&hl=en-US&gl=US&ceid=US:en'
    ),
    safeFetchText(
      'https://news.google.com/rss/search?q=India+engineering+computer+science+scholarship+fellowship&hl=en-IN&gl=IN&ceid=IN:en'
    ),
    safeFetchText('https://dev.to/api/articles?per_page=6&top=1'),
  ]);

  const techItems: ParsedNewsItem[] = [
    ...parseRssItems(techRssXml, 'Google News IT (India)', 'IT & Tech', 5),
    ...parseRssItems(aiRssXml, 'Global AI & Tech', 'IT & Tech', 5),
  ];

  if (devtoRaw) {
    try {
      const arts = JSON.parse(devtoRaw) as Array<{
        id: number;
        title?: string;
        description?: string;
        url?: string;
        published_at?: string;
      }>;
      for (const a of arts.slice(0, 4)) {
        if (!a.title || !a.url) continue;
        techItems.push({
          id: `devto_${a.id}`,
          title: a.title.slice(0, 180),
          snippet: (a.description || a.title).slice(0, 220),
          url: a.url,
          sourceLabel: 'Dev.to Tech',
          category: 'IT & Tech',
          publishedAt: a.published_at || new Date().toISOString(),
        });
      }
    } catch {
      // Ignore JSON error
    }
  }

  const scholarshipNews = parseRssItems(
    scholarshipRssXml,
    'Scholarship Radar (India & Global)',
    'Scholarship',
    6
  );

  res.status(200).json({
    updatedAt: new Date().toISOString(),
    techNews: techItems,
    scholarshipNews,
  });
}
