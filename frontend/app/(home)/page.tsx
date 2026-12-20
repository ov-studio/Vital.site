import '@/app/global.css';
import * as component_overlay      from '@/components/overlay';
import * as component_navbar       from '@/components/navbar';
import * as component_footer       from '@/components/footer';
import * as component_clientshell  from '@/components/clientshell';
import * as component_jsonld       from '@/components/jsonld';
import * as view_home_hero         from '@/views/home/hero';
import * as view_home_features     from '@/views/home/features';
import * as view_home_ethos        from '@/views/home/ethos';
import * as view_home_contributors from '@/views/home/contributors';
import * as lib_hero_slides        from '@/lib/hero_slides';

export default function HomePage() {
  const slides = lib_hero_slides.get_hero_slides();

  return (
    <component_clientshell.ClientShell>
      <component_jsonld.JsonLd/>
      <component_overlay.Overlay/>
      <component_navbar.Navbar links={[
        { label: '# Features', href: '#features' },
        { label: '# Ethos', href: '#ethos' },
        { label: '# Contributors', href: '#contributors' },
        { label: 'Vault', href: '/vault' },
        { label: 'News', href: '/news' },
        { label: 'Documentations', href: '/docs' },
        { label: 'Roadmap', href: '/roadmap' }
      ]}/>
      <view_home_hero.Hero slides={slides}/>
      <view_home_features.Features/>
      <view_home_ethos.Ethos/>
      <view_home_contributors.Contributors/>
      <component_footer.Footer/>
    </component_clientshell.ClientShell>
  );
}
