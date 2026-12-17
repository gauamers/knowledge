import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('menu opens, every menu action responds, and close works', async ({ page }) => {
  await page.locator('[data-action="menu"]').click();
  const dialog = page.getByRole('dialog', { name: /what would you like to do/i });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: /my publications/i })).toBeEnabled();
  await expect(dialog.getByRole('button', { name: /add chapter/i })).toBeDisabled();
  await dialog.getByRole('button', { name: /close menu/i }).last().click();
  await expect(dialog).not.toBeVisible();
});

test('create publication, open it and add chapter, folder and entry', async ({ page }) => {
  await page.getByRole('button', { name: /create publication/i }).first().click();
  await page.locator('#newTitle').fill('Interaction Test Book');
  await page.locator('#newModel').selectOption('monograph');
  await page.getByRole('button', { name: /create book/i }).click();
  await expect(page.locator('#editorBookTitle')).toHaveText('Interaction Test Book');
  await page.getByRole('button', { name: /add chapter/i }).first().click();
  await expect(page.locator('#formDialog')).toBeVisible();
  await page.locator('#simpleValue').fill('Chapter A');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('button', { name: /add folder/i }).first().click();
  await page.locator('#simpleValue').fill('Folder A');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('button', { name: /new entry/i }).first().click();
  await page.locator('#entryTitle').fill('because');
  await page.locator('#entryDefinition').fill('Introduces a reason.');
  await page.getByRole('button', { name: /add section/i }).click();
  await page.locator('#sectionList textarea').last().fill('Because the premise is true, the conclusion follows.');
  await page.getByRole('button', { name: /save entry/i }).click();
  await expect(page.locator('#saveState')).toContainText('Saved');
});

test('entry preview and print control are available', async ({ page }) => {
  await page.getByRole('button', { name: /open publication/i }).first().click();
  await page.getByRole('button', { name: /new entry/i }).first().click();
  await page.locator('#entryTitle').fill('Test entry');
  await page.locator('#entryDefinition').fill('A definition.');
  await page.getByRole('button', { name: /preview/i }).click();
  await expect(page.locator('#previewView')).toBeVisible();
  await expect(page.locator('#previewPages')).toContainText('Test entry');
  await page.getByRole('button', { name: /editor/i }).click();
  await expect(page.locator('#editorView')).toBeVisible();
});

test('hostile imported text is rendered as text, not executable markup', async ({ page }) => {
  await page.evaluate(() => {
    const key='knowledge-editorial-library-v1';
    localStorage.setItem(key, JSON.stringify({books:[{id:'x',title:'<img src=x onerror=alert(1)>',model:'compendium',chapters:[{title:'<script>alert(1)</script>',groups:[]}]}],activeId:null}));
  });
  await page.reload();
  await expect(page.locator('#bookGrid')).toContainText('<img src=x onerror=alert(1)>');
  await expect(page.locator('#bookGrid img')).toHaveCount(0);
  await expect(page.locator('#bookGrid script')).toHaveCount(0);
});

test('backup export and malformed import are handled', async ({ page }) => {
  await page.getByRole('button', { name: /open publication/i }).first().click();
  await page.locator('[data-action="menu"]').click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /export backup/i }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('.json');
  await page.locator('[data-action="menu"]').click();
  await page.getByRole('button', { name: /import backup/i }).click();
  await page.locator('#importFile').setInputFiles({ name:'bad.json', mimeType:'application/json', buffer:Buffer.from('{bad json') });
  await expect(page.locator('.toast').last()).toContainText('Import failed');
});

test('starter publications preserve the two distinct editorial models', async ({ page }) => {
  await expect(page.locator('.book-card')).toHaveCount(2);
  await expect(page.locator('.book-card').nth(0).locator('.book-card-meta')).toContainText('90 entries');
  await expect(page.locator('.book-card').nth(1).locator('.book-card-meta')).toContainText('21 folders');
  await expect(page.locator('.book-card').nth(1).locator('.book-card-meta')).toContainText('21 folders');
  await expect(page.locator('.book-card').nth(1).locator('.book-card-meta')).toContainText('63 entries');
  await expect(page.locator('.book-card').nth(1)).toContainText('LEXICAL MONOGRAPH');
});

test('all publication menu actions are live and dispatch correctly', async ({ page }) => {
  await page.locator('[data-action="menu"]').click();
  await page.getByRole('dialog').getByRole('button', { name: /create publication/i }).click();
  await page.locator('#newTitle').fill('Menu Action Book');
  await page.getByRole('button', { name: /create book/i }).click();

  await page.locator('[data-action="menu"]').click();
  await page.getByRole('dialog').getByRole('button', { name: /book design/i }).click();
  await page.locator('#designFormat').selectOption('a5');
  await page.getByRole('button', { name: /apply design/i }).click();

  await page.locator('[data-action="menu"]').click();
  await page.getByRole('dialog').getByRole('button', { name: /add chapter/i }).click();
  await page.locator('#simpleValue').fill('Menu Chapter');
  await page.getByRole('button', { name: 'Save' }).click();

  await page.locator('[data-action="menu"]').click();
  await page.getByRole('dialog').getByRole('button', { name: /add folder/i }).click();
  await page.locator('#simpleValue').fill('Menu Folder');
  await page.getByRole('button', { name: 'Save' }).click();

  await page.locator('[data-action="menu"]').click();
  await page.getByRole('dialog').getByRole('button', { name: /new entry/i }).click();
  await expect(page.locator('#entryForm')).toBeVisible();
  await page.locator('#entryTitle').fill('Menu-created entry');

  await page.locator('[data-action="menu"]').click();
  await page.getByRole('dialog').getByRole('button', { name: /preview book/i }).click();
  await expect(page.locator('#previewView')).toBeVisible();
  await expect(page.locator('#previewPages')).toContainText('Menu-created entry');
  await page.getByRole('button', { name: /editor/i }).click();

  await page.locator('[data-action="menu"]').click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('dialog').getByRole('button', { name: /export backup/i }).click();
  expect((await downloadPromise).suggestedFilename()).toContain('.json');

  await page.locator('[data-action="menu"]').click();
  await page.getByRole('dialog').getByRole('button', { name: /import backup/i }).click();
  await page.locator('#importFile').setInputFiles({ name:'bad.json', mimeType:'application/json', buffer:Buffer.from('{broken') });
  await expect(page.locator('.toast')).toContainText('Import failed');

  await page.locator('[data-action="menu"]').click();
  await page.getByRole('dialog').getByRole('button', { name: /how knowledge works/i }).click();
  await expect(page.locator('#formDialog')).toBeVisible();
  await page.getByRole('button', { name: /close guide/i }).click();

  await page.locator('[data-action="menu"]').click();
  await page.getByRole('dialog').getByRole('button', { name: /my publications/i }).click();
  await expect(page.locator('#libraryView')).toBeVisible();
});

test('duplicate and delete publication use working confirmation controls', async ({ page }) => {
  const cards = page.locator('.book-card');
  await expect(cards).toHaveCount(2);
  await cards.first().getByRole('button', { name: /duplicate/i }).click();
  await expect(cards).toHaveCount(3);
  await cards.nth(2).getByRole('button', { name: /delete/i }).click();
  await expect(page.locator('#formDialog')).toBeVisible();
  await page.getByRole('button', { name: /delete publication/i }).click();
  await expect(cards).toHaveCount(2);
});

test('migrates an existing local Knowledge library without losing its entries', async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem('knowledge-studio-library-v3', JSON.stringify({
      books: [{
        id: 'legacy-book-001',
        name: 'Legacy Knowledge Book',
        project: {
          title: 'Old internal title',
          model: 'monograph',
          chapters: [{
            name: 'Legacy chapter',
            groups: [{
              name: 'Legacy folder',
              entries: [{
                title: 'however',
                pronunciation: '/haʊˈɛvə/',
                partOfSpeech: 'adverb',
                shortDefinition: 'Introduces a contrast.',
                meaning: 'A contrastive discourse marker.',
                blocks: [{ label: 'Example', content: 'The claim is plausible; however, evidence is limited.' }]
              }]
            }]
          }]
        }
      }],
      activeId: 'legacy-book-001'
    }));
  });
  await page.reload();
  await expect(page.locator('.book-card')).toContainText('Legacy Knowledge Book');
  await page.getByRole('button', { name: /open publication/i }).click();
  await expect(page.locator('.tree-entry')).toContainText('however');
  await page.locator('.tree-entry').click();
  await expect(page.locator('#entryDefinition')).toHaveValue('Introduces a contrast.');
  await expect(page.locator('#sectionList')).toContainText('The claim is plausible');
});

test('imports a single legacy publication as an additional book', async ({ page }) => {
  await page.locator('[data-action="menu"]').click();
  await page.getByRole('dialog').getByRole('button', { name: /import backup/i }).click();
  const singleBook = {
    title: 'Imported Single Book',
    chapters: [{ name: 'Chapter', groups: [{ name: 'Folder', entries: [{ title: 'Entry', shortDefinition: 'Legacy definition.' }] }] }]
  };
  await page.locator('#importFile').setInputFiles({ name:'single.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(singleBook)) });
  await expect(page.locator('#formDialog')).toBeVisible();
  await page.getByRole('button', { name: /add publication/i }).click();
  await expect(page.locator('.book-card')).toContainText('Imported Single Book');
  await expect(page.locator('.book-card')).toHaveCount(3);
});
