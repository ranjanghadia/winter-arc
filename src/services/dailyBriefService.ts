import { buildHinglishNewsTakeaway } from '../data/dailyBriefData';

export interface LiveBriefNewsItem {
  id: string;
  title: string;
  snippet: string;
  hinglishSummary: string;
  url: string;
  sourceLabel: string;
  category: 'IT & Tech' | 'Scholarship' | 'Career & Earn';
  publishedAt: string;
}

export interface DailyBriefFeedResponse {
  updatedAt: string;
  sourceMode: 'vercel-api' | 'browser-direct' | 'cached';
  techNews: LiveBriefNewsItem[];
  scholarshipNews: LiveBriefNewsItem[];
}

const CACHE_KEY = 'winter_arc_daily_brief_cache_v2';
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

async function fetchWithTimeout(url: string, ms = 7000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

export async function fetchLiveDailyBrief(forceRefresh = false): Promise<DailyBriefFeedResponse> {
  if (!forceRefresh && typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { savedAt: number; data: DailyBriefFeedResponse };
        if (Date.now() - parsed.savedAt < CACHE_TTL_MS && parsed.data.techNews.length > 0) {
          return { ...parsed.data, sourceMode: 'cached' };
        }
      }
    } catch {
      // Ignore cache read error
    }
  }

  // 1. Try Vercel Serverless API first (pulls Google News RSS for IT + Scholarships + HN + Dev.to)
  try {
    const res = await fetchWithTimeout('/api/daily-brief', 6000);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const apiData = (await res.json()) as {
        updatedAt: string;
        techNews: (Omit<LiveBriefNewsItem, 'hinglishSummary'> & { hinglishSummary?: string })[];
        scholarshipNews: (Omit<LiveBriefNewsItem, 'hinglishSummary'> & { hinglishSummary?: string })[];
      };

      const formatted: DailyBriefFeedResponse = {
        updatedAt: apiData.updatedAt || new Date().toISOString(),
        sourceMode: 'vercel-api',
        techNews: (apiData.techNews || []).map((item) => ({
          ...item,
          hinglishSummary:
            item.hinglishSummary ||
            buildHinglishNewsTakeaway(item.title, 'IT & Tech', item.sourceLabel, item.snippet),
        })),
        scholarshipNews: (apiData.scholarshipNews || []).map((item) => ({
          ...item,
          hinglishSummary:
            item.hinglishSummary ||
            buildHinglishNewsTakeaway(item.title, 'Scholarship', item.sourceLabel, item.snippet),
        })),
      };

      if (formatted.techNews.length > 0) {
        saveCache(formatted);
        return formatted;
      }
    }
  } catch {
    // Fall back to direct browser CORS APIs (works on localhost vite dev & offline-capable)
  }

  // 2. Direct CORS Browser Collectors: Hacker News Algolia + Dev.to + GitHub Trending AI/Tech
  const techNews: LiveBriefNewsItem[] = [];

  const [hnResult, devtoResult, ghResult] = await Promise.allSettled([
    fetchWithTimeout(
      'https://hn.algolia.com/api/v1/search_by_date?tags=story&query=AI%20OR%20software%20OR%20cloud%20OR%20developer&hitsPerPage=8'
    ).then((r) => r.json()),
    fetchWithTimeout('https://dev.to/api/articles?per_page=8&top=1').then((r) => r.json()),
    fetchWithTimeout(
      'https://api.github.com/search/repositories?q=topic:ai+stars:>500&sort=updated&order=desc&per_page=5'
    ).then((r) => r.json()),
  ]);

  if (hnResult.status === 'fulfilled' && Array.isArray(hnResult.value?.hits)) {
    for (const hit of hnResult.value.hits.slice(0, 6)) {
      if (!hit?.title) continue;
      const title = String(hit.title);
      techNews.push({
        id: `hn_${hit.objectID}`,
        title,
        snippet: `Points: ${hit.points || 0} | Comments: ${hit.num_comments || 0} — Trending tech discussion on Hacker News.`,
        hinglishSummary: buildHinglishNewsTakeaway(
          title,
          'IT & Tech',
          'Hacker News',
          `Points: ${hit.points || 0} | Comments: ${hit.num_comments || 0}`
        ),
        url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
        sourceLabel: 'Hacker News',
        category: 'IT & Tech',
        publishedAt: hit.created_at || new Date().toISOString(),
      });
    }
  }

  if (devtoResult.status === 'fulfilled' && Array.isArray(devtoResult.value)) {
    for (const art of devtoResult.value.slice(0, 6)) {
      if (!art?.title) continue;
      const title = String(art.title);
      techNews.push({
        id: `devto_${art.id}`,
        title,
        snippet: String(art.description || art.title).slice(0, 200),
        hinglishSummary: buildHinglishNewsTakeaway(
          title,
          'IT & Tech',
          'Dev.to',
          String(art.description || '')
        ),
        url: art.url,
        sourceLabel: 'Dev.to Tech',
        category: 'IT & Tech',
        publishedAt: art.published_at || new Date().toISOString(),
      });
    }
  }

  if (ghResult.status === 'fulfilled' && Array.isArray(ghResult.value?.items)) {
    for (const repo of ghResult.value.items.slice(0, 4)) {
      if (!repo?.full_name) continue;
      const title = `Trending GitHub Repo: ${repo.full_name} (${repo.stargazers_count} stars)`;
      techNews.push({
        id: `gh_${repo.id}`,
        title,
        snippet: String(repo.description || 'Popular open-source AI/Developer project on GitHub.').slice(0, 200),
        hinglishSummary: buildHinglishNewsTakeaway(
          title,
          'IT & Tech',
          'GitHub',
          String(repo.description || '')
        ),
        url: repo.html_url,
        sourceLabel: 'GitHub Trending',
        category: 'IT & Tech',
        publishedAt: repo.updated_at || new Date().toISOString(),
      });
    }
  }

  // Interleave sources cleanly
  const bySource = new Map<string, LiveBriefNewsItem[]>();
  for (const item of techNews) {
    const arr = bySource.get(item.sourceLabel) || [];
    arr.push(item);
    bySource.set(item.sourceLabel, arr);
  }
  const interleaved: LiveBriefNewsItem[] = [];
  const queues = Array.from(bySource.values());
  let ptr = 0;
  while (true) {
    let added = false;
    for (const q of queues) {
      if (ptr < q.length) {
        interleaved.push(q[ptr]);
        added = true;
      }
    }
    if (!added) break;
    ptr++;
  }

  const fallbackResult: DailyBriefFeedResponse = {
    updatedAt: new Date().toISOString(),
    sourceMode: 'browser-direct',
    techNews: interleaved,
    scholarshipNews: [],
  };

  if (interleaved.length > 0) {
    saveCache(fallbackResult);
  }

  return fallbackResult;
}

function saveCache(data: DailyBriefFeedResponse): void {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), data })
    );
  } catch {
    // Ignore storage quota errors
  }
}
