import type { CatalogEntry } from './types';

/** Official documentation for an MUI component, by its page path. */
const mui = (label: string, page: string) => ({
  label,
  href: `https://mui.com/${page}`,
});

/**
 * The React UI collection: patterns built with Material UI and MUI X
 * Community, and Layerwake originals. The planning IDs and status live in
 * docs/react-ui/PLAN.md.
 */
export const REACT_UI: CatalogEntry[] = [
  /* ---------------------------------------- batch 1: IDs 01–25 */
  {
    slug: 'grouped-result-picker',
    name: 'Grouped Result Picker',
    category: 'ui-search',
    source: 'mui',
    keywords: [
      'autocomplete',
      'search',
      'groups',
      'combobox',
      'files',
      'people',
    ],
    purpose:
      'Searches files, people and projects in one field, under group headings.',
    cue: 'Type “a”, move with the arrow keys and press Enter.',
    replays: false,
    docs: [
      mui('Autocomplete', 'material-ui/react-autocomplete/#grouped'),
      mui('List subheader', 'material-ui/react-list/#sticky-subheader'),
    ],
  },
  {
    slug: 'async-record-lookup',
    name: 'Async Record Lookup',
    category: 'ui-search',
    source: 'mui',
    keywords: [
      'autocomplete',
      'async',
      'loading',
      'retry',
      'debounce',
      'server',
    ],
    purpose:
      'Looks up records from a slow source, ignoring answers that arrive late.',
    cue: 'Type “co”, then turn on the failure switch and type again.',
    replays: false,
    docs: [
      mui('Autocomplete', 'material-ui/react-autocomplete/#load-on-open'),
      mui('Progress', 'material-ui/react-progress/'),
    ],
  },
  {
    slug: 'create-or-select-field',
    name: 'Create-or-Select Field',
    category: 'ui-search',
    source: 'mui',
    keywords: [
      'autocomplete',
      'create',
      'tags',
      'free solo',
      'dialog',
      'duplicate',
    ],
    purpose:
      'Picks an existing label or confirms a new one, without duplicates.',
    cue: 'Type “Galley” and choose Create, or type “safety”.',
    replays: false,
    docs: [
      mui('Autocomplete', 'material-ui/react-autocomplete/#creatable'),
      mui('Dialog', 'material-ui/react-dialog/'),
    ],
  },
  {
    slug: 'unit-aware-measurement-input',
    name: 'Unit-Aware Measurement Input',
    category: 'ui-search',
    source: 'mui',
    keywords: ['px', 'rem', 'units', 'number', 'conversion', 'css'],
    purpose:
      'Edits a length in pixels or rem without changing what it measures.',
    cue: 'Switch the unit to rem, then change the root font size.',
    replays: false,
    docs: [
      mui('Text field', 'material-ui/react-text-field/#input-adornments'),
      mui('Select', 'material-ui/react-select/'),
    ],
  },
  {
    slug: 'password-requirements-field',
    name: 'Password Requirements Field',
    category: 'ui-search',
    source: 'mui',
    keywords: [
      'password',
      'show password',
      'validation',
      'checklist',
      'strength',
    ],
    purpose:
      'Shows a live checklist of password rules, with a show/hide toggle.',
    cue: 'Type a fictional password, then use the eye button.',
    replays: false,
    docs: [
      mui('Text field', 'material-ui/react-text-field/#input-adornments'),
      mui('List', 'material-ui/react-list/'),
    ],
  },
  {
    slug: 'quantity-stock-stepper',
    name: 'Quantity and Stock Stepper',
    category: 'ui-search',
    source: 'mui',
    keywords: [
      'quantity',
      'stepper',
      'stock',
      'cart',
      'subtotal',
      'number input',
    ],
    purpose: 'Sets a quantity within the stock on hand and shows the subtotal.',
    cue: 'Press + until stock runs out, or type 20 and press Tab.',
    replays: false,
    docs: [
      mui('Button group', 'material-ui/react-button-group/'),
      mui('Text field', 'material-ui/react-text-field/'),
    ],
  },
  {
    slug: 'link-preview-input',
    name: 'Link Preview Input',
    category: 'ui-search',
    source: 'mui',
    keywords: ['url', 'link', 'preview', 'unfurl', 'validation'],
    purpose:
      'Checks a pasted link and attaches a preview card when one exists.',
    cue: 'Enter harbor.example and press Preview, then try another site.',
    replays: false,
    docs: [
      mui('Text field', 'material-ui/react-text-field/'),
      mui('Card', 'material-ui/react-card/'),
      mui('Alert', 'material-ui/react-alert/'),
    ],
  },
  {
    slug: 'currency-amount-field',
    name: 'Currency Amount Field',
    category: 'ui-search',
    source: 'mui',
    keywords: ['money', 'currency', 'locale', 'decimal', 'amount', 'intl'],
    purpose:
      'Edits money with the locale’s decimal mark and formats it on blur.',
    cue: 'Pick the euro, type 12,5 and press Tab.',
    replays: false,
    docs: [mui('Text field', 'material-ui/react-text-field/#input-adornments')],
  },
  {
    slug: 'recipient-entry-field',
    name: 'Recipient Entry Field',
    category: 'ui-search',
    source: 'mui',
    keywords: [
      'email',
      'recipients',
      'chips',
      'contacts',
      'to field',
      'autocomplete',
    ],
    purpose: 'Adds contacts or typed email addresses as removable chips.',
    cue: 'Type “ines”, or type a made-up address and a comma.',
    replays: false,
    docs: [
      mui('Autocomplete', 'material-ui/react-autocomplete/#multiple-values'),
      mui('Chip', 'material-ui/react-chip/'),
      mui('Avatar', 'material-ui/react-avatar/'),
    ],
  },
  {
    slug: 'bounded-multiline-composer',
    name: 'Bounded Multiline Composer',
    category: 'ui-search',
    source: 'mui',
    keywords: ['textarea', 'character count', 'limit', 'composer', 'message'],
    purpose: 'A message box that counts down to its limit and posts locally.',
    cue: 'Write a note and press Enter to post it.',
    replays: false,
    docs: [mui('Text field', 'material-ui/react-text-field/#multiline')],
  },
  {
    slug: 'hierarchical-selection-checklist',
    name: 'Hierarchical Selection Checklist',
    category: 'ui-selection',
    source: 'mui',
    keywords: ['checkbox', 'tree', 'indeterminate', 'nested', 'select all'],
    purpose: 'Groups of checkboxes whose parent shows all, none or some.',
    cue: 'Check one engine item, then the Deck checks parent.',
    replays: false,
    docs: [
      mui('Checkbox', 'material-ui/react-checkbox/#indeterminate'),
      mui('List', 'material-ui/react-list/'),
      mui('Collapse', 'material-ui/transitions/#collapse'),
    ],
  },
  {
    slug: 'searchable-transfer-panel',
    name: 'Searchable Transfer Panel',
    category: 'ui-selection',
    source: 'mui',
    keywords: ['transfer list', 'assign', 'dual list', 'move', 'search'],
    purpose:
      'Moves people between two searchable lists, keeping selection counts right.',
    cue: 'Check two people, search the list, then Assign.',
    replays: false,
    docs: [mui('Transfer list', 'material-ui/react-transfer-list/')],
  },
  {
    slug: 'filter-builder',
    name: 'Filter Builder',
    category: 'ui-selection',
    source: 'mui',
    keywords: ['filter', 'rules', 'query builder', 'conditions', 'operators'],
    purpose: 'Builds filter rules from a field, a condition and a value.',
    cue: 'Add a rule: Rig is Sloop. The table updates as you type.',
    replays: false,
    docs: [
      mui('Select', 'material-ui/react-select/'),
      mui('Chip', 'material-ui/react-chip/'),
    ],
  },
  {
    slug: 'faceted-filter-panel',
    name: 'Faceted Filter Panel',
    category: 'ui-selection',
    source: 'mui',
    keywords: ['facets', 'filters', 'counts', 'accordion', 'refine'],
    purpose: 'Filters a list by several facets, with counts for every option.',
    cue: 'Tick Northbay, then remove the Rig chip.',
    replays: false,
    docs: [
      mui('Accordion', 'material-ui/react-accordion/'),
      mui('Checkbox', 'material-ui/react-checkbox/'),
      mui('Chip', 'material-ui/react-chip/'),
    ],
  },
  {
    slug: 'saved-search-presets',
    name: 'Saved Search Presets',
    category: 'ui-selection',
    source: 'mui',
    keywords: ['saved search', 'presets', 'views', 'rename', 'menu'],
    purpose:
      'Saves the current filters under a name and switches between them.',
    cue: 'Set Status to Done, save it, then switch with the menu.',
    replays: false,
    docs: [
      mui('Menu', 'material-ui/react-menu/'),
      mui('Dialog', 'material-ui/react-dialog/'),
    ],
  },
  {
    slug: 'dependent-select-fields',
    name: 'Dependent Select Fields',
    category: 'ui-selection',
    source: 'mui',
    keywords: [
      'cascading select',
      'dependent',
      'category',
      'subcategory',
      'reset',
    ],
    purpose:
      'A second select that follows the first and clears when it no longer fits.',
    cue: 'Change Part type to Electrical and read the note.',
    replays: false,
    docs: [mui('Select', 'material-ui/react-select/')],
  },
  {
    slug: 'preference-matrix',
    name: 'Preference Matrix',
    category: 'ui-selection',
    source: 'mui',
    keywords: ['radio grid', 'matrix', 'settings', 'notifications', 'likert'],
    purpose:
      'Sets several preferences that share the same choices, in one grid.',
    cue: 'Tab to a row and use the arrow keys to change it.',
    replays: false,
    docs: [
      mui('Table', 'material-ui/react-table/'),
      mui('Radio group', 'material-ui/react-radio-button/'),
    ],
  },
  {
    slug: 'card-choice-group',
    name: 'Card Choice Group',
    category: 'ui-selection',
    source: 'mui',
    keywords: ['radio cards', 'plan picker', 'options', 'presets'],
    purpose: 'Radio choices as whole clickable cards, with a summary.',
    cue: 'Click anywhere on a card, or use the arrow keys.',
    replays: false,
    docs: [
      mui('Radio', 'material-ui/react-radio-button/'),
      mui('Card', 'material-ui/react-card/'),
    ],
  },
  {
    slug: 'selection-summary-tray',
    name: 'Selection Summary Tray',
    category: 'ui-selection',
    source: 'mui',
    keywords: ['bulk action', 'selection', 'tray', 'chips', 'toolbar'],
    purpose:
      'A tray that lists what you selected and runs one action on all of it.',
    cue: 'Tick three photos, remove one chip, then Archive.',
    replays: false,
    docs: [
      mui('Paper', 'material-ui/react-paper/'),
      mui('Chip', 'material-ui/react-chip/'),
      mui('Slide', 'material-ui/transitions/#slide'),
    ],
  },
  {
    slug: 'preset-custom-value-selector',
    name: 'Preset and Custom Value Selector',
    category: 'ui-selection',
    source: 'mui',
    keywords: ['presets', 'custom value', 'toggle buttons', 'segmented'],
    purpose:
      'Picks a preset or a custom number, always showing the value in use.',
    cue: 'Choose Custom, type 12, then go back to 8 and Custom again.',
    replays: false,
    docs: [
      mui('Toggle button', 'material-ui/react-toggle-button/'),
      mui('Text field', 'material-ui/react-text-field/'),
    ],
  },
  {
    slug: 'profile-editor',
    name: 'Profile Editor',
    category: 'ui-forms',
    source: 'mui',
    keywords: ['profile', 'account', 'form', 'validation', 'revert', 'save'],
    purpose: 'Edits a profile as a draft, with validation, Save and Revert.',
    cue: 'Clear the email, read the error, then Revert.',
    replays: false,
    docs: [
      mui('Avatar', 'material-ui/react-avatar/'),
      mui('Text field', 'material-ui/react-text-field/'),
    ],
  },
  {
    slug: 'editable-address-card',
    name: 'Editable Address Card',
    category: 'ui-forms',
    source: 'mui',
    keywords: ['address', 'postal code', 'dialog', 'validation', 'card'],
    purpose:
      'Shows an address and edits it in a dialog with per-country checks.',
    cue: 'Edit the address, switch to United States and Save.',
    replays: false,
    docs: [
      mui('Card', 'material-ui/react-card/'),
      mui('Dialog', 'material-ui/react-dialog/#form-dialogs'),
    ],
  },
  {
    slug: 'repeatable-field-group',
    name: 'Repeatable Field Group',
    category: 'ui-forms',
    source: 'mui',
    keywords: ['repeater', 'field array', 'dynamic rows', 'add row', 'links'],
    purpose:
      'Adds and removes rows of fields with stable ids and per-row checks.',
    cue: 'Add a link, fill it in, then remove the first row.',
    replays: false,
    docs: [
      mui('Stack', 'material-ui/react-stack/'),
      mui('Text field', 'material-ui/react-text-field/'),
    ],
  },
  {
    slug: 'inline-rename-row',
    name: 'Inline Rename Row',
    category: 'ui-forms',
    source: 'mui',
    keywords: ['rename', 'inline edit', 'escape', 'enter', 'file name'],
    purpose:
      'Renames a row in place: Enter saves, Escape restores the old name.',
    cue: 'Click the pencil, type a name, then press Escape or Enter.',
    replays: false,
    docs: [
      mui('Text field', 'material-ui/react-text-field/'),
      mui('Tooltip', 'material-ui/react-tooltip/'),
    ],
  },
  {
    slug: 'draft-apply-settings-panel',
    name: 'Draft and Apply Settings Panel',
    category: 'ui-forms',
    source: 'mui',
    keywords: ['settings', 'apply', 'revert', 'dependent fields', 'draft'],
    purpose:
      'Edits settings as a draft, marks changes, and applies them together.',
    cue: 'Turn off automatic sync, change the conflict rule, then Apply.',
    replays: false,
    docs: [
      mui('Switch', 'material-ui/react-switch/'),
      mui('Select', 'material-ui/react-select/'),
      mui('Paper', 'material-ui/react-paper/'),
    ],
  },
];
