import * as config_site    from '@/configs/site';
import      config_sponsor from '@/configs/sponsors.json';
import * as lib_api_cache  from '@/lib/api_cache';
import * as lib_git_user   from '@/lib/git_user';

interface GithubContributor extends lib_git_user.GithubUser {
  contributions: number;
  type:          string;
}

async function fetch_all_pages<T>(url_base: string): Promise<T[]> {
  const results: T[] = [];
  let page = 1;

  while (true) {
    const res = await lib_git_user.fetch_github(`${url_base}${url_base.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    if (!res.ok) throw new Error(`GitHub responded ${res.status} for ${url_base}`);

    const batch: T[] = await res.json();
    results.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return results;
}

async function fetch_developers(): Promise<lib_git_user.Developer[]> {
  const repos = Object.values(config_site.info.git);
  const per_repo = await Promise.all(
    repos.map(async ({ user, repo }) => {
      const contributors = await fetch_all_pages<GithubContributor>(`https://api.github.com/repos/${user}/${repo}/contributors`)
        .catch((err) => {
          console.error(`[Contributors] failed for ${repo}:`, err);
          return [] as GithubContributor[];
        });
      return { repo, contributors };
    })
  );

  const merged = new Map<string, lib_git_user.Developer>();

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
          ...lib_git_user.to_git_user(c),
          contributions: c.contributions,
          repos:         [repo]
        });
      }
    }
  }

  return Array.from(merged.values()).sort((a, b) => b.contributions - a.contributions);
}

async function fetch_sponsors(): Promise<lib_git_user.GitUser[]> {
  const unique = new Map<string, string>();
  for (const entry of config_sponsor as string[]) {
    const login = entry.trim();
    if (login) unique.set(login.toLowerCase(), login);
  }

  const sponsors = await Promise.all(Array.from(unique.values(), lib_git_user.fetch_git_user));
  return sponsors.filter((user): user is lib_git_user.GitUser => user !== null);
}

async function fetch_fresh(): Promise<lib_git_user.ContributorsData> {
  const [developers, sponsors] = await Promise.all([fetch_developers(), fetch_sponsors()]);
  return { developers, sponsors };
}

const cached_GET = lib_api_cache.create_cached_route<lib_git_user.ContributorsData>({
  label:          'Contributors',
  ttl_ms:         config_site.info.api.cache_ttl_ms * 12,
  fetch_fresh,
  fallback_error: 'Failed to load contributors data'
});

export async function GET() {
  return cached_GET();
}
