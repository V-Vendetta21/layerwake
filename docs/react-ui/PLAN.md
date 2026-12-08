# React UI collection: plan and checkpoint

Baseline before this work: **100** usable gallery entries (the Motion collection, all Layerwake originals). Target: **200**. Final: **200**, all four batches done: 100 Motion entries plus 100 React UI entries (78 Built with MUI, 22 Layerwake originals).

Planning IDs come from the brief. Each maps to one registry slug in `components/motion/catalog-react-ui.ts` and one folder in `components/motion/items/`. The status column is the checkpoint: a later session continues from the first entry that is not `done`.

## Substitutions

| ID  | Brief entry               | Overlaps                                                                           | Replacement                                                                                                                                        |
| --- | ------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 46  | Contextual Action Menu    | `context-menu` already opens a menu for a target and applies an action to it       | **Field Conflict Resolver**: compare a local draft with a newer saved copy field by field, choose per field, and save the merged record (original) |
| 58  | Multi-Task Progress Panel | `upload-queue-preview` already runs several items with progress, failure and retry | **Session Expiry Warning**: warn before a fictional session ends, count down, extend or sign out, and keep the draft (original)                    |

## Mapping

| ID  | Component                                                   | Slug                               | Category       | Foundation                         | Source             | Batch | Status |
| --- | ----------------------------------------------------------- | ---------------------------------- | -------------- | ---------------------------------- | ------------------ | ----- | ------ |
| 01  | Grouped Result Picker                                       | `grouped-result-picker`            | ui-search      | Autocomplete, ListSubheader        | Built with MUI     | 1     | done   |
| 02  | Async Record Lookup                                         | `async-record-lookup`              | ui-search      | Autocomplete, CircularProgress     | Built with MUI     | 1     | done   |
| 03  | Create-or-Select Field                                      | `create-or-select-field`           | ui-search      | Autocomplete, Dialog               | Built with MUI     | 1     | done   |
| 04  | Unit-Aware Measurement Input                                | `unit-aware-measurement-input`     | ui-search      | TextField, InputAdornment, Select  | Built with MUI     | 1     | done   |
| 05  | Password Requirements Field                                 | `password-requirements-field`      | ui-search      | TextField, IconButton, List        | Built with MUI     | 1     | done   |
| 06  | Quantity and Stock Stepper                                  | `quantity-stock-stepper`           | ui-search      | TextField, ButtonGroup             | Built with MUI     | 1     | done   |
| 07  | Link Preview Input                                          | `link-preview-input`               | ui-search      | TextField, Card, Alert             | Built with MUI     | 1     | done   |
| 08  | Currency Amount Field                                       | `currency-amount-field`            | ui-search      | TextField, InputAdornment          | Built with MUI     | 1     | done   |
| 09  | Recipient Entry Field                                       | `recipient-entry-field`            | ui-search      | Autocomplete, Chip, Avatar         | Built with MUI     | 1     | done   |
| 10  | Bounded Multiline Composer                                  | `bounded-multiline-composer`       | ui-search      | TextField, Typography, Button      | Built with MUI     | 1     | done   |
| 11  | Hierarchical Selection Checklist                            | `hierarchical-selection-checklist` | ui-selection   | Checkbox, List, Collapse           | Built with MUI     | 1     | done   |
| 12  | Searchable Transfer Panel                                   | `searchable-transfer-panel`        | ui-selection   | Transfer List pattern              | Built with MUI     | 1     | done   |
| 13  | Filter Builder                                              | `filter-builder`                   | ui-selection   | Select, TextField, Chip            | Built with MUI     | 1     | done   |
| 14  | Faceted Filter Panel                                        | `faceted-filter-panel`             | ui-selection   | Checkbox, Accordion, Chip          | Built with MUI     | 1     | done   |
| 15  | Saved Search Presets                                        | `saved-search-presets`             | ui-selection   | Menu, Dialog, TextField            | Built with MUI     | 1     | done   |
| 16  | Dependent Select Fields                                     | `dependent-select-fields`          | ui-selection   | Select, FormControl                | Built with MUI     | 1     | done   |
| 17  | Preference Matrix                                           | `preference-matrix`                | ui-selection   | Table, RadioGroup                  | Built with MUI     | 1     | done   |
| 18  | Card Choice Group                                           | `card-choice-group`                | ui-selection   | Card, Radio                        | Built with MUI     | 1     | done   |
| 19  | Selection Summary Tray                                      | `selection-summary-tray`           | ui-selection   | Paper, Chip, Button                | Built with MUI     | 1     | done   |
| 20  | Preset and Custom Value Selector                            | `preset-custom-value-selector`     | ui-selection   | ToggleButtonGroup, TextField       | Built with MUI     | 1     | done   |
| 21  | Profile Editor                                              | `profile-editor`                   | ui-forms       | Avatar, TextField, Button          | Built with MUI     | 1     | done   |
| 22  | Editable Address Card                                       | `editable-address-card`            | ui-forms       | Card, Dialog, TextField            | Built with MUI     | 1     | done   |
| 23  | Repeatable Field Group                                      | `repeatable-field-group`           | ui-forms       | Stack, TextField, IconButton       | Built with MUI     | 1     | done   |
| 24  | Inline Rename Row                                           | `inline-rename-row`                | ui-forms       | TextField, Tooltip, IconButton     | Built with MUI     | 1     | done   |
| 25  | Draft and Apply Settings Panel                              | `draft-apply-settings-panel`       | ui-forms       | Switch, Select, Paper              | Built with MUI     | 1     | done   |
| 26  | Error Summary Form                                          | `error-summary-form`               | ui-forms       | Alert, TextField, Link             | Built with MUI     | 2     | done   |
| 27  | Local Autosave Editor                                       | `local-autosave-editor`            | ui-forms       | TextField, Chip                    | Built with MUI     | 2     | done   |
| 28  | Permission Role Editor                                      | `permission-role-editor`           | ui-forms       | Table, Checkbox, Select            | Built with MUI     | 2     | done   |
| 29  | Contact Preferences Form                                    | `contact-preferences-form`         | ui-forms       | Checkbox, Switch, Alert            | Built with MUI     | 2     | done   |
| 30  | Staged Import Wizard                                        | `staged-import-wizard`             | ui-forms       | Stepper, Table, Select             | Built with MUI     | 2     | done   |
| 31  | Selectable Resource Grid                                    | `selectable-resource-grid`         | ui-collections | Card, Checkbox, Toolbar            | Built with MUI     | 2     | done   |
| 32  | Media Library Browser                                       | `media-library-browser`            | ui-collections | ImageList, Dialog, Tabs            | Built with MUI     | 2     | done   |
| 33  | File Details Panel                                          | `file-details-panel`               | ui-collections | Drawer, List, Chip                 | Built with MUI     | 2     | done   |
| 34  | Avatar Group Inspector                                      | `avatar-group-inspector`           | ui-collections | AvatarGroup, Popover, List         | Built with MUI     | 2     | done   |
| 35  | Activity Feed                                               | `activity-feed`                    | ui-collections | List, Avatar, Divider              | Built with MUI     | 2     | done   |
| 36  | Notification Center                                         | `notification-center`              | ui-collections | Badge, Popover, List               | Built with MUI     | 2     | done   |
| 37  | Expandable Description List                                 | `expandable-description-list`      | ui-collections | List, Collapse, Typography         | Built with MUI     | 2     | done   |
| 38  | Product Comparison Matrix                                   | `product-comparison-matrix`        | ui-collections | Table, Checkbox, Chip              | Built with MUI     | 2     | done   |
| 39  | Selectable Pricing Table                                    | `selectable-pricing-table`         | ui-collections | Card, Switch, List                 | Built with MUI     | 2     | done   |
| 40  | Search Result List                                          | `search-result-list`               | ui-collections | List, Chip, Pagination             | Built with MUI     | 2     | done   |
| 41  | Responsive Navigation Shell                                 | `responsive-navigation-shell`      | ui-navigation  | AppBar, Drawer, List               | Built with MUI     | 2     | done   |
| 42  | Workspace Switcher                                          | `workspace-switcher`               | ui-navigation  | Menu, Avatar, TextField            | Built with MUI     | 2     | done   |
| 43  | Tabbed Document Workspace                                   | `tabbed-document-workspace`        | ui-navigation  | Tabs, IconButton, Menu             | Built with MUI     | 2     | done   |
| 44  | Searchable Section Navigator                                | `searchable-section-navigator`     | ui-navigation  | List, Collapse, TextField          | Built with MUI     | 2     | done   |
| 45  | Mobile Action Navigation                                    | `mobile-action-navigation`         | ui-navigation  | BottomNavigation, Badge            | Built with MUI     | 2     | done   |
| 46  | Field Conflict Resolver (replaces Contextual Action Menu)   | `field-conflict-resolver`          | ui-patterns    | original: Table, Radio, Button     | Layerwake original | 2     | done   |
| 47  | Resource Breadcrumb Navigator                               | `resource-breadcrumb-navigator`    | ui-navigation  | Breadcrumbs, Menu                  | Built with MUI     | 2     | done   |
| 48  | Accessible Shortcut Help                                    | `accessible-shortcut-help`         | ui-navigation  | Dialog, Table, Chip                | Built with MUI     | 2     | done   |
| 49  | Navigation Rail with Details                                | `navigation-rail-details`          | ui-navigation  | List, Tooltip, Divider             | Built with MUI     | 2     | done   |
| 50  | Contextual Speed Dial                                       | `contextual-speed-dial`            | ui-navigation  | SpeedDial, Tooltip                 | Built with MUI     | 2     | done   |
| 51  | Async Confirmation Dialog                                   | `async-confirmation-dialog`        | ui-feedback    | Dialog, Button, Alert              | Built with MUI     | 3     | done   |
| 52  | Unsaved Changes Dialog                                      | `unsaved-changes-dialog`           | ui-feedback    | Dialog, Alert                      | Built with MUI     | 3     | done   |
| 53  | Reversible Bulk Action                                      | `reversible-bulk-action`           | ui-feedback    | Snackbar, Alert, Table             | Built with MUI     | 3     | done   |
| 54  | Retryable Content Boundary                                  | `retryable-content-boundary`       | ui-feedback    | Alert, Skeleton, Button            | Built with MUI     | 3     | done   |
| 55  | Empty Results Recovery                                      | `empty-results-recovery`           | ui-feedback    | Paper, Typography, Button          | Built with MUI     | 3     | done   |
| 56  | Scheduled Notice Banner                                     | `scheduled-notice-banner`          | ui-feedback    | Alert, Collapse                    | Built with MUI     | 3     | done   |
| 57  | Status History Popover                                      | `status-history-popover`           | ui-feedback    | Chip, Popover, List                | Built with MUI     | 3     | done   |
| 58  | Session Expiry Warning (replaces Multi-Task Progress Panel) | `session-expiry-warning`           | ui-patterns    | original: Dialog, LinearProgress   | Layerwake original | 3     | done   |
| 59  | Guided Feature Tour                                         | `guided-feature-tour`              | ui-feedback    | Popper, Paper, Button              | Built with MUI     | 3     | done   |
| 60  | Keyboard Help Tooltip                                       | `keyboard-help-tooltip`            | ui-feedback    | Tooltip, IconButton                | Built with MUI     | 3     | done   |
| 61  | Searchable Records Grid                                     | `searchable-records-grid`          | ui-tables      | Community DataGrid                 | Built with MUI     | 3     | done   |
| 62  | Editable Inventory Grid                                     | `editable-inventory-grid`          | ui-tables      | Community DataGrid                 | Built with MUI     | 3     | done   |
| 63  | Detail Expansion Table                                      | `detail-expansion-table`           | ui-tables      | Table, Collapse                    | Built with MUI     | 3     | done   |
| 64  | Density and Columns Toolbar                                 | `density-columns-toolbar`          | ui-tables      | Table, Checkbox, ToggleButtonGroup | Built with MUI     | 3     | done   |
| 65  | KPI and Sparkline Card                                      | `kpi-sparkline-card`               | ui-tables      | Community SparkLineChart, Card     | Built with MUI     | 3     | done   |
| 66  | Selectable Donut Breakdown                                  | `selectable-donut-breakdown`       | ui-tables      | Community PieChart, List           | Built with MUI     | 3     | done   |
| 67  | Distribution Explorer                                       | `distribution-explorer`            | ui-tables      | Community BarChart, Select         | Built with MUI     | 3     | done   |
| 68  | Metric Relationship Plot                                    | `metric-relationship-plot`         | ui-tables      | Community ScatterChart, Select     | Built with MUI     | 3     | done   |
| 69  | Goal and Forecast Panel                                     | `goal-forecast-panel`              | ui-tables      | Community Gauge, LinearProgress    | Built with MUI     | 3     | done   |
| 70  | Time-Series Comparison                                      | `time-series-comparison`           | ui-tables      | Community LineChart, Checkbox      | Built with MUI     | 3     | done   |
| 71  | Availability Date Picker                                    | `availability-date-picker`         | ui-dates       | Community DatePicker               | Built with MUI     | 3     | done   |
| 72  | Appointment Time Picker                                     | `appointment-time-picker`          | ui-dates       | Community TimePicker               | Built with MUI     | 3     | done   |
| 73  | Publication Date and Time                                   | `publication-date-time`            | ui-dates       | Community DateTimePicker           | Built with MUI     | 3     | done   |
| 74  | Start and End Date Fields                                   | `start-end-date-fields`            | ui-dates       | Two Community DatePickers          | Built with MUI     | 3     | done   |
| 75  | Recurrence Rule Editor                                      | `recurrence-rule-editor`           | ui-dates       | Select, Checkbox, TextField        | Built with MUI     | 3     | done   |
| 76  | Timezone Comparison Picker                                  | `timezone-comparison-picker`       | ui-dates       | Autocomplete, List                 | Built with MUI     | 4     | done   |
| 77  | Resource Tree Browser                                       | `resource-tree-browser`            | ui-dates       | Community Tree View                | Built with MUI     | 4     | done   |
| 78  | Searchable Taxonomy Picker                                  | `searchable-taxonomy-picker`       | ui-dates       | Community Tree View, TextField     | Built with MUI     | 4     | done   |
| 79  | Weekly Availability Editor                                  | `weekly-availability-editor`       | ui-dates       | Checkbox, TextField, Button        | Built with MUI     | 4     | done   |
| 80  | Milestone Date Planner                                      | `milestone-date-planner`           | ui-dates       | List, Community DatePicker         | Built with MUI     | 4     | done   |
| 81  | Responsive Copy Stress Test                                 | `responsive-copy-stress-test`      | ui-tools       | —                                  | Layerwake original | 4     | done   |
| 82  | Theme Contrast Inspector                                    | `theme-contrast-inspector`         | ui-tools       | —                                  | Layerwake original | 4     | done   |
| 83  | Spacing Relationship Editor                                 | `spacing-relationship-editor`      | ui-tools       | —                                  | Layerwake original | 4     | done   |
| 84  | Type Scale Workbench                                        | `type-scale-workbench`             | ui-tools       | —                                  | Layerwake original | 4     | done   |
| 85  | Interaction State Matrix                                    | `interaction-state-matrix`         | ui-tools       | —                                  | Layerwake original | 4     | done   |
| 86  | Animation Curve Comparator                                  | `animation-curve-comparator`       | ui-tools       | —                                  | Layerwake original | 4     | done   |
| 87  | Motion Preference Preview                                   | `motion-preference-preview`        | ui-tools       | —                                  | Layerwake original | 4     | done   |
| 88  | Component Dependency Viewer                                 | `component-dependency-viewer`      | ui-tools       | —                                  | Layerwake original | 4     | done   |
| 89  | Design Token Change Review                                  | `design-token-change-review`       | ui-tools       | —                                  | Layerwake original | 4     | done   |
| 90  | Responsive Slot Composer                                    | `responsive-slot-composer`         | ui-tools       | —                                  | Layerwake original | 4     | done   |
| 91  | Action Receipt Drawer                                       | `action-receipt-drawer`            | ui-patterns    | —                                  | Layerwake original | 4     | done   |
| 92  | Focus Path Preview                                          | `focus-path-preview`               | ui-patterns    | —                                  | Layerwake original | 4     | done   |
| 93  | State Snapshot Comparison                                   | `state-snapshot-comparison`        | ui-patterns    | —                                  | Layerwake original | 4     | done   |
| 94  | Command Sequence Builder                                    | `command-sequence-builder`         | ui-patterns    | —                                  | Layerwake original | 4     | done   |
| 95  | Adaptive Detail Card                                        | `adaptive-detail-card`             | ui-patterns    | —                                  | Layerwake original | 4     | done   |
| 96  | Draft Branch Chooser                                        | `draft-branch-chooser`             | ui-patterns    | —                                  | Layerwake original | 4     | done   |
| 97  | Notification Rule Sandbox                                   | `notification-rule-sandbox`        | ui-patterns    | —                                  | Layerwake original | 4     | done   |
| 98  | Change Impact Preview                                       | `change-impact-preview`            | ui-patterns    | —                                  | Layerwake original | 4     | done   |
| 99  | Accessible Density Presets                                  | `accessible-density-presets`       | ui-patterns    | —                                  | Layerwake original | 4     | done   |
| 100 | Task Handoff Summary                                        | `task-handoff-summary`             | ui-patterns    | —                                  | Layerwake original | 4     | done   |
