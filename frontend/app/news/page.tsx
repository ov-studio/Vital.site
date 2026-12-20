import '@/app/global.css';
import * as component_overlay     from '@/components/overlay';
import * as component_navbar      from '@/components/navbar';
import * as component_footer      from '@/components/footer';
import * as component_clientshell from '@/components/clientshell';
import * as view_news             from '@/views/news/list';
import * as lib_page_meta         from '@/lib/page_meta';
import * as react                 from 'react';

export const metadata = lib_page_meta.page_meta('news', '/news');

export default function NewsPage() {
  return (
    <component_clientshell.ClientShell>
      <component_overlay.Overlay/>
      <component_navbar.Navbar links={[
        { label: 'Vault', href: '/vault' },
        { label: 'Documentations', href: '/docs' },
        { label: 'Roadmap', href: '/roadmap' }
      ]}/>
      <react.Suspense>
        <view_news.News/>
      </react.Suspense>
      <component_footer.Footer/>
    </component_clientshell.ClientShell>
  );
}
