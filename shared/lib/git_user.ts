import * as config_site from '@/configs/site';

/** Public identity of a GitHub account, as served by the API and rendered by the site. */
export interface GitUser {
  login:       string;
  avatar_url:  string;
  profile_url: string;
}

/** The user fields GitHub returns that we read. */
export interface GithubUser {
  login:      string;
  avatar_url: string;
  html_url:   string;
}

export interface Developer extends GitUser {
  contributions: number;
  repos:         string[];
}

/** Payload of GET /contributors. */
export interface ContributorsData {
  developers: Developer[];
  sponsors:   GitUser[];
}

/** Uncached GitHub API request with the shared headers. */
export function fetch_github(url: string): Promise<Response> {
  return fetch(url, {
    cache:   'no-store',
    headers: config_site.info.api.github_headers
  });
}

export function to_git_user({ login, avatar_url, html_url }: GithubUser): GitUser {
  return { login, avatar_url, profile_url: html_url };
}

/**
 * Look up an account by login. A missing account (404) gives null; any other failure
 * (e.g. rate limit) falls back to GitHub's public profile and avatar URLs.
 */
export async function fetch_git_user(login: string): Promise<GitUser | null> {
  try {
    const res = await fetch_github(`https://api.github.com/users/${encodeURIComponent(login)}`);
    if (res.status === 404) {
      console.warn(`[GitUser] unknown account: ${login}`);
      return null;
    }
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
    return to_git_user(await res.json());
  }
  catch (err) {
    console.error(`[GitUser] lookup failed for ${login}:`, err);
    const profile_url = `https://github.com/${login}`;
    return { login, avatar_url: `${profile_url}.png`, profile_url };
  }
}
