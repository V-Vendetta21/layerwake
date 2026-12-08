// One meaningful browser check per React UI entry: run its primary
// interaction and assert the visible, accessible result.
// Used by scripts/react-ui-e2e.mjs.

export function uiHelpers(page, check) {
  const card = async (slug) => {
    const c = page.locator(`#${slug}`);
    await c.scrollIntoViewIfNeeded();
    await c.locator('.lw-mui').first().waitFor({ timeout: 10000 });
    return c;
  };
  const reset = async (c) => {
    await c.getByRole('button', { name: /^(Reset|Replay) / }).click();
    await c.locator('.lw-mui').first().waitFor({ timeout: 10000 });
  };
  const run = async (slug, name, fn) => {
    try {
      // Queries run inside the preview stage, away from the card's own tabs.
      const c = (await card(slug)).locator('.mgx-stage');
      const result = await fn(c);
      const [ok, detail] = Array.isArray(result) ? result : [result, ''];
      check(`${slug}: ${name}`, Boolean(ok), detail ?? '');
    } catch (error) {
      check(`${slug}: ${name}`, false, String(error.message).split('\n')[0]);
    } finally {
      // Leave no menu, popover or dialog open to block the next check.
      for (let i = 0; i < 3; i++) {
        if (
          !(await page.locator('.MuiModal-root:not(.MuiModal-hidden)').count())
        )
          break;
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
      }
    }
  };
  const status = (c) => c.getByRole('status').last().innerText();
  const wait = (ms) => page.waitForTimeout(ms);
  // MUI menus and listboxes render in a portal on <body>.
  const option = (name) => page.getByRole('option', { name });
  const listbox = () => page.getByRole('listbox');
  return { card, reset, run, status, wait, option, listbox };
}

/* ------------------------------------------------- batch 1: IDs 01–25 */
export async function uiBatchOne(page, check) {
  const { run, status, wait, option, listbox } = uiHelpers(page, check);

  await run(
    'grouped-result-picker',
    'groups results and picks one by keyboard',
    async (c) => {
      const field = c.getByRole('combobox');
      await field.fill('a');
      await listbox().waitFor();
      const headings = await listbox()
        .locator('.MuiListSubheader-root')
        .allInnerTexts();
      await field.press('ArrowDown');
      await field.press('ArrowDown');
      await field.press('ArrowDown');
      await field.press('ArrowDown');
      await field.press('Enter');
      const s = await status(c);
      return [
        headings.join(',') === 'Files,People,Projects' &&
          /Selected (person|file|project)/i.test(s),
        `${headings} / ${s.replace(/\n/g, ' ')}`,
      ];
    }
  );

  await run(
    'async-record-lookup',
    'shows only the newest answer, then recovers from an error',
    async (c) => {
      const field = c.getByRole('combobox');
      await field.pressSequentially('ke');
      await wait(320); // the slow request for "ke" is now in flight
      await field.pressSequentially('t');
      await wait(1400); // long enough for both to have answered
      const names = await listbox().getByRole('option').allInnerTexts();
      await field.fill('');
      await field.press('Escape'); // close the popup over the switch
      await listbox()
        .waitFor({ state: 'hidden' })
        .catch(() => {});
      await c
        .getByRole('switch', { name: 'Simulate a network failure' })
        .check();
      await field.pressSequentially('zz');
      const alert = c.getByRole('alert');
      await alert.waitFor({ timeout: 3000 });
      const said = await page
        .getByText('The search failed. Use Retry below.')
        .count();
      // Retry while still failing: it searches again and fails again.
      await field.press('Escape');
      await alert.getByRole('button', { name: 'Retry' }).click();
      const retried = await c
        .getByRole('progressbar', { name: 'Searching' })
        .waitFor({ timeout: 2000 })
        .then(
          () => true,
          () => false
        );
      await alert.waitFor({ timeout: 3000 });
      await field.press('Escape');
      await listbox()
        .waitFor({ state: 'hidden' })
        .catch(() => {});
      // Turning failures off searches again; the typed query is kept.
      await c
        .getByRole('switch', { name: 'Simulate a network failure' })
        .uncheck();
      await wait(1300);
      const recovered =
        (await c.getByRole('alert').count()) === 0 &&
        (await field.inputValue()) === 'zz';
      return [
        names.length === 1 &&
          /Gull Point/.test(names[0]) &&
          said === 1 &&
          retried &&
          recovered,
        `${names.join('|')} said=${said} retried=${retried} recovered=${recovered}`,
      ];
    }
  );

  await run(
    'create-or-select-field',
    'creates a new label once, and reuses an existing one',
    async (c) => {
      const field = c.getByRole('combobox');
      await field.fill('  Galley  ');
      await option(/Create “Galley”/).click();
      const dialog = page.getByRole('dialog', { name: 'Create a new label' });
      await dialog.getByRole('button', { name: 'Create label' }).click();
      await dialog.waitFor({ state: 'detached' });
      const after = await status(c);
      await field.fill('safety');
      const offersCreate = await page
        .getByRole('option', { name: /Create/ })
        .count();
      await page.keyboard.press('Escape');
      return [
        /Label: Galley · 4 labels/.test(after) && offersCreate === 0,
        `${after} create=${offersCreate}`,
      ];
    }
  );

  await run(
    'unit-aware-measurement-input',
    'converts the view, not the measurement',
    async (c) => {
      await c.getByRole('combobox', { name: 'Unit' }).click();
      await option('rem').click();
      const shown = await c.getByLabel('Padding').inputValue();
      const kept = await status(c);
      await c.getByLabel('Padding').fill('2');
      const changed = await status(c);
      await c.getByLabel('Padding').fill('x');
      const error = await c
        .getByText('Enter a number, such as 24 or 1.5.')
        .count();
      return [
        shown === '1.5' &&
          /24 px/.test(kept) &&
          /32 px/.test(changed) &&
          error === 1,
        `${shown} ${kept} ${changed}`,
      ];
    }
  );

  await run(
    'password-requirements-field',
    'updates the checklist and keeps focus and caret when shown',
    async (c) => {
      const input = c.getByLabel('New password');
      await input.fill('Harbor2027Tide');
      await input.press('ArrowLeft');
      await input.press('ArrowLeft');
      const before = await input.evaluate((el) => el.selectionStart);
      await c.getByRole('button', { name: 'Show password' }).click();
      // The caret is restored on the next frame, as a person would see it.
      await page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r))
          )
      );
      const after = await page.evaluate(() => ({
        type: document.activeElement?.getAttribute('type'),
        caret: document.activeElement?.selectionStart,
      }));
      const summary = await c.getByText(/requirements met/).innerText();
      return [
        summary === '5 of 5 requirements met' &&
          after.type === 'text' &&
          after.caret === before,
        `${summary} ${JSON.stringify(after)} ${before}`,
      ];
    }
  );

  await run(
    'quantity-stock-stepper',
    'stops at the stock and corrects typed overflow',
    async (c) => {
      const more = c.getByRole('button', { name: 'Increase quantity' });
      for (let i = 0; i < 6; i++)
        if (await more.isEnabled()) await more.click();
      const atMax =
        (await more.isDisabled()) && /\$241\.50/.test(await status(c));
      const field = c.getByLabel('Quantity', { exact: true });
      await field.fill('20');
      await field.press('Tab');
      const corrected =
        (await field.inputValue()) === '7' &&
        /Only 7 in stock/.test(await status(c));
      return [atMax && corrected, await status(c)];
    }
  );

  await run(
    'link-preview-input',
    'rejects a bad address, previews a known one, explains a missing preview',
    async (c) => {
      const field = c.getByLabel('Link to share');
      await field.fill('not a link');
      await c.getByRole('button', { name: 'Preview' }).click();
      const invalid = await c.getByText(/Enter a web address/).count();
      await field.fill('harbor.example/tides');
      await c.getByRole('button', { name: 'Preview' }).click();
      await c
        .getByText('Tide tables for the outer harbor')
        .waitFor({ timeout: 3000 });
      await field.fill('https://elsewhere.example');
      await c.getByRole('button', { name: 'Preview' }).click();
      await c
        .getByText(/No preview is available for elsewhere.example/)
        .waitFor({ timeout: 3000 });
      return invalid === 1;
    }
  );

  await run(
    'currency-amount-field',
    'parses the locale’s decimal mark and stores a number',
    async (c) => {
      await c.getByRole('combobox', { name: 'Currency' }).click();
      await option('Euro (de-DE)').click();
      const field = c.getByLabel('Mooring fee');
      await field.click();
      await field.fill('12,5');
      await field.press('Tab');
      const shown = await field.inputValue();
      const stored = await status(c);
      return [
        shown === '12,50' && /12\.5 EUR/.test(stored),
        `${shown} ${stored}`,
      ];
    }
  );

  await run(
    'recipient-entry-field',
    'adds a contact, rejects a bad address, accepts a typed one',
    async (c) => {
      const field = c.getByRole('combobox');
      await field.fill('ines');
      await option(/Ines Duarte/).click();
      await field.fill('not-an-address,');
      const error = await c.getByText(/isn’t a valid email address/).count();
      await field.fill('pat@crew.example,');
      const chips = await c.locator('.MuiChip-root').count();
      return [
        error === 1 && chips === 3 && /3 recipients/.test(await status(c)),
        `chips=${chips}`,
      ];
    }
  );

  await run(
    'bounded-multiline-composer',
    'counts down and posts the note locally',
    async (c) => {
      const box = c.getByLabel('Log entry');
      await box.fill('Wind backed west at noon.');
      const counter = await c.getByText('115 / 140').count();
      await box.press('Enter');
      const posted = await c
        .getByRole('list', { name: 'Posted notes' })
        .innerText();
      return [
        counter === 1 &&
          posted.includes('Wind backed west at noon.') &&
          (await box.inputValue()) === '',
        posted,
      ];
    }
  );

  await run(
    'hierarchical-selection-checklist',
    'shows mixed parents and selects a whole group',
    async (c) => {
      await c.getByRole('checkbox', { name: 'Oil level' }).check();
      const mixed = await c
        .getByRole('checkbox', { name: /Engine checks/ })
        .getAttribute('data-indeterminate');
      await c.getByRole('checkbox', { name: /Deck checks/ }).check();
      const s = await status(c);
      return [mixed === 'true' && /4 of 6 selected/.test(s), `${mixed} ${s}`];
    }
  );

  await run(
    'searchable-transfer-panel',
    'keeps hidden selections and moves them',
    async (c) => {
      const crew = c.getByRole('group', { name: 'Crew' });
      await crew.getByRole('checkbox', { name: 'Ada Okafor' }).click();
      await crew.getByRole('checkbox', { name: 'Tomas Berg' }).click();
      await crew.getByLabel('Search crew').fill('mei');
      const counted = await crew.getByText('2/7 selected (2 hidden)').count();
      await c.getByRole('button', { name: /Assign 2/ }).click();
      const s = await status(c);
      return [
        counted === 1 &&
          /Night watch: 3/.test(s) &&
          s.includes('Ada Okafor') &&
          s.includes('Tomas Berg'),
        s,
      ];
    }
  );

  await run(
    'filter-builder',
    'adds a rule and filters the table as you type',
    async (c) => {
      await c.getByRole('button', { name: 'Add rule' }).click();
      const rule = c.getByRole('group', { name: 'Rule 2' });
      await rule.getByRole('combobox', { name: 'Field' }).click();
      await option('Rig').click();
      await rule.getByLabel('Value').fill('sloop');
      const s = await status(c);
      return [
        /1 of 5 boats match/.test(s) &&
          (await c.getByRole('cell', { name: 'Cormorant' }).count()) === 1,
        s,
      ];
    }
  );

  await run(
    'faceted-filter-panel',
    'combines facets with live counts and clears a chip',
    async (c) => {
      await c.getByRole('checkbox', { name: /Northbay/ }).check();
      const one = await status(c);
      await c
        .locator('.MuiChip-root', { hasText: 'Rig: Sloop' })
        .locator('.MuiChip-deleteIcon')
        .click();
      const two = await status(c);
      return [/^1 boat$/.test(one) && /^2 boats$/.test(two), `${one} → ${two}`];
    }
  );

  await run(
    'saved-search-presets',
    'saves the current search and switches back to another',
    async (c) => {
      await c.getByRole('combobox', { name: 'Status' }).click();
      await option('Done').click();
      await c.getByRole('button', { name: 'Save current search' }).click();
      const dialog = page.getByRole('dialog', { name: 'Save this search' });
      await dialog.getByLabel('Name').fill('Finished');
      await dialog.getByRole('button', { name: 'Save' }).click();
      // Until a dialog has finished closing, MUI hides the rest of its stage.
      await dialog.waitFor({ state: 'detached' });
      const saved = await c
        .getByRole('button', { name: 'Saved: Finished' })
        .count();
      await c.getByRole('button', { name: 'Saved: Finished' }).click();
      await page.getByRole('menuitem', { name: 'Open work' }).click();
      const s = await status(c);
      return [
        saved === 1 && /2 tasks: Replace jib sheet, Order chart 2C/.test(s),
        s,
      ];
    }
  );

  await run(
    'dependent-select-fields',
    'clears an impossible subcategory and says why',
    async (c) => {
      await c.getByRole('combobox', { name: 'Part type' }).click();
      await option('Electrical').click();
      const note = await c.getByRole('status').first().innerText();
      return [
        /“Halyard” isn’t available for Electrical/.test(note) &&
          /incomplete/.test(await c.getByText(/Order:/).innerText()),
        note,
      ];
    }
  );

  await run(
    'preference-matrix',
    'arrow keys move within a row only',
    async (c) => {
      await c
        .getByRole('radio', { name: 'Crew messages: Daily digest' })
        .focus();
      await page.keyboard.press('ArrowRight');
      const s = await status(c);
      return [
        /Crew messages: Instant/.test(s) &&
          /Weather warnings: Instant/.test(s) &&
          /Maintenance due: Off/.test(s),
        s,
      ];
    }
  );

  await run(
    'card-choice-group',
    'a click anywhere on a card selects it',
    async (c) => {
      await c.getByText('Lossless, with source layers kept.').click();
      return [/Export with Archive/.test(await status(c)), await status(c)];
    }
  );

  await run(
    'selection-summary-tray',
    'summarises selections and runs one bulk action',
    async (c) => {
      for (const name of ['Dawn at anchor', 'Reefed main', 'Night watch'])
        await c.getByRole('checkbox', { name }).check();
      const tray = c.getByRole('region', { name: 'Selection' });
      await tray.getByText('3 selected').waitFor();
      await tray
        .locator('.MuiChip-root', { hasText: 'Reefed main' })
        .locator('.MuiChip-deleteIcon')
        .click();
      await tray.getByRole('button', { name: 'Archive 2' }).click();
      const alert = c.getByRole('alert');
      await alert.waitFor({ timeout: 3000 });
      const text = await alert.innerText();
      return [
        /Archived 2: Dawn at anchor, Night watch/.test(text) &&
          (await c.getByRole('checkbox').count()) === 4,
        text,
      ];
    }
  );

  await run(
    'preset-custom-value-selector',
    'resolves the same value across preset and custom',
    async (c) => {
      await c.getByRole('button', { name: 'Custom', exact: true }).click();
      const prefill = await c.getByLabel('Custom gap').inputValue();
      await c.getByLabel('Custom gap').fill('12');
      const custom = await status(c);
      await c.getByRole('button', { name: '8 px' }).click();
      const preset = await status(c);
      return [
        prefill === '16' && /12 px/.test(custom) && /8 px/.test(preset),
        `${prefill} ${custom} ${preset}`,
      ];
    }
  );

  await run('profile-editor', 'validates a draft and reverts it', async (c) => {
    await c.getByLabel('Email').fill('ada');
    const error = await c.getByText(/Enter an email address/).count();
    const dirty = await c.getByText('Unsaved changes').count();
    await c.getByRole('button', { name: 'Revert' }).click();
    const back = await c.getByLabel('Email').inputValue();
    return [
      error === 1 &&
        dirty === 1 &&
        back === 'ada@crew.example' &&
        (await c.getByText('All changes saved').count()) === 1,
      back,
    ];
  });

  await run(
    'editable-address-card',
    'checks the postal code for the chosen country',
    async (c) => {
      await c.getByRole('button', { name: 'Edit address' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByRole('combobox', { name: 'Country' }).click();
      await option('United States').click();
      await dialog.getByRole('button', { name: 'Save address' }).click();
      const error = await dialog
        .getByText(/Use the United States format/)
        .count();
      await dialog.getByLabel('Postal code').fill('02110');
      await dialog.getByRole('button', { name: 'Save address' }).click();
      await dialog.waitFor({ state: 'detached' });
      const text = await c.locator('address').innerText();
      return [
        error === 1 &&
          /02110 Harlingen/.test(text) &&
          /United States/.test(text),
        text.replace(/\n/g, ' '),
      ];
    }
  );

  await run(
    'repeatable-field-group',
    'adds a row with focus and removes one with stable ids',
    async (c) => {
      await c.getByRole('button', { name: 'Add link' }).click();
      const focused = await page.evaluate(() =>
        document.activeElement
          ?.closest('[role=group]')
          ?.getAttribute('aria-label')
      );
      await page.keyboard.type('Logbook');
      await c
        .getByRole('group', { name: 'Link 3' })
        .getByLabel('Address')
        .fill('https://log.example/book');
      await c.getByRole('button', { name: /Remove link 1/ }).click();
      const data = JSON.parse(await c.locator('pre').innerText());
      return [
        focused === 'Link 3' &&
          data.length === 2 &&
          data[0].id === 'r2' &&
          data[1].label === 'Logbook',
        JSON.stringify(data),
      ];
    }
  );

  await run(
    'inline-rename-row',
    'Escape restores the old name, Enter saves a new one',
    async (c) => {
      await c.getByRole('button', { name: 'Rename Crew roster' }).click();
      await c.getByLabel('Name', { exact: true }).fill('Changed');
      await page.keyboard.press('Escape');
      const kept = await c.getByText('Crew roster').count();
      const focusBack = await page.evaluate(() =>
        document.activeElement?.getAttribute('aria-label')
      );
      await c.getByRole('button', { name: 'Rename Crew roster' }).click();
      await c.getByLabel('Name', { exact: true }).fill('Night watch roster');
      await page.keyboard.press('Enter');
      const s = await status(c);
      return [
        kept === 1 &&
          focusBack === 'Rename Crew roster' &&
          /to “Night watch roster”/.test(s),
        `${focusBack} ${s}`,
      ];
    }
  );

  await run(
    'draft-apply-settings-panel',
    'marks a draft, disables dependents, and applies together',
    async (c) => {
      await c.getByRole('switch', { name: /Sync automatically/ }).uncheck();
      const interval = await c
        .getByRole('combobox', { name: 'Interval' })
        .getAttribute('aria-disabled');
      const pending = await c.getByText('1 unapplied change').count();
      await c.getByRole('button', { name: 'Apply' }).click();
      const applied = await c.locator('dl').innerText();
      return [
        interval === 'true' &&
          pending === 1 &&
          /Sync automatically\s+Off/.test(applied),
        applied.replace(/\n/g, ' '),
      ];
    }
  );
}

/* ------------------------------------------------- batch 2: IDs 26–50 */
export async function uiBatchTwo(page, check) {
  const { run, status, wait, option } = uiHelpers(page, check);
  const focusedText = () =>
    page.evaluate(
      () =>
        document.activeElement?.getAttribute('aria-label') ||
        document.activeElement?.textContent?.trim() ||
        document.activeElement?.id
    );

  await run(
    'error-summary-form',
    'lists every problem and each link focuses its field',
    async (c) => {
      await c.getByRole('button', { name: 'Register boat' }).click();
      const summary = c.getByRole('alert');
      await summary.getByText('Fix 3 problems to continue').waitFor();
      await wait(50);
      const summaryFocused = await summary.evaluate(
        (el) => el === document.activeElement
      );
      await summary.getByRole('link', { name: /Length overall/ }).click();
      const fieldFocused = await page.evaluate(
        () => document.activeElement?.id
      );
      return [
        summaryFocused && fieldFocused === 'esf-length',
        `${summaryFocused} ${fieldFocused}`,
      ];
    }
  );

  await run(
    'local-autosave-editor',
    'saves after a pause, fails visibly, and retries the newest draft',
    async (c) => {
      const box = c.getByLabel('Passage notes');
      await box.fill('Anchor at Gull Point if the wind backs west.');
      const pending = await c.getByRole('status').first().innerText();
      await c.getByText('Saved', { exact: true }).waitFor({ timeout: 4000 });
      await c.getByRole('switch', { name: 'Simulate failed saves' }).check();
      await box.fill('Anchor at Northbay instead.');
      await c.getByText('Not saved').waitFor({ timeout: 4000 });
      await c.getByRole('switch', { name: 'Simulate failed saves' }).uncheck();
      await c.getByRole('button', { name: 'Retry save' }).click();
      await c.getByText('Saved', { exact: true }).waitFor({ timeout: 4000 });
      const stored = await c.getByText(/Stored copy/).innerText();
      return [
        pending === 'Unsaved changes' && /Northbay instead/.test(stored),
        stored,
      ];
    }
  );

  await run(
    'permission-role-editor',
    'shows inherited permissions and reviews changes before applying',
    async (c) => {
      const inherited = c.getByRole('checkbox', {
        name: /Ada: View logs \(inherited from Crew\)/,
      });
      const locked =
        (await inherited.isChecked()) && (await inherited.isDisabled());
      await c.getByRole('combobox', { name: 'Tomas’s role' }).click();
      await option('Crew').click();
      await c.getByRole('checkbox', { name: 'Ada: Billing' }).check();
      await c.getByRole('button', { name: /Review changes/ }).click();
      const review = await c.getByRole('alert').innerText();
      await c.getByRole('button', { name: 'Apply changes' }).click();
      const s = await status(c);
      return [
        locked &&
          /Tomas: role Guest → Crew/.test(review) &&
          /Ada: gains “Billing”/.test(review) &&
          /Tomas \(Crew\)/.test(s) &&
          /Ada \(Crew \+ billing\)/.test(s),
        s,
      ];
    }
  );

  await run(
    'contact-preferences-form',
    'validates quiet hours and saves a readable summary',
    async (c) => {
      await c.getByRole('switch', { name: 'Quiet hours' }).check();
      await c.getByLabel('To').fill('22:00');
      const error = await c.getByText('Start and end must differ.').count();
      await c.getByLabel('To').fill('06:30');
      await c.getByRole('button', { name: 'Save preferences' }).click();
      const s = await status(c);
      return [
        error === 1 &&
          /Saved\. Email, Push for weather warnings, berth changes, quiet 22:00–06:30\./.test(
            s
          ),
        s,
      ];
    }
  );

  await run(
    'staged-import-wizard',
    'maps columns, flags bad rows, keeps choices on Back, imports the rest',
    async (c) => {
      await c.getByRole('button', { name: 'Map columns' }).click();
      await c.getByRole('button', { name: 'Review import' }).click();
      const s = await status(c);
      await c.getByRole('button', { name: 'Back' }).click();
      const kept = await c
        .getByRole('combobox', { name: 'Length comes from' })
        .innerText();
      await c.getByRole('button', { name: 'Review import' }).click();
      await c.getByRole('button', { name: 'Import 3 rows' }).click();
      const done = await c.getByRole('alert').innerText();
      return [
        /3 of 5 rows will import; 2 have problems/.test(s) &&
          /Length \(m\)/.test(kept) &&
          /Imported 3 vessels/.test(done),
        `${s} | ${kept}`,
      ];
    }
  );

  await run(
    'selectable-resource-grid',
    'keeps the selection across search and both views',
    async (c) => {
      await c.getByRole('checkbox', { name: /Harbor chart\.pdf/ }).click();
      await c.getByLabel('Search resources').fill('csv');
      const s = await status(c);
      await c.getByRole('button', { name: 'List view' }).click();
      const tide = await c
        .getByRole('checkbox', { name: /Tide tables\.csv/ })
        .getAttribute('aria-checked');
      await c.getByLabel('Search resources').fill('');
      const harbor = await c
        .getByRole('checkbox', { name: /Harbor chart\.pdf/ })
        .getAttribute('aria-checked');
      return [
        /2 selected · 2 of 6 shown/.test(s) &&
          tide === 'true' &&
          harbor === 'true',
        s,
      ];
    }
  );

  await run(
    'media-library-browser',
    'filters by type, inspects an item and fills the slot',
    async (c) => {
      await c.getByRole('tab', { name: 'Photos' }).click();
      const count = await c.getByRole('button', { name: /^Inspect / }).count();
      await c.getByRole('button', { name: 'Inspect Noon calm' }).click();
      const dialog = page.getByRole('dialog', { name: 'Noon calm' });
      const license = await dialog.getByText(/CC0/).count();
      await dialog.getByRole('button', { name: 'Use as cover image' }).click();
      const s = await c.getByRole('status').first().innerText();
      return [
        count === 2 &&
          license === 1 &&
          /Noon calm/.test(s) &&
          (await c
            .getByRole('img', { name: /dark sail on a pale/ })
            .count()) === 1,
        s,
      ];
    }
  );

  await run(
    'file-details-panel',
    'remembers the tab between files and returns focus on close',
    async (c) => {
      await c.getByRole('button', { name: /Harbor chart\.pdf/ }).click();
      const drawer = page.getByRole('dialog', {
        name: 'Harbor chart.pdf details',
      });
      await drawer.getByRole('tab', { name: 'Activity' }).click();
      await page.keyboard.press('Escape');
      await drawer.waitFor({ state: 'detached' });
      const back = await focusedText();
      await c.getByRole('button', { name: /Crew roster\.xlsx/ }).click();
      const second = page.getByRole('dialog', {
        name: 'Crew roster.xlsx details',
      });
      const activity = await second
        .getByText('Ines added the night watch')
        .count();
      await page.keyboard.press('Escape');
      return [/Harbor chart\.pdf/.test(back ?? '') && activity === 1, back];
    }
  );

  await run(
    'avatar-group-inspector',
    'opens everyone from +N, a person’s details, and restores focus',
    async (c) => {
      await c.getByRole('button', { name: 'Show all 6 crew' }).click();
      const panel = page.getByRole('dialog', { name: 'All crew' });
      await panel.getByRole('button', { name: /Mei Lin/ }).click();
      const role = await page
        .getByRole('dialog', { name: 'Mei Lin' })
        .getByText('Cook')
        .count();
      await page.keyboard.press('Escape');
      await page
        .getByRole('dialog', { name: 'Mei Lin' })
        .waitFor({ state: 'hidden' });
      return [
        role === 1 && (await focusedText()) === 'Show all 6 crew',
        await focusedText(),
      ];
    }
  );

  await run(
    'activity-feed',
    'filters by type and expands an event',
    async (c) => {
      await c.getByRole('button', { name: 'Edits', exact: true }).click();
      const s = await status(c);
      await c.getByRole('button', { name: /impeller change/ }).click();
      const detail = await c.getByText(/two cracked vanes/).isVisible();
      return [/2 of 4 events/.test(s) && detail, s];
    }
  );

  await run(
    'notification-center',
    'marks one and then all read, with counts and an empty state',
    async (c) => {
      await c.getByRole('button', { name: 'Notifications, 2 unread' }).click();
      const panel = page.getByRole('dialog', { name: 'Notifications' });
      await panel
        .getByRole('button', { name: 'Mark “Gale warning for tonight” read' })
        .click();
      const one = await panel.getByRole('tab', { name: 'Unread (1)' }).count();
      await panel.getByRole('button', { name: 'Mark all read' }).click();
      const empty = await panel.getByText('You’re all caught up.').count();
      // Focus stays inside the panel, so Escape still closes it.
      await page.keyboard.press('Escape');
      await panel.waitFor({ state: 'hidden' });
      return [
        one === 1 &&
          empty === 1 &&
          (await c.getByRole('button', { name: 'Notifications' }).count()) ===
            1,
        `${one} ${empty}`,
      ];
    }
  );

  await run(
    'expandable-description-list',
    'shows only changed values and expands one',
    async (c) => {
      await c.getByRole('switch', { name: /Only changed values/ }).check();
      const rows = await c.locator('dt').count();
      await c.getByRole('button', { name: 'More about engine' }).click();
      return [
        rows === 2 && (await c.getByText(/Repowered in 2026/).isVisible()),
        `rows=${rows}`,
      ];
    }
  );

  await run(
    'product-comparison-matrix',
    'marks differences and limits the comparison to three',
    async (c) => {
      await c.getByRole('checkbox', { name: 'Only show differences' }).check();
      const two = await c.locator('tbody tr').count();
      await c.getByRole('checkbox', { name: 'Petrel X' }).check();
      const three = await c.locator('tbody tr').count();
      const limited = await c
        .getByRole('checkbox', { name: 'Gannet' })
        .isDisabled();
      return [two === 2 && three === 4 && limited, `${two} → ${three}`];
    }
  );

  await run(
    'selectable-pricing-table',
    'shows explicit yearly prices and a simulated result',
    async (c) => {
      await c.getByRole('switch', { name: 'Bill yearly' }).check();
      const yearly =
        (await c.getByText('€240').count()) === 1 &&
        (await c.getByText(/€20 a month · saves €48/).count()) === 1;
      await c.getByRole('button', { name: 'Choose Club' }).click();
      const s = await status(c);
      return [yearly && /Club, billed yearly at €240/.test(s), s];
    }
  );

  await run(
    'search-result-list',
    'marks matches in excerpts and filters by type',
    async (c) => {
      await c.getByLabel('Search the logbook').fill('gull');
      const s = await status(c);
      const marks = await c.locator('mark').allInnerTexts();
      await c.getByRole('button', { name: 'Note', exact: true }).click();
      const filtered = await status(c);
      return [
        /2 results for “gull”/.test(s) &&
          marks.every((m) => m.toLowerCase() === 'gull') &&
          /1 result for “gull”/.test(filtered),
        `${s} | ${filtered}`,
      ];
    }
  );

  await run(
    'responsive-navigation-shell',
    'becomes a drawer when narrow and returns focus to the menu button',
    async (c) => {
      await c.getByRole('slider').focus();
      await page.keyboard.press('Home');
      await c.getByRole('button', { name: 'Open navigation' }).click();
      await c.getByRole('button', { name: 'Crew', exact: true }).click();
      await wait(400);
      const heading = await c
        .getByText('Ada, Ines and Tomas are aboard.')
        .count();
      return [
        heading === 1 && (await focusedText()) === 'Open navigation',
        await focusedText(),
      ];
    }
  );

  await run(
    'workspace-switcher',
    'filters the menu and switches the content',
    async (c) => {
      await c.getByRole('button', { name: /Switch workspace/ }).click();
      await page.getByLabel('Find a workspace').fill('har');
      const items = await page.getByRole('menuitem').allInnerTexts();
      await page.getByRole('menuitem', { name: /Harbor office/ }).click();
      const s = await status(c);
      return [
        items.length === 1 && /7 berth requests/.test(s),
        `${items.length} ${s}`,
      ];
    }
  );

  await run(
    'tabbed-document-workspace',
    'closing the active tab focuses its neighbour',
    async (c) => {
      await c.getByRole('button', { name: 'Close Passage plan' }).click();
      await wait(100);
      const focused = await page.evaluate(
        () =>
          document.activeElement?.getAttribute('role') +
          ':' +
          document.activeElement?.textContent?.trim()
      );
      const selected = await c.getByRole('tab', { selected: true }).innerText();
      await c.getByRole('button', { name: 'Open a document' }).first().click();
      await page.getByRole('menuitem', { name: 'Logbook' }).click();
      const now = await c.getByRole('tab', { selected: true }).innerText();
      return [
        /^tab:Crew roster/.test(focused) &&
          /Crew roster/.test(selected) &&
          /Logbook/.test(now),
        `${focused} → ${now}`,
      ];
    }
  );

  await run(
    'searchable-section-navigator',
    'opens the path to matches and selects one',
    async (c) => {
      await c.getByLabel('Filter sections').fill('tid');
      const shown = await c
        .getByRole('navigation', { name: 'Sections' })
        .getByRole('button')
        .allInnerTexts();
      await c.getByRole('button', { name: 'Tidal gates' }).click();
      const s = await status(c);
      return [
        shown.join(',') === 'Planning,Tides and currents,Tidal gates' &&
          /Tidal gates/.test(s),
        shown.join(','),
      ];
    }
  );

  await run(
    'mobile-action-navigation',
    'keeps each area’s state while switching',
    async (c) => {
      await c.getByRole('button', { name: 'Chat, 3 new' }).click();
      await c.getByLabel('Message the crew').fill('Leaving at six');
      await c.getByRole('button', { name: 'Map' }).click();
      const map = await c.getByText(/Next waypoint/).isVisible();
      await c.getByRole('button', { name: 'Chat, 3 new' }).click();
      return [
        map &&
          (await c.getByLabel('Message the crew').inputValue()) ===
            'Leaving at six',
        'kept',
      ];
    }
  );

  await run(
    'field-conflict-resolver',
    'chooses per field and saves the merged record',
    async (c) => {
      const save = c.getByRole('button', { name: 'Save merged version' });
      const blocked = await save.isDisabled();
      await c
        .getByRole('radiogroup', { name: /Departure/ })
        .getByText('Sat 07:30')
        .click();
      await c
        .getByRole('radiogroup', { name: /First anchorage/ })
        .getByText('Gull Point')
        .click();
      await save.click();
      const s = await status(c);
      return [
        blocked && /departs Sat 07:30, first anchorage Gull Point/.test(s),
        s,
      ];
    }
  );

  await run(
    'resource-breadcrumb-navigator',
    'jumps to a sibling folder and back up the path',
    async (c) => {
      await c
        .getByRole('button', { name: 'Folders next to Autumn passage' })
        .click();
      await page.getByRole('menuitem', { name: 'Spring shakedown' }).click();
      const list = await c
        .getByRole('list', { name: 'Contents of Spring shakedown' })
        .innerText();
      await c.getByRole('button', { name: 'Boat files' }).click();
      const top = await c
        .getByRole('list', { name: 'Contents of Boat files' })
        .innerText();
      return [
        /Checklist\.pdf/.test(list) && /Manuals/.test(top),
        top.replace(/\n/g, ' '),
      ];
    }
  );

  await run(
    'accessible-shortcut-help',
    'opens with “?”, searches, and restores focus',
    async (c) => {
      await c.locator('[data-shortcut-scope]').focus();
      await page.keyboard.press('?');
      const dialog = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
      await dialog.getByLabel('Search shortcuts').fill('log');
      const s = await dialog.getByRole('status').innerText();
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'detached' });
      const back = await page.evaluate(() =>
        document.activeElement?.hasAttribute('data-shortcut-scope')
      );
      return [/2 of 5 shortcuts/.test(s) && back, s];
    }
  );

  await run(
    'navigation-rail-details',
    'keeps the area and page when the rail expands',
    async (c) => {
      await c.getByRole('button', { name: 'Boat' }).click();
      await c.getByRole('button', { name: 'Inventory' }).click();
      await c.getByRole('button', { name: 'Expand navigation' }).click();
      const label = await c
        .getByRole('navigation', { name: 'Areas' })
        .getByText('Boat')
        .count();
      return [
        label === 1 && /Inventory/.test(await status(c)),
        await status(c),
      ];
    }
  );

  await run(
    'contextual-speed-dial',
    'shows labelled actions and fills the preview',
    async (c) => {
      await c.getByRole('button', { name: 'Create' }).click();
      const labels = await c
        .locator('.MuiSpeedDialAction-staticTooltipLabel')
        .allInnerTexts();
      await c.getByRole('menuitem', { name: 'Waypoint' }).click();
      const s = await status(c);
      return [
        labels.includes('Waypoint') && /New waypoint/.test(s),
        `${labels} ${s}`,
      ];
    }
  );
}

/* ------------------------------------------------- batch 3: IDs 51–75 */
export async function uiBatchThree(page, check) {
  const { run, status, wait, option } = uiHelpers(page, check);
  const said = (c, re, timeout = 4000) =>
    c
      .getByRole('status')
      .filter({ hasText: re })
      .last()
      .waitFor({ timeout })
      .then(
        () => true,
        () => false
      );

  await run(
    'async-confirmation-dialog',
    'ignores a double click, fails visibly, then succeeds',
    async (c) => {
      await c.getByRole('button', { name: 'Archive 2025 logbook' }).click();
      const dialog = page.getByRole('dialog', {
        name: 'Archive the 2025 logbook?',
      });
      await dialog.getByRole('button', { name: 'Archive' }).dblclick();
      await dialog.getByText(/didn’t respond/).waitFor({ timeout: 4000 });
      await dialog.getByRole('button', { name: 'Cancel' }).click();
      await dialog.waitFor({ state: 'detached' });
      const once = /Requests sent: 1\./.test(await status(c));
      await c.getByRole('switch', { name: 'Simulate a failure' }).uncheck();
      await c.getByRole('button', { name: 'Archive 2025 logbook' }).click();
      await dialog.getByRole('button', { name: 'Archive' }).click();
      await dialog.waitFor({ state: 'detached', timeout: 4000 });
      const s = await status(c);
      return [once && /is archived\. Requests sent: 2\./.test(s), s];
    }
  );

  await run(
    'unsaved-changes-dialog',
    'keep editing keeps the draft; save and leave saves it',
    async (c) => {
      await c.getByLabel('Passage notes').fill('Reef before the headland.');
      await c.getByRole('tab', { name: 'Crew' }).click();
      const dialog = page.getByRole('dialog', {
        name: 'Save changes before leaving?',
      });
      await dialog.getByRole('button', { name: 'Keep editing' }).click();
      await dialog.waitFor({ state: 'detached' });
      const kept = await c.getByLabel('Passage notes').inputValue();
      await c.getByRole('tab', { name: 'Crew' }).click();
      await dialog.getByRole('button', { name: 'Save and leave' }).click();
      await dialog.waitFor({ state: 'detached' });
      const s = await status(c);
      return [
        kept === 'Reef before the headland.' &&
          /“Reef before the headland\.”/.test(s) &&
          (await c.getByText('Ada, Ines and Tomas.').count()) === 1,
        s,
      ];
    }
  );

  await run(
    'reversible-bulk-action',
    'undo restores exactly the rows the action changed',
    async (c) => {
      await c.getByRole('checkbox', { name: 'Cormorant' }).check();
      await c.getByRole('checkbox', { name: 'Halyard' }).check();
      await c.getByRole('button', { name: /^Approve/ }).click();
      await c.getByText('Approve: 2 requests').waitFor();
      const applied = (
        await c.locator('tbody tr td:last-child').allInnerTexts()
      ).join(',');
      await c.getByRole('button', { name: 'Undo' }).click();
      const statuses = (
        await c.locator('tbody tr td:last-child').allInnerTexts()
      ).join(',');
      return [
        applied === 'Approved,Approved,Approved,Waiting' &&
          statuses === 'Waiting,Approved,Waiting,Waiting',
        `${applied} → ${statuses}`,
      ];
    }
  );

  await run(
    'retryable-content-boundary',
    'fails, retries in the same panel, and shows the content',
    async (c) => {
      const panel = c.getByRole('region', { name: 'Inshore forecast' });
      const before = (await panel.boundingBox()).height;
      await panel
        .getByRole('button', { name: 'Retry' })
        .click({ timeout: 4000 });
      await panel.getByText('Wind W 15–20 kn').waitFor({ timeout: 4000 });
      const after = (await panel.boundingBox()).height;
      return [Math.abs(after - before) < 40, `${before} → ${after}`];
    }
  );

  await run(
    'empty-results-recovery',
    'tells no matches from an empty list and offers the right fix',
    async (c) => {
      const first = await status(c);
      await c.getByRole('button', { name: 'Clear search' }).click();
      const listed = await c.getByRole('listitem').count();
      await c.getByRole('button', { name: 'Empty the list (to test)' }).click();
      const empty = await status(c);
      await c.getByRole('button', { name: 'Add a kit item' }).click();
      return [
        /3 kit items exist, but none match “chain”/.test(first) &&
          listed === 3 &&
          /No kit items yet/.test(empty) &&
          (await c.getByRole('listitem').count()) === 1,
        `${first} | ${empty}`,
      ];
    }
  );

  await run(
    'scheduled-notice-banner',
    'snoozes until a time, comes back, and dismisses for good',
    async (c) => {
      await c.getByRole('button', { name: 'Remind me in an hour' }).click();
      const snoozed = await status(c);
      await c.getByRole('button', { name: 'Advance clock 1 hour' }).click();
      await c
        .getByRole('region', { name: 'Harbor maintenance on Sunday' })
        .waitFor();
      await c.getByRole('button', { name: 'Dismiss' }).click();
      await c.getByRole('button', { name: 'Advance clock 1 hour' }).click();
      const s = await status(c);
      return [
        /Snoozed until 10:00/.test(snoozed) &&
          /Dismissed for good/.test(s) &&
          (await c
            .getByRole('region', { name: 'Harbor maintenance on Sunday' })
            .count()) === 0,
        `${snoozed} | ${s}`,
      ];
    }
  );

  await run(
    'status-history-popover',
    'shows the history and records the next transition',
    async (c) => {
      await c
        .getByRole('button', { name: 'Booking: Approved. Show history' })
        .click();
      const dialog = page.getByRole('dialog', { name: 'Booking history' });
      const items = await dialog.getByRole('listitem').count();
      await dialog.getByRole('button', { name: 'Paid' }).click();
      const latest = await dialog.getByRole('listitem').first().innerText();
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'detached' });
      return [
        items === 2 &&
          /Approved → Paid/.test(latest) &&
          /3 status changes/.test(await status(c)) &&
          (await c.getByRole('button', { name: /Booking: Paid/ }).count()) ===
            1,
        latest,
      ];
    }
  );

  await run(
    'session-expiry-warning',
    'warns with a countdown and extends the session',
    async (c) => {
      await c
        .getByRole('button', { name: 'Start the simulated session' })
        .click();
      const dialog = page.getByRole('dialog', {
        name: 'Your session is about to end',
      });
      await dialog.waitFor({ timeout: 8000 });
      await wait(200);
      const focused = await page.evaluate(
        () => document.activeElement?.textContent
      );
      await dialog.getByRole('button', { name: 'Stay signed in' }).click();
      await dialog.waitFor({ state: 'detached' });
      const s = await status(c);
      return [
        focused === 'Stay signed in' &&
          /Signed in \(simulated\), (10|9) min left/.test(s) &&
          (await c.getByLabel('Draft log entry').inputValue()) ===
            'Anchor at Gull Point',
        `${focused} ${s}`,
      ];
    }
  );

  await run(
    'guided-feature-tour',
    'steps through targets, moves focus, and finishes',
    async (c) => {
      await c.getByRole('button', { name: 'Start the tour' }).click();
      const step1 = page.getByRole('dialog', { name: 'Search everything' });
      await step1.waitFor();
      await wait(100);
      const focused = await step1.evaluate(
        (el) => el === document.activeElement
      );
      const marked = await c.locator('[data-tour-target]').count();
      await step1.getByRole('button', { name: 'Next' }).click();
      await page
        .getByRole('dialog', { name: 'Add an entry' })
        .getByRole('button', { name: 'Back' })
        .click();
      await page
        .getByRole('dialog', { name: 'Search everything' })
        .getByRole('button', { name: 'Next' })
        .click();
      await page
        .getByRole('dialog', { name: 'Add an entry' })
        .getByRole('button', { name: 'Next' })
        .click();
      await page
        .getByRole('dialog', { name: 'Share with the crew' })
        .getByRole('button', { name: 'Done' })
        .click();
      return [
        focused && marked === 1 && /Tour finished/.test(await status(c)),
        `${focused} ${marked}`,
      ];
    }
  );

  await run(
    'keyboard-help-tooltip',
    'shows a tooltip on keyboard focus and a panel on press',
    async (c) => {
      await c.getByLabel('Safe depth (m)').focus();
      await page.keyboard.press('Tab');
      const help = c.getByRole('button', { name: 'Help: safe depth' });
      const onHelp = await help.evaluate((el) => el === document.activeElement);
      const tip = await page
        .getByRole('tooltip')
        .filter({ hasText: 'Minimum water under the keel.' })
        .waitFor({ timeout: 3000 })
        .then(
          () => true,
          () => false
        );
      await page.keyboard.press('Enter');
      const note = await c
        .getByRole('note', { name: 'About safe depth' })
        .isVisible();
      return [
        onHelp &&
          tip &&
          note &&
          (await help.getAttribute('aria-expanded')) === 'true',
        `${onHelp} ${tip} ${note}`,
      ];
    }
  );

  await run(
    'searchable-records-grid',
    'searches, sorts and keeps a selection',
    async (c) => {
      await c.getByRole('searchbox').fill('sloop');
      await wait(500);
      const rows = await c.locator('.MuiDataGrid-row').count();
      await c.getByRole('columnheader', { name: 'Length (m)' }).click();
      await c.getByRole('checkbox', { name: 'Select row' }).first().check();
      await c.getByRole('checkbox', { name: 'Select row' }).nth(1).check();
      await c.getByRole('searchbox').fill('');
      await wait(400);
      const s = await status(c);
      return [rows === 3 && /^2 selected: /.test(s), `${rows} rows; ${s}`];
    }
  );

  await run(
    'editable-inventory-grid',
    'rejects an invalid edit, then saves a valid one',
    async (c) => {
      await c.getByRole('button', { name: 'Edit Flares' }).click();
      const qty = c.locator('.MuiDataGrid-row--editing input[type=number]');
      await qty.fill('-1');
      await c.getByRole('button', { name: 'Save Flares' }).click();
      await c
        .getByText(/Not saved\. Quantity must be a whole number/)
        .waitFor({ timeout: 3000 });
      const stillEditing = await qty.count();
      await qty.fill('7');
      await c.getByRole('button', { name: 'Save Flares' }).click();
      await c.getByText('Saved Flares: 7.').waitFor({ timeout: 3000 });
      const stored = await c.getByText(/^Stored:/).innerText();
      return [stillEditing === 1 && /Flares ×7/.test(stored), stored];
    }
  );

  await run(
    'detail-expansion-table',
    'opens a row’s detail labelled by that row',
    async (c) => {
      await c
        .getByRole('button', {
          name: 'Show details for Gull Point to Northbay',
        })
        .click();
      const region = c.getByRole('region', {
        name: 'Details for Gull Point to Northbay',
      });
      return [
        (await region.isVisible()) &&
          /visitor mooring/.test(await region.innerText()),
        'opened',
      ];
    }
  );

  await run(
    'density-columns-toolbar',
    'changes density and columns, then resets',
    async (c) => {
      await c.getByRole('button', { name: 'Compact' }).click();
      await c.getByRole('checkbox', { name: 'Skipper' }).uncheck();
      const table = c.getByRole('table', { name: 'Berth list' });
      const compact = (await table.getAttribute('data-density')) === 'compact';
      const hidden =
        (await table.getByRole('columnheader', { name: 'Skipper' }).count()) ===
        0;
      await c.getByRole('button', { name: 'Reset' }).click();
      return [
        compact &&
          hidden &&
          (await table
            .getByRole('columnheader', { name: 'Skipper' })
            .count()) === 1 &&
          (await table.getAttribute('data-density')) === 'standard',
        'reset',
      ];
    }
  );

  await run(
    'kpi-sparkline-card',
    'changes period and reveals the exact values',
    async (c) => {
      const week = await status(c);
      await c.getByRole('button', { name: 'month' }).click();
      const month = await status(c);
      await c.getByRole('button', { name: 'Show daily values' }).click();
      const count = await c
        .getByRole('list', { name: 'Daily distance sailed' })
        .getByRole('listitem')
        .count();
      return [
        week !== month && /than the previous month/.test(month) && count === 30,
        `${week} | ${month}`,
      ];
    }
  );

  await run(
    'selectable-donut-breakdown',
    'list and chart select the same category',
    async (c) => {
      await c.getByRole('button', { name: /^Gear/ }).click();
      const fromList = await status(c);
      // The chart is aria-hidden (the list is the accessible way in), so
      // click its first arc by class to check the pointer path too.
      await c.locator('.MuiPieChart-arc').first().dispatchEvent('click');
      const fromChart = await status(c);
      return [
        /Gear: 880 EUR of 3490 \(25%\)/.test(fromList) &&
          /^Berthing: 1450 EUR/.test(fromChart) &&
          (await c
            .getByRole('button', { name: /^Berthing/ })
            .getAttribute('aria-pressed')) === 'true',
        `${fromList} | ${fromChart}`,
      ];
    }
  );

  await run(
    'distribution-explorer',
    'recomputes bins and the count table',
    async (c) => {
      const before = await c.locator('tbody tr').count();
      await c.getByRole('combobox', { name: 'Bin width (kn)' }).click();
      await option('5').click();
      const after = await c.locator('tbody tr').count();
      const counts = (
        await c.locator('tbody td:last-child').allInnerTexts()
      ).map(Number);
      return [
        before === 8 && after === 4 && counts.reduce((a, b) => a + b, 0) === 16,
        `${before} → ${after} ${counts}`,
      ];
    }
  );

  await run(
    'metric-relationship-plot',
    'replots and describes a new relationship',
    async (c) => {
      await c.getByRole('combobox', { name: 'Up (y)' }).click();
      await option('Fuel used').click();
      const s = await status(c);
      return [
        /Strong negative relationship \(r = -0\.9\d\)/.test(s) &&
          (await c
            .getByRole('columnheader', { name: 'Fuel used (l)' })
            .count()) === 1,
        s,
      ];
    }
  );

  await run(
    'goal-forecast-panel',
    'handles a zero target and forecasts a real one',
    async (c) => {
      await c.getByLabel('Target (nm)').fill('0');
      const zero = await status(c);
      await c.getByLabel('Target (nm)').fill('500');
      const real = await status(c);
      return [
        /Set a target above zero/.test(zero) &&
          /340 of 500 nm \(68%\)\. At 60 a week, the target is about 3 weeks away\./.test(
            real
          ),
        `${zero} | ${real}`,
      ];
    }
  );

  await run(
    'time-series-comparison',
    'legend, period and summary stay in step',
    async (c) => {
      await c.getByRole('checkbox', { name: /Halyard/ }).uncheck();
      await c.getByRole('button', { name: '12 months' }).click();
      const rows = await c.locator('tbody tr').allInnerTexts();
      const header = await c
        .getByRole('columnheader', { name: /Latest/ })
        .innerText();
      return [
        rows.length === 2 &&
          !rows.join().includes('Halyard') &&
          /Dec/.test(header) &&
          /Cormorant\s+0 nm\s+126\.7 nm\s+1520 nm/.test(rows[0]),
        rows.join(' | '),
      ];
    }
  );

  await run(
    'availability-date-picker',
    'disables unavailable days and shows the chosen one in words',
    async (c) => {
      await c.getByRole('button', { name: /Choose date/ }).click();
      const grid = page.getByRole('grid');
      await grid.waitFor();
      const booked = await grid
        .getByRole('gridcell', { name: '15', exact: true })
        .isDisabled();
      const sunday = await grid
        .getByRole('gridcell', { name: '10', exact: true })
        .isDisabled();
      await grid.getByRole('gridcell', { name: '12', exact: true }).click();
      const s = await status(c);
      return [booked && sunday && /Chosen: Tuesday 12 January 2027/.test(s), s];
    }
  );

  await run(
    'appointment-time-picker',
    'explains out-of-hours times and accepts a free slot',
    async (c) => {
      const hours = c.getByRole('spinbutton', { name: 'Hours' });
      await hours.click();
      await page.keyboard.type('18');
      const late = await c
        .getByText(/Choose a time between 09:00 and 17:00/)
        .waitFor({ timeout: 3000 })
        .then(
          () => true,
          () => false
        );
      await hours.click();
      await page.keyboard.type('15');
      await page.keyboard.type('30');
      const ok = await said(c, /Booked for 15:30/);
      return [late && ok, await status(c)];
    }
  );

  await run(
    'publication-date-time',
    'shows the time in its zone and in UTC',
    async (c) => {
      await c.getByRole('spinbutton', { name: 'Hours' }).click();
      await page.keyboard.type('11');
      const ok = await said(
        c,
        /Publishes Tue 12 Jan 2027, 11:00 CET \(10:00 UTC\)/
      );
      return [ok, await status(c)];
    }
  );

  await run(
    'start-end-date-fields',
    'flags an end before the start and shows the length',
    async (c) => {
      const nights = await status(c);
      const day = c
        .getByRole('group', { name: 'Charter starts' })
        .getByRole('spinbutton', { name: 'Day' });
      await day.click();
      await page.keyboard.type('25');
      const flagged = await c
        .getByText('The end date is before the start date.')
        .waitFor({ timeout: 3000 })
        .then(
          () => true,
          () => false
        );
      await day.click();
      await page.keyboard.type('15');
      const fixed = await said(c, /4 nights: 15 Jun/);
      return [
        /7 nights: 12 Jun to 19 Jun 2027/.test(nights) && flagged && fixed,
        `${nights} | ${await status(c)}`,
      ];
    }
  );

  await run(
    'recurrence-rule-editor',
    'previews the next dates as the rule changes',
    async (c) => {
      await c.getByRole('checkbox', { name: 'Sat' }).check();
      const dates = await c
        .getByRole('status')
        .getByRole('listitem')
        .allInnerTexts();
      await c.getByRole('combobox', { name: 'Ends' }).click();
      await option('On a date').click();
      await c.getByLabel('Last date').fill('2027-01-08');
      const until = await c.getByRole('status').getByRole('listitem').count();
      return [
        /^Sat,? 9 Jan 2027$/.test(dates[2]) &&
          dates.length === 5 &&
          until === 2,
        `${dates.join(', ')} | until=${until}`,
      ];
    }
  );
}

/* ------------------------------------------------- batch 4: IDs 76–100 */
export async function uiBatchFour(page, check) {
  const { run, status, wait, option } = uiHelpers(page, check);
  const said = (c, re, timeout = 4000) =>
    c
      .getByRole('status')
      .filter({ hasText: re })
      .last()
      .waitFor({ timeout })
      .then(
        () => true,
        () => false
      );

  await run(
    'timezone-comparison-picker',
    'adds a place and shows its local time',
    async (c) => {
      await c.getByRole('combobox', { name: 'Places' }).click();
      await option('Tokyo').click();
      await page.keyboard.press('Escape');
      const tokyo = await c
        .getByRole('list', { name: 'Local times' })
        .getByRole('listitem')
        .filter({ hasText: 'Tokyo' })
        .innerText();
      const s = await status(c);
      // 15:00 in Amsterdam (CET) on 12 Jan 2027 is 23:00 in Tokyo and
      // 10:00 in Halifax.
      return [
        /23:00/.test(tokyo) &&
          /Outside working hours/.test(tokyo) &&
          /for 2 of 3 places/.test(s),
        `${tokyo.replace(/\n/g, ' ')} | ${s}`,
      ];
    }
  );

  await run(
    'resource-tree-browser',
    'opens folders by keyboard and shows the chosen file',
    async (c) => {
      const tree = c.getByRole('tree', { name: 'Club documents' });
      await tree.getByRole('treeitem', { name: 'Cormorant' }).click();
      await page.keyboard.press('ArrowRight');
      await tree.getByRole('treeitem', { name: 'Engine' }).click();
      await page.keyboard.press('ArrowRight');
      await tree.getByRole('treeitem', { name: 'Impeller log.pdf' }).click();
      const s = await status(c);
      return [
        /Boats.*Cormorant.*Engine.*Impeller log\.pdf/s.test(s) &&
          /PDF, 240 KB/.test(s),
        s.replace(/\n/g, ' '),
      ];
    }
  );

  await run(
    'searchable-taxonomy-picker',
    'search narrows the tree and keeps earlier ticks',
    async (c) => {
      await c.getByRole('searchbox').fill('jack');
      const tree = c.getByRole('tree');
      const items = await tree.getByRole('treeitem').allInnerTexts();
      // The tree item carries aria-checked; Space toggles it (the
      // checkbox inside is decorative).
      await tree.getByRole('treeitem', { name: 'Life jackets' }).click();
      await page.keyboard.press('Space');
      const checked = await tree
        .getByRole('treeitem', { name: 'Life jackets' })
        .getAttribute('aria-checked');
      await c.getByRole('searchbox').fill('');
      const s = await status(c);
      return [
        items.length === 2 &&
          checked === 'true' &&
          /2 selected/.test(s) &&
          /Flares/.test(s) &&
          /Life jackets/.test(s),
        `${items.join('/')} | ${s.replace(/\n/g, ' ')}`,
      ];
    }
  );

  await run(
    'weekly-availability-editor',
    'copies hours and flags an end before the start',
    async (c) => {
      const before = await status(c);
      await c.getByRole('button', { name: 'Copy Monday to weekdays' }).click();
      const copied = await status(c);
      await c
        .getByRole('group', { name: 'Tuesday' })
        .getByLabel('To')
        .fill('08:00');
      const flagged = await c
        .getByRole('group', { name: 'Tuesday' })
        .getByText('Ends before it starts.')
        .count();
      const after = await status(c);
      return [
        /3 days, 18 hours/.test(before) &&
          /6 days, 44 hours/.test(copied) &&
          flagged === 1 &&
          /1 day needs fixing/.test(after),
        `${before} | ${copied} | ${after}`,
      ];
    }
  );

  await run(
    'milestone-date-planner',
    'flags a milestone dated before the previous one',
    async (c) => {
      const ok = await status(c);
      const day = c
        .getByRole('group', { name: 'Launch date' })
        .getByRole('spinbutton', { name: 'Month' });
      await day.click();
      await page.keyboard.type('02');
      const flagged = await c
        .getByText('Falls before “Antifouling”.')
        .waitFor({ timeout: 3000 })
        .then(
          () => true,
          () => false
        );
      const s = await status(c);
      return [
        /3 milestones over 33 days, ending 3 Apr 2027/.test(ok) &&
          flagged &&
          /1 milestone needs a new date/.test(s),
        `${ok} | ${s}`,
      ];
    }
  );

  await run(
    'responsive-copy-stress-test',
    'finds overflow, then fixes it by breaking words',
    async (c) => {
      await c.getByRole('combobox', { name: 'Copy' }).click();
      await option('Unbroken link').click();
      const slider = c.getByRole('slider');
      await slider.focus();
      await page.keyboard.press('Home');
      const over = await status(c);
      await c.getByRole('switch', { name: 'Break long words' }).check();
      const fixed = await status(c);
      return [
        /Body overflows by \d+ px/.test(over) &&
          /No overflow at 200 px/.test(fixed),
        `${over} | ${fixed}`,
      ];
    }
  );

  await run(
    'theme-contrast-inspector',
    'rates a custom pair against WCAG levels',
    async (c) => {
      await c.getByLabel('Text hex').fill('#777777');
      await c.getByLabel('Background hex').fill('#ffffff');
      const s = await status(c);
      const chips = await c.locator('.MuiChip-label').allInnerTexts();
      return [
        /^4\.47:1, only for large text/.test(s) &&
          chips.includes('AA normal text: fail') &&
          chips.includes('AA large text: pass'),
        `${s} | ${chips}`,
      ];
    }
  );

  await run(
    'spacing-relationship-editor',
    'warns when related items are as far apart as groups',
    async (c) => {
      const good = await status(c);
      await c.getByLabel('Related (units)').fill('6');
      const bad = await status(c);
      await c.getByRole('button', { name: '8 px grid' }).click();
      const css = await c.locator('pre').innerText();
      return [
        /Grouping reads clearly: 8 px within groups, 24 px between them/.test(
          good
        ) &&
          /grouping is lost/.test(bad) &&
          /--space-related: 48px/.test(css),
        `${good} | ${bad}`,
      ];
    }
  );

  await run(
    'type-scale-workbench',
    'recomputes the scale and warns about tiny text',
    async (c) => {
      await c.getByRole('combobox', { name: 'Ratio' }).click();
      await option('Perfect fourth (1.333)').click();
      const h1 = await c.getByRole('row', { name: /^Heading 1/ }).innerText();
      await c.getByLabel('Base size (px)').fill('12');
      const s = await status(c);
      return [
        /50\.5/.test(h1) && /Small text is 9 px, under 12 px/.test(s),
        `${h1.replace(/\s+/g, ' ')} | ${s}`,
      ];
    }
  );

  await run(
    'interaction-state-matrix',
    'explains the chosen state',
    async (c) => {
      await c.getByRole('button', { name: 'outlined, disabled' }).click();
      const s = await status(c);
      return [
        /outlined, disabled:/i.test(s) &&
          /Skipped by Tab/.test(s) &&
          (await c
            .getByRole('button', { name: 'outlined, disabled' })
            .getAttribute('aria-pressed')) === 'true',
        s,
      ];
    }
  );

  await run(
    'animation-curve-comparator',
    'describes the overshoot and plays both curves',
    async (c) => {
      await c.getByRole('combobox', { name: 'Curve B' }).click();
      await option('Back out').click();
      const s = await status(c);
      await c.getByRole('button', { name: 'Play both' }).click();
      const played = await said(
        c,
        /Played both at 600 ms|Reduced motion is on/
      );
      return [
        /Back out:.*overshoots by \d+%/.test(s) && played,
        s.replace(/\n/g, ' '),
      ];
    }
  );

  await run(
    'motion-preference-preview',
    'shows the reduced alternative and can drop animation',
    async (c) => {
      await c.getByRole('button', { name: 'Play both' }).click();
      await c
        .getByRole('switch', { name: 'Reduced means no animation' })
        .check();
      const s = await status(c);
      return [
        /Full motion slides up 24 px/.test(s) &&
          /Reduced motion appears instantly/.test(s) &&
          /Your system: no preference\. Played both\./.test(s),
        s.replace(/\n/g, ' '),
      ];
    }
  );

  await run(
    'component-dependency-viewer',
    'shows how far a change reaches',
    async (c) => {
      await c
        .getByRole('button', { name: /^Icon\b/ })
        .first()
        .click();
      const s = await status(c);
      return [
        /Icon uses 0 components \(0 directly\)\. Changing it reaches 9 others\./.test(
          s
        ),
        s,
      ];
    }
  );

  await run(
    'design-token-change-review',
    'counts decisions and flags a contrast regression',
    async (c) => {
      await c
        .getByRole('group', { name: 'Decision for color.text.muted' })
        .getByRole('button', { name: 'Accept' })
        .click();
      await c
        .getByRole('group', { name: 'Decision for radius.control' })
        .getByRole('button', { name: 'Reject' })
        .click();
      const s = await status(c);
      return [
        /1 accepted, 1 rejected, 2 to review\. 1 accepted change breaks text contrast\./.test(
          s
        ),
        s,
      ];
    }
  );

  await run(
    'responsive-slot-composer',
    'hiding a slot gives its room to main',
    async (c) => {
      await c.getByRole('button', { name: 'Desktop' }).click();
      await c.getByRole('checkbox', { name: 'aside' }).uncheck();
      const s = await status(c);
      const css = await c.getByLabel('Generated CSS').innerText();
      return [
        /Desktop: 3 columns, areas .*“nav main main”/.test(s) &&
          /"nav main main"/.test(css),
        s,
      ];
    }
  );

  await run(
    'action-receipt-drawer',
    'records an action and undoes it from its receipt',
    async (c) => {
      await c.getByRole('button', { name: 'Move Halyard' }).click();
      await c.getByRole('button', { name: 'Receipts, 1 new' }).click();
      const drawer = page.getByRole('dialog', { name: 'Receipts' });
      await drawer
        .getByRole('button', { name: 'Undo: Moved Halyard to berth D02' })
        .click();
      const undone = await drawer.getByText('Undone').count();
      await drawer.getByRole('button', { name: 'Close receipts' }).click();
      await drawer.waitFor({ state: 'detached' });
      const s = await status(c);
      return [undone === 1 && /Halyard is at berth C14/.test(s), s];
    }
  );

  await run(
    'focus-path-preview',
    'flags a reordered button, then confirms the fix',
    async (c) => {
      const bad = await status(c);
      await c
        .getByRole('switch', { name: 'Buttons use row-reverse' })
        .uncheck();
      const good = await said(
        c,
        /4 Tab stops\. The order follows the layout\./
      );
      return [
        /4 Tab stops\. Save jumps back on screen/.test(bad) && good,
        bad.replace(/\n/g, ' '),
      ];
    }
  );

  await run(
    'state-snapshot-comparison',
    'lists changes since the snapshot and restores it',
    async (c) => {
      await c.getByRole('button', { name: 'Take a snapshot' }).click();
      await c.getByLabel('Guests').fill('4');
      const changed = await status(c);
      await c.getByRole('button', { name: 'Restore snapshot' }).click();
      const restored = await status(c);
      return [
        /1 change since the snapshot: Guests 2 → 4\./.test(changed) &&
          /No changes since the snapshot/.test(restored) &&
          (await c.getByLabel('Guests').inputValue()) === '2',
        `${changed} | ${restored}`,
      ];
    }
  );

  await run(
    'command-sequence-builder',
    'blocks a bad order, then runs the fixed sequence',
    async (c) => {
      const bad = await status(c);
      await c.getByRole('button', { name: 'Move Confirm booking up' }).click();
      await c.getByRole('button', { name: 'Run sequence' }).click();
      const done = await said(c, /All 3 steps ran/, 5000);
      return [
        /“Send invoice” needs “Confirm booking” first\./.test(bad) && done,
        bad,
      ];
    }
  );

  await run(
    'adaptive-detail-card',
    'changes layout with its container',
    async (c) => {
      const narrow = await status(c);
      const more = await c.getByRole('button', { name: 'Show 4 more' }).count();
      await c.getByRole('button', { name: '600 px' }).click();
      const wide = await said(c, /600 px: the card chose its wide layout/);
      return [
        /300 px: the card chose its narrow layout/.test(narrow) &&
          more === 1 &&
          wide &&
          (await c.locator('dt').count()) === 6,
        narrow,
      ];
    }
  );

  await run(
    'draft-branch-chooser',
    'compares a draft and adopts it',
    async (c) => {
      await c.getByRole('button', { name: /^Late arrivals/ }).click();
      const late = await status(c);
      await c.getByRole('button', { name: /^Shorter intro/ }).click();
      await c.getByRole('button', { name: 'Use this draft' }).click();
      const s = await status(c);
      return [
        /changes 1 paragraph\. It started from version 2/.test(late) &&
          /Main, version 4\./.test(s),
        `${late} | ${s}`,
      ];
    }
  );

  await run(
    'notification-rule-sandbox',
    'reevaluates sample events as rules change',
    async (c) => {
      const before = await status(c);
      await c.getByLabel('Wind over (kn)').fill('25');
      const after = await status(c);
      return [
        /3 of 6/.test(before) && /2 of 6/.test(after),
        `${before} | ${after}`,
      ];
    }
  );

  await run(
    'change-impact-preview',
    'previews the impact and applies after confirmation',
    async (c) => {
      await c.getByLabel('New nightly rate (EUR)').fill('46');
      const impact = await c
        .getByRole('region', { name: 'Impact' })
        .innerText();
      const blocked = await c
        .getByRole('button', { name: 'Apply new rate' })
        .isDisabled();
      await c
        .getByRole('checkbox', { name: 'I’ve checked what changes' })
        .check();
      await c.getByRole('button', { name: 'Apply new rate' }).click();
      const s = await status(c);
      return [
        /Changes 5 bookings, \+78 EUR in total/.test(impact) &&
          /3 paid bookings keep their price/.test(impact) &&
          blocked &&
          /46 EUR a night, 5 bookings updated/.test(s),
        s,
      ];
    }
  );

  await run(
    'accessible-density-presets',
    'measures targets for each preset',
    async (c) => {
      await c.getByRole('button', { name: 'Compact' }).click();
      const compact = await status(c);
      await c.getByRole('switch', { name: 'Large targets' }).check();
      const large = await status(c);
      return [
        /smallest target 24 × 24 px, which meets the 24 px minimum/.test(
          compact
        ) &&
          /smallest target 44 × 44 px, which meets the 44 px enhanced/.test(
            large
          ),
        `${compact} | ${large}`,
      ];
    }
  );

  await run(
    'task-handoff-summary',
    'needs a person and next step, then hands over',
    async (c) => {
      const blocked = await c
        .getByRole('button', { name: 'Hand over' })
        .isDisabled();
      await c.getByRole('combobox', { name: 'Hand to' }).click();
      await option('Ines').click();
      await c.getByLabel('Next step').fill('Book the crane for Friday');
      const note = await c.getByLabel('Handoff note').innerText();
      await c.getByRole('button', { name: 'Hand over' }).click();
      const s = await status(c);
      return [
        blocked &&
          /To: Ines/.test(note) &&
          /Still to do: Empty the water tanks/.test(note) &&
          /Handed to Ines \(simulated\)\. Next step: Book the crane for Friday/.test(
            s
          ),
        s,
      ];
    }
  );
}
