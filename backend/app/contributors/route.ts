import * as config_site   from '@/configs/site';
import sponsor_logins     from '@/configs/sponsors.json';
import * as lib_api_cache from '@/lib/api_cache';

interface ContributorInfo {
  login:         string;
  avatar_url:    string;
  profile_url:   string;
  contributions: number;
  repos:         string[];
}

interface SponsorInfo {
  login:       string;
  avatar_url:  string;
  profile_url: string;
}

interface ContributorsData {
  developers: ContributorInfo[];
  sponsors:   SponsorInfo[];
}

interface GithubContributor {
  login:         string;
  avatar_url:    string;
  html_url:      string;
  contributions: number;
  type:          string;
}

async function fetch_all_pages<T>(url_base: string): Promise<T[]> {
  const results: T[] = [];
  let page = 1;

  while (true) {
    const res = await fetch(`${url_base}${url_base.includes('?') ? '&' : '?'}per_page=100&page=${page}`, {
      cache:   'no-store',
      headers: config_site.info.api.github_headers
    });
    if (!res.ok) throw new Error(`GitHub responded ${res.status} for ${url_base}`);

    const batch: T[] = await res.json();
    results.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return results;
}

async function fetch_sponsor(login: string): Promise<SponsorInfo | null> {
  const fallback: SponsorInfo = {
    login,
    avatar_url:  `https://github.com/${login}.png`,
    profile_url: `https://github.com/${login}`
  };

  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(login)}`, {
      cache:   'no-store',
      headers: config_site.info.api.github_headers
    });
    if (res.status === 404) {
      console.warn(`[Contributors] unknown sponsor: ${login}`);
      return null;
    }
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);

    const user: { login: string; avatar_url: string; html_url: string } = await res.json();
    return {
      login:       user.login,
      avatar_url:  user.avatar_url,
      profile_url: user.html_url
    };
  }
  catch (err) {
    console.error(`[Contributors] sponsor lookup failed for ${login}:`, err);
    return fallback;
  }
}

async function fetch_developers(): Promise<ContributorInfo[]> {
  const repos = Object.values(config_site.info.git);
  const per_repo = await Promise.all(
    repos.map(async ({ user, repo }) => {
      try {
        const contributors = await fetch_all_pages<GithubContributor>(`https://api.github.com/repos/${user}/${repo}/contributors`);
        return { 
          repo, 
          contributors 
        };
      }
      catch (err) {
        console.error(`[Contributors] failed for ${repo}:`, err);
        return { 
          repo, 
          contributors: [] as GithubContributor[] 
        };
      }
    })
  );

  const merged = new Map<string, ContributorInfo>();

  for (const { repo, contributors } of per_repo) {
    for (const c of contributors) {
      if (c.type === 'Bot') continue; // skip bots.

      const existing = merged.get(c.login);
      if (existing) {
        existing.contributions += c.contributions;
        existing.repos.push(repo);
      }
      else {
        merged.set(c.login, {
          login:         c.login,
          avatar_url:    c.avatar_url,
          profile_url:   c.html_url,
          contributions: c.contributions,
          repos:         [repo],
        });
      }
    }
  }

  return Array.from(merged.values()).sort((a, b) => b.contributions - a.contributions);
}

async function fetch_sponsors(): Promise<SponsorInfo[]> {
  const unique = new Map<string, string>();
  for (const entry of sponsor_logins as string[]) {
    const login = entry.trim();
    if (login) unique.set(login.toLowerCase(), login);
  }

  const sponsors = await Promise.all(Array.from(unique.values(), fetch_sponsor));
  return sponsors.filter((s): s is SponsorInfo => s !== null);
}

async function fetch_fresh(): Promise<ContributorsData> {
  const [developers, sponsors] = await Promise.all([fetch_developers(), fetch_sponsors()]);
  return { developers, sponsors };
}

const cached_GET = lib_api_cache.create_cached_route<ContributorsData>({
  label:          'Contributors',
  ttl_ms:         config_site.info.api.cache_ttl_ms * 12,
  fetch_fresh,
  fallback_error: 'Failed to load contributors data'
});

export async function GET() {
  return cached_GET();
}
