'use client';

import {
  Suspense,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import {
  InteractIcon,
  ReplayIcon,
  ResetIcon,
  StarIcon,
} from '@/components/layerwake/icons';
import { CATALOG, CATEGORIES, COLLECTIONS, collectionOf } from './catalog';
import { MuiOverlayContainer } from './shared/mui-overlay';
import { DEMOS, SOURCES } from './loaders.generated';
import type {
  CatalogEntry,
  MotionCategory,
  MotionCollection,
  MotionSource,
  MotionSourceKind,
} from './types';

type View = 'preview' | 'code';

const SOURCE_LABEL: Record<MotionSourceKind, string> = {
  mui: 'Built with MUI',
  original: 'Layerwake original',
};
const sourceOf = (entry: CatalogEntry): MotionSourceKind =>
  entry.source ?? 'original';

const LABEL = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.label])
) as Record<MotionCategory, string>;

function CopyButton({
  label,
  name,
  text,
  target,
}: {
  label: string;
  /** File name, used in the accessible name so every copy button is unique. */
  name: string;
  text: string;
  /** The code element to select if the clipboard is unavailable. */
  target: React.RefObject<HTMLElement | null>;
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const timer = window.setTimeout(
      () => setState('idle'),
      state === 'copied' ? 2000 : 6000
    );
    return () => window.clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('unavailable');
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      // Clipboard blocked: select the code so it can be copied by hand.
      const el = target.current;
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setState('manual');
    }
  };

  return (
    <>
      <button
        type='button'
        className='mgx-copy'
        data-state={state}
        aria-label={`${label}: ${name}`}
        onClick={copy}
      >
        {state === 'copied' ? 'Copied' : label}
      </button>
      <span className='lw-sr' role='status'>
        {state === 'copied'
          ? `${name} copied to the clipboard.`
          : state === 'manual'
            ? 'Clipboard blocked. The code is selected; press Ctrl or Command C.'
            : ''}
      </span>
      {state === 'manual' ? (
        <span className='mgx-copy__hint' aria-hidden='true'>
          Selected. Press Ctrl/⌘ C
        </span>
      ) : null}
    </>
  );
}

function CodeBlock({
  file,
  note,
  copyLabel,
  code,
}: {
  file: string;
  note: string;
  copyLabel: string;
  code: string;
}) {
  const ref = useRef<HTMLElement>(null);
  return (
    <section className='mgx-file' aria-label={file}>
      <div className='mgx-file__head'>
        <span className='mgx-file__name'>{file}</span>
        <span className='mgx-file__note'>{note}</span>
        <CopyButton label={copyLabel} name={file} text={code} target={ref} />
      </div>
      <pre className='mgx-code' tabIndex={0} aria-label={`${file} source`}>
        <code ref={ref}>{code}</code>
      </pre>
    </section>
  );
}

const COPY_LABEL = {
  component: 'Copy component',
  css: 'Copy CSS',
  helper: 'Copy helper',
  usage: 'Copy site usage',
};
const NOTE = {
  component: 'Component source',
  css: 'Required styles',
  helper: 'Required helper',
  usage: 'Production example: theme a whole page',
};

function InstallCommand({ packages }: { packages: Record<string, string> }) {
  const ref = useRef<HTMLElement>(null);
  const command = `npm install ${Object.entries(packages)
    .map(([name, range]) => `${name}@${range}`)
    .join(' ')}`;
  return (
    <span className='mgx-install'>
      <code ref={ref}>{command}</code>
      <CopyButton
        label='Copy install command'
        name='install command'
        text={command}
        target={ref}
      />
    </span>
  );
}

function CodePanel({ entry }: { entry: CatalogEntry }) {
  const [source, setSource] = useState<MotionSource | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    SOURCES[entry.slug]()
      .then((loaded) => live && setSource(loaded))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [entry.slug]);

  if (failed)
    return (
      <p className='mgx-loading' role='alert'>
        The source could not be loaded. Reload the page to try again.
      </p>
    );
  if (!source)
    return (
      <p className='mgx-loading' role='status'>
        Loading code…
      </p>
    );

  // Usage examples are read, not copied along with the component.
  const usages = source.files.filter((file) => file.kind === 'usage');
  const files = source.files.filter((file) => file.kind !== 'usage');
  const helpers = files.filter((file) => file.kind === 'helper');
  return (
    <div className='mgx-codepanel'>
      <ol className='mgx-steps'>
        {Object.keys(source.packages).length === 0 ? (
          <li>
            Needs <strong>React 18 or newer</strong> and TypeScript. No other
            packages to install.
          </li>
        ) : (
          <li>
            Needs <strong>React 18 or newer</strong> and TypeScript. Install:
            <InstallCommand packages={source.packages} />
            {Object.keys(source.packages).some((p) => p.startsWith('@mui/'))
              ? 'Material UI and MUI X Community are MIT licensed. '
              : null}
            The theme provider in the files below sets up everything else.
          </li>
        )}
        <li>
          Copy {files.length === 2 ? 'both' : `all ${files.length}`} files below
          into one folder:{' '}
          {files.map((file, index) => (
            <span key={file.name}>
              {index > 0 ? ', ' : ''}
              <code>{file.name}</code>
            </span>
          ))}
          . The component imports its own CSS
          {helpers.length ? ' and helpers' : ''}.
        </li>
        <li>
          Use it as the example shows. Restyle through the <code>--mg-*</code>{' '}
          custom properties in the CSS file.
        </li>
      </ol>
      <CodeBlock
        file='usage.tsx'
        note='The example running in Preview'
        copyLabel='Copy usage'
        code={source.usage}
      />
      {usages.map((file) => (
        <CodeBlock
          key={file.name}
          file={file.name}
          note={NOTE.usage}
          copyLabel={COPY_LABEL.usage}
          code={file.code}
        />
      ))}
      {files.map((file) => (
        <CodeBlock
          key={file.name}
          file={file.name}
          note={NOTE[file.kind]}
          copyLabel={COPY_LABEL[file.kind]}
          code={file.code}
        />
      ))}
    </div>
  );
}

function Entry({ entry }: { entry: CatalogEntry }) {
  const [view, setView] = useState<View>('preview');
  const [run, setRun] = useState(0);
  const [inView, setInView] = useState(false);
  const card = useRef<HTMLElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const id = useId();

  // Demos mount only while their card is on screen, so nothing animates or
  // loops out of sight, and each preview's code is fetched only then.
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([item]) => setInView(item.isIntersecting),
      { rootMargin: '80px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onTabKey = (event: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next: View =
      event.key === 'Home'
        ? 'preview'
        : event.key === 'End'
          ? 'code'
          : view === 'preview'
            ? 'code'
            : 'preview';
    setView(next);
    tabs.current?.querySelector<HTMLElement>(`[data-view="${next}"]`)?.focus();
  };

  const Demo = DEMOS[entry.slug];
  // React UI previews follow the site theme and keep their dialogs inside
  // the stage. Motion previews sit on a dark stage, as designed.
  const ui = collectionOf(entry) === 'react-ui';
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  return (
    <article ref={card} id={entry.slug} className='mgx-entry' data-view={view}>
      <header
        className={`mgx-entry__head${entry.usedInSite || collectionOf(entry) === 'react-ui' ? ' mgx-entry__head--badged' : ''}`}
      >
        <div>
          <h2>
            <a href={`#${entry.slug}`} title='Link to this component'>
              {entry.name}
              <span aria-hidden='true'> #</span>
            </a>
          </h2>
          <p>{entry.purpose}</p>
          <p className='mgx-provenance' data-source={sourceOf(entry)}>
            {SOURCE_LABEL[sourceOf(entry)]}
            {entry.docs?.length ? (
              <>
                {' · Docs: '}
                {entry.docs.map((doc, index) => (
                  <span key={doc.href}>
                    {index > 0 ? ', ' : ''}
                    <a href={doc.href} target='_blank' rel='noreferrer'>
                      {doc.label}
                      <span className='lw-sr'>
                        {' '}
                        (MUI documentation, opens in a new tab)
                      </span>
                    </a>
                  </span>
                ))}
              </>
            ) : null}
          </p>
        </div>
        <div className='mgx-entry__meta'>
          {entry.usedInSite ? (
            <>
              <span
                className='mgx-badge'
                title={entry.usedInSite}
                aria-describedby={`${id}-used`}
              >
                <StarIcon size={12} />
                Used in this site
              </span>
              <span id={`${id}-used`} className='lw-sr'>
                {entry.usedInSite}
              </span>
            </>
          ) : null}
          <span className='lw-chip'>{LABEL[entry.category]}</span>
        </div>
      </header>

      <div className='mgx-tabbar'>
        <div
          ref={tabs}
          role='tablist'
          aria-label={`${entry.name} views`}
          className='mgx-tabs'
          onKeyDown={onTabKey}
        >
          {(['preview', 'code'] as const).map((name) => (
            <button
              key={name}
              type='button'
              role='tab'
              id={`${id}-tab-${name}`}
              data-view={name}
              aria-selected={view === name}
              aria-controls={`${id}-panel-${name}`}
              tabIndex={view === name ? 0 : -1}
              onClick={() => setView(name)}
            >
              {name === 'preview' ? 'Preview' : 'Code'}
            </button>
          ))}
        </div>
        {view === 'preview' ? (
          <button
            type='button'
            className='mgx-replay'
            onClick={() => setRun((n) => n + 1)}
            aria-label={`${entry.replays ? 'Replay' : 'Reset'} ${entry.name}`}
          >
            {entry.replays ? <ReplayIcon /> : <ResetIcon />}{' '}
            {entry.replays ? 'Replay' : 'Reset'}
          </button>
        ) : null}
      </div>

      <div
        role='tabpanel'
        id={`${id}-panel-preview`}
        aria-labelledby={`${id}-tab-preview`}
        hidden={view !== 'preview'}
        className='mgx-preview'
      >
        <div
          ref={setStage}
          className={
            ui
              ? 'mgx-stage mgx-stage--ui lw-dots lw-mui-stage'
              : 'mgx-stage lw-dots lw-island-dark'
          }
        >
          {inView && view === 'preview' && Demo ? (
            <MuiOverlayContainer.Provider value={ui ? stage : null}>
              <Suspense
                fallback={
                  <span className='mgx-loading' role='status'>
                    Loading preview…
                  </span>
                }
              >
                <Demo key={run} />
              </Suspense>
            </MuiOverlayContainer.Provider>
          ) : null}
        </div>
        <p className='mgx-cue'>
          <InteractIcon /> {entry.cue}
        </p>
      </div>
      <div
        role='tabpanel'
        id={`${id}-panel-code`}
        aria-labelledby={`${id}-tab-code`}
        hidden={view !== 'code'}
      >
        {view === 'code' ? <CodePanel entry={entry} /> : null}
      </div>
    </article>
  );
}

function matches(entry: CatalogEntry, words: string[]) {
  const haystack = [
    entry.name,
    entry.slug,
    entry.purpose,
    LABEL[entry.category],
    SOURCE_LABEL[sourceOf(entry)],
    ...entry.keywords,
  ]
    .join(' ')
    .toLowerCase();
  return words.every((word) => haystack.includes(word));
}

type CollectionFilter = MotionCollection | 'all';
type SourceFilter = MotionSourceKind | 'all';
const isCollection = (v: string | null): v is MotionCollection =>
  COLLECTIONS.some((c) => c.id === v);
const isSource = (v: string | null): v is MotionSourceKind =>
  v === 'mui' || v === 'original';

export function MotionGallery() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<MotionCategory | 'all'>('all');
  const [collection, setCollection] = useState<CollectionFilter>('all');
  const [source, setSource] = useState<SourceFilter>('all');
  const [pendingScroll, setPendingScroll] = useState<string | null>(null);

  // ?collection=react-ui&source=mui makes a filtered view shareable.
  const [urlRead, setUrlRead] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get('collection');
    const s = params.get('source');
    if (isCollection(c)) setCollection(c);
    if (isSource(s)) setSource(s);
    setUrlRead(true);
  }, []);
  useEffect(() => {
    if (!urlRead) return;
    const url = new URL(window.location.href);
    if (collection === 'all') url.searchParams.delete('collection');
    else url.searchParams.set('collection', collection);
    if (source === 'all') url.searchParams.delete('source');
    else url.searchParams.set('source', source);
    if (url.href !== window.location.href)
      window.history.replaceState(window.history.state, '', url);
  }, [collection, source, urlRead]);

  const inScope = (entry: CatalogEntry) =>
    (collection === 'all' || collectionOf(entry) === collection) &&
    (source === 'all' || sourceOf(entry) === source);

  const categories = useMemo(
    () =>
      CATEGORIES.filter(
        (item) => collection === 'all' || item.collection === collection
      )
        .map((item) => ({
          ...item,
          count: CATALOG.filter(
            (entry) => entry.category === item.id && inScope(entry)
          ).length,
        }))
        .filter((item) => item.count > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [collection, source]
  );

  // A category that the collection or source no longer offers is dropped.
  useEffect(() => {
    if (category !== 'all' && !categories.some((c) => c.id === category))
      setCategory('all');
  }, [categories, category]);

  const scoped = useMemo(
    () => CATALOG.filter(inScope),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [collection, source]
  );

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return scoped.filter(
      (entry) =>
        (category === 'all' || entry.category === category) &&
        matches(entry, words)
    );
  }, [query, category, scoped]);

  // A deep link always lands on its component: if the current search or
  // filter hides it, the filters are cleared first.
  const shownRef = useRef(shown);
  shownRef.current = shown;
  useEffect(() => {
    const follow = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      if (!CATALOG.some((entry) => entry.slug === slug)) return;
      if (!shownRef.current.some((entry) => entry.slug === slug)) {
        setQuery('');
        setCategory('all');
        setCollection('all');
        setSource('all');
      }
      setPendingScroll(slug);
    };
    window.addEventListener('hashchange', follow);
    if (window.location.hash) follow();
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  useEffect(() => {
    if (!pendingScroll) return;
    document.getElementById(pendingScroll)?.scrollIntoView({ block: 'start' });
    setPendingScroll(null);
  }, [pendingScroll, shown]);

  const filtered =
    query !== '' ||
    category !== 'all' ||
    collection !== 'all' ||
    source !== 'all';
  const clear = () => {
    setQuery('');
    setCategory('all');
    setCollection('all');
    setSource('all');
  };
  const collectionCount = (id: CollectionFilter) =>
    CATALOG.filter(
      (entry) =>
        (id === 'all' || collectionOf(entry) === id) &&
        (source === 'all' || sourceOf(entry) === source)
    ).length;

  return (
    <>
      <div className='mgx-controls'>
        <label className='mgx-search'>
          <span className='lw-sr'>Search components</span>
          <input
            type='search'
            className='lw-input'
            placeholder={`Search ${CATALOG.length} components`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className='mgx-seg' role='group' aria-label='Filter by collection'>
          {(['all', ...COLLECTIONS.map((c) => c.id)] as CollectionFilter[]).map(
            (id) => (
              <button
                key={id}
                type='button'
                aria-pressed={collection === id}
                onClick={() => setCollection(id)}
              >
                {id === 'all'
                  ? 'All collections'
                  : COLLECTIONS.find((c) => c.id === id)!.label}{' '}
                <span className='mgx-filters__n'>{collectionCount(id)}</span>
              </button>
            )
          )}
        </div>
        <label className='mgx-source'>
          <span>Source</span>
          <select
            className='lw-input'
            aria-label='Source'
            value={source}
            onChange={(event) => setSource(event.target.value as SourceFilter)}
          >
            <option value='all'>Any source</option>
            <option value='mui'>{SOURCE_LABEL.mui}</option>
            <option value='original'>{SOURCE_LABEL.original}</option>
          </select>
        </label>
        <div
          className='mgx-filters'
          role='group'
          aria-label='Filter by category'
        >
          <button
            type='button'
            aria-pressed={category === 'all'}
            onClick={() => setCategory('all')}
          >
            All <span className='mgx-filters__n'>{scoped.length}</span>
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              type='button'
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.label} <span className='mgx-filters__n'>{item.count}</span>
            </button>
          ))}
        </div>
        <p className='mgx-count' role='status'>
          Showing {shown.length} of {CATALOG.length}
          {filtered ? (
            <>
              {' · '}
              <button type='button' className='lw-link' onClick={clear}>
                Clear filters
              </button>
            </>
          ) : null}
        </p>
      </div>

      {shown.length === 0 ? (
        <div className='mgx-empty'>
          <h2>No components match</h2>
          <p>
            Nothing fits “{query}”
            {category !== 'all' ? ` in ${LABEL[category]}` : ''}. Try a shorter
            word such as “card”, “drag”, “menu” or “scroll”.
          </p>
          <button
            type='button'
            className='lw-btn lw-btn--primary'
            onClick={clear}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className='mgx-grid'>
          {shown.map((entry) => (
            <Entry key={entry.slug} entry={entry} />
          ))}
        </div>
      )}
    </>
  );
}
