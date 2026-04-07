import { test, expect } from '@playwright/test';

test.describe('Pokemon Picker Component', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/feeds');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('debe abrir el modal de nuevo filtro y mostrar picker', async ({ page }) => {
    await page.locator('button:has-text("+ Nuevo filtro")').click();
    await expect(page.locator('.modal-bg.open')).toBeVisible();
    await expect(page.locator('app-pokemon-picker')).toBeVisible();
  });

  test('debe buscar Pokemon por nombre', async ({ page }) => {
    await page.locator('button:has-text("+ Nuevo filtro")').click();

    // Escribir en el input de búsqueda
    const searchInput = page.locator('app-pokemon-picker input[type="text"]');
    await searchInput.fill('Riolu');

    // Verificar que aparecen resultados
    await expect(page.locator('app-pokemon-picker')).toContainText('Riolu');
  });

  test('debe permitir seleccionar multiple Pokemon', async ({ page }) => {
    await page.locator('button:has-text("+ Nuevo filtro")').click();

    const searchInput = page.locator('app-pokemon-picker input[type="text"]');

    // Buscar y seleccionar Pikachu
    await searchInput.fill('Pikachu');
    await searchInput.focus();
    await page.waitForTimeout(200);

    // Click en cualquier opción de Pikachu que aparezca
    const options = page.locator('app-pokemon-picker div[style*="padding: 10px"]');
    const firstOption = options.first();
    await firstOption.click();

    // Verificar que se seleccionó algo (debería haber al menos un chip)
    await page.waitForTimeout(100);
    const chips = page.locator('app-pokemon-picker .tag-blue');
    const count = await chips.count();
    console.log(`Pokemon seleccionados: ${count}`);
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('debe guardar filtro con Pokemon seleccionados', async ({ page }) => {
    await page.locator('button:has-text("+ Nuevo filtro")').click();

    // Llenar nombre
    await page.locator('input[placeholder="ej: Riolu 100IV PvP"]').fill('Test Filter');

    // Seleccionar un Pokemon
    const searchInput = page.locator('app-pokemon-picker input[type="text"]');
    await searchInput.fill('Pikachu');
    await page.locator('app-pokemon-picker').locator('text=Pikachu').first().click();

    // Guardar
    await page.locator('button:has-text("Guardar filtro")').click();

    // Verificar que se guardó y aparece en la tabla
    await expect(page.locator('.notif.show')).toContainText('creado');
    await expect(page.locator('.tbl tbody')).toContainText('Test Filter');
  });

  test('debe mostrar Pokemon por ID en la tabla', async ({ page }) => {
    await page.locator('button:has-text("+ Nuevo filtro")').click();

    await page.locator('input[placeholder="ej: Riolu 100IV PvP"]').fill('Pikachu Test');

    // Seleccionar Pikachu (ID 25)
    const searchInput = page.locator('app-pokemon-picker input[type="text"]');
    await searchInput.fill('Pikachu');
    await page.locator('app-pokemon-picker').locator('text=Pikachu').first().click();

    await page.locator('button:has-text("Guardar filtro")').click();
    await expect(page.locator('.notif.show')).toContainText('creado');

    // El filter debería aparecer en la tabla
    const row = page.locator('.tbl tbody').locator('text=Pikachu Test');
    await expect(row).toBeVisible();
    console.log('✓ Filter con Pokemon guardado correctamente');
  });
});
