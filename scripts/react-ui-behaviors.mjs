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
