import { expect, test } from '@playwright/test';

const viewports = [320, 375, 768, 1024, 1440];

test('la página principal mantiene las dos variantes de navegación', async ({ page }) => {
  const consoleErrors: string[] = [];
  const failedRequests: string[] = [];
  const serverErrors: string[] = [];
  page.on('console', (message) => {
    // AuthContext consulta /me al cargar; 401 es esperado cuando no hay sesión.
    if (message.type() === 'error' && !message.text().includes('401 (Unauthorized)')) {
      consoleErrors.push(message.text());
    }
  });
  page.on('requestfailed', (request) => failedRequests.push(`${request.method()} ${request.url()}`));
  page.on('response', (response) => {
    if (response.status() >= 500) serverErrors.push(`${response.status()} ${response.url()}`);
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Sistema de usuarios' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Versión con React Router/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Versión con useState/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /modo oscuro|modo claro/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Volver arriba' })).toBeVisible();
  expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
  expect(failedRequests, failedRequests.join('\n')).toEqual([]);
  expect(serverErrors, serverErrors.join('\n')).toEqual([]);
});

test('las dos rutas didácticas cargan sus pantallas', async ({ page }) => {
  await page.goto('/router/login');
  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
  await page.goto('/state');
  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
});

for (const width of viewports) {
  test(`no genera desbordamiento horizontal en ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(dimensions.scrollWidth, `scrollWidth=${dimensions.scrollWidth}`).toBeLessThanOrEqual(dimensions.viewport + 1);
  });
}

test('el tema claro/oscuro cambia y se conserva en localStorage', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Activar modo oscuro' });
  await toggle.click();
  await expect(page.getByRole('button', { name: 'Activar modo claro' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Activar modo claro' })).toBeVisible();
  await page.getByRole('button', { name: 'Activar modo claro' }).click();
});
