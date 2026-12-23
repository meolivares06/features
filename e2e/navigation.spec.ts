import { expect, test } from '@playwright/test';

test('flujo plano: Inicio y Clientes', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/inicio$/);

  const links = page.getByRole('navigation', { name: 'Principal' }).getByRole('link');
  await expect(links).toHaveText([/Inicio/, /Clientes/]);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Inicio/);

  await links.nth(1).click();
  await expect(page).toHaveURL(/\/clientes$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Clientes/);
  await expect(links.nth(1)).toHaveAttribute('aria-current', 'page');

  await page.goto('/clientes/123');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/detalle/i);
  await expect(links.nth(1)).toHaveAttribute('aria-current', 'page');

  await page.goto('/inicio');
  await links.nth(1).click();
  await expect(page).toHaveURL(/\/clientes$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/inicio$/);
  await expect(links.nth(0)).toHaveAttribute('aria-current', 'page');
});

test('grupo Reportes: expandir, deep link y URL desconocida', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Principal' });
  const reportes = nav.getByRole('button', { name: /Reportes/ });

  await page.goto('/inicio');
  await expect(reportes).toHaveAttribute('aria-expanded', 'false');
  await reportes.click();
  await expect(reportes).toHaveAttribute('aria-expanded', 'true');
  await expect(page).toHaveURL(/\/inicio$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Inicio/);
  await expect(nav.getByRole('link', { name: /Ventas/ })).toBeVisible();

  await page.goto('/reportes/ventas');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Ventas/);
  await expect(reportes).toHaveAttribute('aria-expanded', 'true');
  await expect(nav.getByRole('link', { name: /Ventas/ })).toHaveAttribute('aria-current', 'page');

  await page.goto('/no-existe');
  await expect(nav).toBeVisible();
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(0);
});
