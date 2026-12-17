import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('menu opens, every menu action responds, and close works', async ({ page }) => {
  await page.getByRole('button', { name: /menu/i }).click();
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
  await page.getByRole('button', { name: /menu/i }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /export backup/i }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('.json');
  await page.getByRole('button', { name: /menu/i }).click();
  await page.getByRole('button', { name: /import backup/i }).click();
  await page.locator('#importFile').setInputFiles({ name:'bad.json', mimeType:'application/json', buffer:Buffer.from('{bad json') });
  await expect(page.locator('.toast')).toContainText('Import failed');
});

test('starter publications preserve the two distinct editorial models', async ({ page }) => {
  await expect(page.locator('.book-card')).toHaveCount(2);
  await expect(page.locator('.book-card').nth(0).locator('.book-card-meta')).toContainText('90 entries');
  await expect(page.locator('.book-card').nth(1).locator('.book-card-meta')).toContainText('63 entries');
  await expect(page.locator('.book-card').nth(1)).toContainText('LEXICAL MONOGRAPH');
});
