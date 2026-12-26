import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('solo teclado: expandir grupo, abrir opción, foco y título', async ({ page }) => {
  await page.goto('/inicio');
  const nav = page.getByRole('navigation', { name: 'Principal' });
  const reportes = nav.getByRole('button', { name: /Reportes/ });

  await reportes.focus();
  await page.keyboard.press('Enter');
  await expect(reportes).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Space');
  await expect(reportes).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Enter');

  await page.keyboard.press('Tab');
  await expect(nav.getByRole('link', { name: /Ventas/ })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/reportes\/ventas$/);
  await expect(page.locator('#contenido')).toBeFocused();
  await expect(page).toHaveTitle('Ventas');
  await expect(nav.getByRole('link', { name: /Ventas/ })).toHaveAttribute('aria-current', 'page');
});

test('AXE sin violaciones en /inicio y /reportes/ventas', async ({ page }) => {
  for (const url of ['/inicio', '/reportes/ventas']) {
    await page.goto(url);
    await expect(page.locator('#contenido')).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  }
});

test.describe('pantalla chica', () => {
  test.use({ viewport: { width: 600, height: 800 } });

  test('menú colapsado, botón Menú accesible y AXE con menú abierto', async ({ page }) => {
    await page.goto('/inicio');
    const boton = page.getByRole('button', { name: 'Menú' });
    const nav = page.getByRole('navigation', { name: 'Principal' });
    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();

    await boton.click();
    await expect(boton).toHaveAttribute('aria-expanded', 'true');
    await expect(nav).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);

    await nav.getByRole('link', { name: /Clientes/ }).click();
    await expect(page).toHaveURL(/\/clientes$/);
    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();
  });
});
