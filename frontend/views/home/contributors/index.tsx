'use client';
import * as config_site  from '@/configs/site';
import * as ui_avatar    from '@/ui/avatar';
import * as ui_wallpaper from '@/ui/wallpaper';
import * as ui_empty     from '@/ui/empty';
import * as lib_api_url  from '@/lib/api_url';
import * as lib_git_user from '@/lib/git_user';
import * as react        from 'react';
import * as lucide       from 'lucide-react';
import './index.css';

function Person({ login, avatar_url, profile_url, note }: lib_git_user.GitUser & { note: string }) {
  return (
    <a href={profile_url} target="_blank" rel="noreferrer" className="contrib-avatar">
      <ui_avatar.Avatar src={avatar_url} alt={login} size="fill" ring={4} tone="mid" lazy/>
      <span className="contrib-tip">
        <strong>{login}</strong>
        <em>{note}</em>
      </span>
    </a>
  );
}

export function Contributors() {
  const [data, setData] = react.useState<lib_git_user.ContributorsData | null>(null);

  react.useEffect(() => {
    fetch(lib_api_url.get_api_url('/contributors'))
      .then((r) => r.json())
      .catch(() => null)
      .then((json) => setData({
        developers: json?.developers ?? [],
        sponsors:   json?.sponsors   ?? []
      }));
  }, []);

  return (
    <section id="contributors">
      <ui_wallpaper.Wallpaper variant={2}/>
      <div className="sw">
        <div className="sec-head">
          <div className="rev">
            <div className="slabel">Contributors</div>
            <h2>Built by the community.<br/>Powered by <span>everyone.</span></h2>
          </div>
          <a href={config_site.info.social.github.href} className="sec-link rev" target="_blank" rel="noreferrer">
            :: View on GitHub
          </a>
        </div>

        <div className="studio-note rev">
          <p>
            We&apos;re <strong>ov-studio</strong> – the same team that spent years crafting shaders,
            systems, and experiences on MTA, FiveM, and SAMP. As those platforms aged, we chose to build
            something modern. Something truly ours.
          </p>
          <p>
            <strong>Vital.sandbox</strong> is what we built — a community-driven, fully open-source
            sandbox project, backed by ov-studio. Same team, same philosophy, same leadership. Every
            talented developer from ov-studio is here, bringing decades of experience into this new
            chapter.
          </p>
        </div>

        <div className="rev">
          <div className="contrib-group">
            <h3>Developers</h3>
            <p>People who have committed code to our repositories.</p>
            <div className="contrib-grid">
              {data?.developers.map((c) => (
                <Person key={c.login} {...c} note={`${c.contributions} commit${c.contributions === 1 ? '' : 's'}`}/>
              ))}

              {data && data.developers.length === 0 && (
                <ui_empty.EmptyState icon={<lucide.UserRoundX size={24} strokeWidth={2.5}/>}>
                  No contributors found
                </ui_empty.EmptyState>
              )}
            </div>
          </div>

          {data && data.sponsors.length > 0 && (
            <div className="contrib-group">
              <h3>Sponsors</h3>
              <p>People who support the project’s development financially.</p>
              <div className="contrib-grid">
                {data.sponsors.map((s) => <Person key={s.login} {...s} note="Sponsor"/>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}