import { test, expect } from '@playwright/test';
import path from 'path';

const DAT_FILE = path.resolve(__dirname, '../public/PVP311004.dat');

test.describe('Carga de archivo .dat', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Limpiar localStorage para estado limpio
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('debe cargar el archivo y mostrar favoritos en la tabla', async ({ page }) => {
    // Ir a la pagina de Favoritos
    await page.goto('/favs');

    // Verificar estado inicial: 0 puntos
    const initialCount = await page.locator('.stat-val').first().textContent();
    expect(initialCount).toBe('0');

    // Cargar el archivo .dat
    const [fileChooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.locator('button:has-text("Cargar .dat")').click(),
    ]);
    await fileChooser.setFiles(DAT_FILE);

    // Esperar notificación de carga exitosa
    await expect(page.locator('.notif.show')).toContainText('cargado', { timeout: 5000 });

    // Verificar que el contador de favoritos cambió (> 0)
    const countEl = page.locator('.stat-val').first();
    await expect(countEl).not.toHaveText('0', { timeout: 5000 });

    // Verificar que hay filas en la tabla
    const rows = page.locator('#fav-tbody tr, .tbl tbody tr');
    await expect(rows.first()).toBeVisible({ timeout: 3000 });

    const rowCount = await rows.count();
    expect(rowCount).toBeGreaterThan(0);
    console.log(`Favoritos cargados: ${rowCount}`);
  });

  test('debe cargar feeds de pokemon correctamente', async ({ page }) => {
    // Cargar archivo desde topbar
    const [fileChooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.locator('button:has-text("Cargar .dat")').click(),
    ]);
    await fileChooser.setFiles(DAT_FILE);
    await expect(page.locator('.notif.show')).toContainText('cargado', { timeout: 5000 });

    // Navegar a Feeds
    await page.locator('a[routerlink="/feeds"], a[href="/feeds"]').click();
    await page.waitForURL('**/feeds');

    // Verificar que hay feeds cargados
    const feedCount = page.locator('.stat-val').first();
    await expect(feedCount).not.toHaveText('0', { timeout: 3000 });

    const rows = page.locator('.tbl tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    console.log(`Feeds cargados: ${count}`);
  });

  test('debe cargar raids correctamente', async ({ page }) => {
    const [fileChooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.locator('button:has-text("Cargar .dat")').click(),
    ]);
    await fileChooser.setFiles(DAT_FILE);
    await expect(page.locator('.notif.show')).toContainText('cargado', { timeout: 5000 });

    await page.locator('a[routerlink="/raids"], a[href="/raids"]').click();
    await page.waitForURL('**/raids');

    const rows = page.locator('.tbl tbody tr');
    const count = await rows.count();
    console.log(`Raids cargados: ${count}`);
    // El dat puede no tener raids, pero al menos no debe crashear
    await expect(page.locator('.card')).toBeVisible();
  });

  test('debe mostrar las secciones correctas y no mezclar datos', async ({ page }) => {
    const [fileChooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.locator('button:has-text("Cargar .dat")').click(),
    ]);
    await fileChooser.setFiles(DAT_FILE);
    await expect(page.locator('.notif.show')).toContainText('cargado', { timeout: 5000 });

    // En Feeds, las filas deben tener columna IV% (no columnas de raids)
    await page.locator('a[routerlink="/feeds"], a[href="/feeds"]').click();
    await page.waitForURL('**/feeds');

    // Las cabeceras de feeds tienen IV%
    await expect(page.locator('.tbl th:has-text("IV%")')).toBeVisible();
    // No debe haber cabeceras de raids en esta vista
    await expect(page.locator('.tbl th:has-text("Niveles")')).not.toBeVisible();
  });
});
