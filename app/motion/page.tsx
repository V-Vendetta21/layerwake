import type { Metadata } from 'next';
import { WaveBackdrop } from '@/components/layerwake/backdrop';
import { SiteNav } from '@/components/layerwake/site-nav';
import { CATALOG, MOTION_TOTAL } from '@/components/motion/catalog';
import { MotionGallery } from '@/components/motion/gallery';
import './motion.css';

export const metadata: Metadata = {
  title: 'Component Gallery — Layerwake',
  description:
    'Reusable React components with live previews and copyable source: motion components, and UI patterns built with Material UI and MUI X Community.',
};

export default function MotionPage() {
  return (
    <div className='lw-home mgx'>
      <WaveBackdrop blurred />
      <SiteNav
        links={[
          { href: '/motion', label: 'Motion Gallery', current: true },
          { href: '/demo', label: 'Demo page' },
          { href: '/workspace', label: 'Workspace' },
        ]}
      />
      <main>
        <header className='mgx-hero'>
          <h1>{CATALOG.length} React components you can copy</h1>
          <p>
            Two collections: Motion, {MOTION_TOTAL} animated components that
            need nothing beyond React, and React UI, working patterns built with
            Material UI and MUI X Community plus Layerwake originals. Try each
            in Preview, then take the exact source, its dependencies and setup
            from Code. Everything follows the site theme and respects
            reduced-motion settings.
          </p>
        </header>
        <MotionGallery />
      </main>
      <footer className='lw-footer'>
        Layerwake. See how interfaces are built. Make them your own.
      </footer>
    </div>
  );
}
