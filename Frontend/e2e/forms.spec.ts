import { expect, test } from '@playwright/test';

test('el formulario de registro muestra validaciones accesibles', async ({ page }) => {
  await page.goto('/router/register');
  await page.getByRole('button', { name: /registrarme/i }).click();
  await expect(page.getByRole('alert')).toHaveCount(3);
  await expect(page.getByLabel('Nombre completo')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#register-password')).toHaveAttribute('aria-invalid', 'true');
});

test('el formulario de login rechaza datos incompletos sin enviar credenciales', async ({ page }) => {
  let loginRequests = 0;
  page.on('request', (request) => {
    if (request.url().endsWith('/api/auth/login')) loginRequests += 1;
  });
  await page.goto('/router/login');
  await page.getByRole('button', { name: /iniciar sesión/i }).click();
  await expect(page.getByRole('alert')).toHaveCount(2);
  expect(loginRequests).toBe(0);
});

test('el registro completo funciona con una base aislada', async ({ page }) => {
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  await page.goto('/router/register');
  await page.getByLabel('Nombre completo').fill('Usuario E2E');
  await page.getByLabel('Email').fill(`e2e-${suffix}@example.invalid`);
  await page.getByLabel('Contraseña', { exact: true }).fill('E2ePassword!123');
  await page.getByLabel('Confirmar contraseña').fill('E2ePassword!123');
  await page.getByRole('button', { name: /registrarme/i }).click();
  await expect(page).toHaveURL(/\/router\/dashboard$/);
  await expect(page.getByRole('heading', { name: /panel|dashboard|bienvenido|hola/i })).toBeVisible();
});
