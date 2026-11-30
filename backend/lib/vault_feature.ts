import * as config_site from '@/configs/site';

const FILE = 'featured.json';

/** Current featured resource ids plus the blob sha needed to update the file (null when it does not exist yet). */
export type Featured = { ids: string[]; sha: string | null };

/** Result of a feature / unfeature commit. */
export type FeatureResult =
  | { ok: true; featured: boolean }
  | { ok: false; error: string };

function file_url(): string {
  const vault = config_site.info.git.vault;
  return `https://api.github.com/repos/${vault.user}/${vault.repo}/contents/${FILE}`;
}

function gh_headers(token: string): Record<string, string> {
  return { ...config_site.info.api.github_headers, Authorization: `Bearer ${token}` };
}

/** Read featured.json from the vault repo (empty list when the file is missing). */
export async function read_featured(token: string): Promise<Featured> {
  const branch = config_site.info.git.vault.branch || 'main';
  const res = await fetch(`${file_url()}?ref=${encodeURIComponent(branch)}`, {
    headers: gh_headers(token),
    cache:   'no-store'
  });
  if (res.status === 404) return { ids: [], sha: null };
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);

  const json = await res.json() as { content?: string; sha?: string };
  const parsed: unknown = JSON.parse(Buffer.from(json.content || '', 'base64').toString('utf8'));
  if (!Array.isArray(parsed)) throw new Error('featured.json must be a JSON array of resource ids');
  return { ids: parsed.map(String), sha: json.sha ?? null };
}

/** Add / remove a resource id in featured.json with a direct commit; the vault build workflow then regenerates vault.json. */
export async function set_featured(opts: {
  token:    string;
  id:       string;
  featured: boolean;
  actor:    string;
}): Promise<FeatureResult> {
  if (!/^[\w.-]+$/.test(opts.id)) return { ok: false, error: 'Invalid resource id' };

  try {
    const { ids, sha } = await read_featured(opts.token);
    if (ids.includes(opts.id) === opts.featured) return { ok: true, featured: opts.featured };

    const next = opts.featured ? [...ids, opts.id] : ids.filter((i) => i !== opts.id);
    next.sort();

    const res = await fetch(file_url(), {
      method:  'PUT',
      headers: { ...gh_headers(opts.token), 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        message: `${opts.featured ? 'feature' : 'unfeature'}: resource ${opts.id} (@${opts.actor})`,
        content: Buffer.from(JSON.stringify(next, null, 2) + '\n', 'utf8').toString('base64'),
        branch:  config_site.info.git.vault.branch || 'main',
        ...(sha ? { sha } : {})
      })
    });
    if (!res.ok) {
      const msg = String(((await res.json().catch(() => ({}))) as { message?: string }).message || res.status).slice(0, 160);
      return { ok: false, error: `Could not update featured.json: ${msg}` };
    }
    return { ok: true, featured: opts.featured };
  }
  catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to update featured.json' };
  }
}
