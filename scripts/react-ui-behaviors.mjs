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
