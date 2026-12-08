export type MotionCategory =
  // Motion collection
  | 'text'
  | 'cards'
  | 'buttons'
  | 'navigation'
  | 'layout'
  | 'status'
  | 'scroll'
  | 'data'
  | 'inputs'
  | 'ambient'
  | 'patterns'
  // React UI collection
  | 'ui-search'
  | 'ui-selection'
  | 'ui-forms'
  | 'ui-collections'
  | 'ui-navigation'
  | 'ui-feedback'
  | 'ui-tables'
  | 'ui-dates'
  | 'ui-tools'
  | 'ui-patterns';

export type MotionCollection = 'motion' | 'react-ui';

/** Where an entry's implementation comes from, as shown on its card. */
export type MotionSourceKind = 'original' | 'mui';

export interface CatalogEntry {
  /** Folder name, file name and page anchor. Never change a shipped slug. */
  slug: string;
  name: string;
  category: MotionCategory;
  /** Extra words people might search for. */
  keywords: string[];
  /** One line on what it is for. */
  purpose: string;
  /** How to trigger the demo. */
  cue: string;
  /** True when the demo plays on entry, so "Replay" is the natural control. */
  replays: boolean;
  /**
   * Set when this component powers part of Layerwake itself. The gallery shows
   * a star and "Used in this site" beside the title; this text explains it.
   */
  usedInSite?: string;
  /** Defaults to 'original' (Layerwake original). 'mui' is Built with MUI. */
  source?: MotionSourceKind;
  /** Official documentation for the MUI components an entry builds on. */
  docs?: { label: string; href: string }[];
}

export interface MotionFile {
  name: string;
  kind: 'component' | 'css' | 'helper' | 'usage';
  code: string;
}

export interface MotionSource {
  /** The usage example. It is the file the Preview tab renders. */
  usage: string;
  /**
   * npm packages the copied files import, besides React, with the version
   * range this project uses. Empty for React-only components.
   */
  packages: Record<string, string>;
  /**
   * Component first, then its CSS, then any helpers it imports. Extra usage
   * examples (kind 'usage') are shown beside the main one, not copied along.
   */
  files: MotionFile[];
}
