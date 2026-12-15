import { expect, test } from '@playwright/test';

const email = process.env.R5_E2E_EMAIL;
const password = process.env.R5_E2E_PASSWORD;

test('login, sesión persistente, dashboard y logout con cuenta ficticia existente', async ({ page }) => {
  test.skip(!email || !password, 'Definir R5_E2E_EMAIL y R5_E2E_PASSWORD localmente para ejecutar sin escribir en MySQL.');

  await page.goto('/router/login');
  await page.getByLabel('Email').fill(email!);
  await page.getByRole('textbox', { name: 'Contraseña' }).fill(password!);
  await page.getByRole('button', { name: /iniciar sesión/i }).click();
  await expect(page).toHaveURL(/\/router\/dashboard$/);
  await expect(page.getByRole('heading', { name: /panel|dashboard|bienvenido|hola/i })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/router\/dashboard$/);
  await page.getByRole('button', { name: /cerrar sesión/i }).click();
  await expect(page).toHaveURL(/\/router\/login$/);

  await page.goto('/router/dashboard');
  await expect(page).toHaveURL(/\/router\/login$/);
});
