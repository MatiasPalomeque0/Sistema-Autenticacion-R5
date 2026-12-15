/**
 * Archivo: Frontend/e2e/oauth-buttons.spec.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: verifica que los enlaces OAuth de ambas variantes sean navegables.
 * Responsabilidad: comprobar redirecciones configuradas y mensajes de proveedores ausentes.
 */
import { expect, test } from '@playwright/test';

for (const path of ['/router/login', '/state']) {
  test(`los enlaces OAuth responden en ${path}`, async ({ page }) => {
    await page.goto(path);
    const github = page.getByRole('link', { name: 'Continuar con GitHub' });
    await expect(github).toHaveAttribute('href', /localhost:4102\/api\/auth\/oauth\/github/);
    const discord = page.getByRole('link', { name: 'Continuar con Discord' });
    await discord.click();
    await expect(page).toHaveURL(new RegExp(`${path.replace('/', '\\/')}\\?oauth=error&reason=not_configured`));
    await expect(page.getByRole('alert')).toContainText('todavía no está configurado');
  });
}

test('muestra el bloqueo OAuth de forma visual con el tiempo restante', async ({ page }) => {
  await page.goto('/router/login?oauth=error&reason=rate_limited&retryAfter=42');
  await expect(page.getByRole('alert')).toContainText('límite temporal de intentos');
  await expect(page.getByRole('alert')).toContainText('42 segundos');
});
