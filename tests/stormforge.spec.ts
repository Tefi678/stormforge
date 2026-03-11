import { test, expect } from '@playwright/test';
import { chromium } from 'playwright-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { RegisterPage } from '../pages/RegisterPage';
import { LoginPage }    from '../pages/LoginPage';
import { randomEmail, randomUsername } from '../utils/dataHelper';

chromium.use(StealthPlugin());

const BASE = 'https://stormforge.gg/en';

test.beforeEach(async ({ page }) => {
  // Espera pequeña para que Cloudflare no detecte automatización
  await page.waitForTimeout(2000);
});

// ─────────────────────────────────────────────────────────────────────────────
// NAVEGACIÓN
// ─────────────────────────────────────────────────────────────────────────────

test('TC01 - Home: página principal carga correctamente', async ({ page }) => {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await expect(page).toHaveTitle(/stormforge/i);
});

test('TC02 - Home: logo es visible', async ({ page }) => {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  const logo = page.locator('img, .logo, header img').first();
  await expect(logo).toBeVisible();
});

test('TC03 - Navegación: menú principal tiene links', async ({ page }) => {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  const links = page.locator('nav a, header a');
  await expect(links.first()).toBeVisible();
});

test('TC04 - Navegación: link "How to Play" funciona', async ({ page }) => {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.click('text=How to play');
  await expect(page).toHaveURL(/how-to-play/i);
});

test('TC05 - Navegación: link "News" funciona', async ({ page }) => {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.click('text=News');
  await expect(page).toHaveURL(/news/i);
});

test('TC06 - Navegación: link "FAQ" funciona', async ({ page }) => {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.click('text=FAQ');
  await expect(page).toHaveURL(/faq/i);
});

test('TC07 - Navegación: link "Login" lleva al login', async ({ page }) => {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.click('text=Login');
  await expect(page).toHaveURL(/login/i);
});

// ─────────────────────────────────────────────────────────────────────────────
// REGISTRO
// ─────────────────────────────────────────────────────────────────────────────

test('TC08 - Registro: página carga correctamente', async ({ page }) => {
  const registerPage = new RegisterPage(page);
  await registerPage.goToRegister();
  await expect(page.locator('form')).toBeVisible();
});

test('TC09 - Registro: campos obligatorios son visibles', async ({ page }) => {
  const registerPage = new RegisterPage(page);
  await registerPage.goToRegister();
  await expect(page.locator('input[name="username"]')).toBeVisible();
  await expect(page.locator('input[name="email"]')).toBeVisible();
  await expect(page.locator('input[name="password"]')).toBeVisible();
});

test('TC10 - Registro: error al enviar formulario vacío', async ({ page }) => {
  const registerPage = new RegisterPage(page);
  await registerPage.goToRegister();
  await registerPage.submit();
  await expect(page).toHaveURL(/register/i);
});

test('TC11 - Registro: error con email inválido', async ({ page }) => {
  const registerPage = new RegisterPage(page);
  await registerPage.goToRegister();
  await page.fill('input[name="username"]', 'testuser');
  await page.fill('input[name="email"]',    'email-invalido');
  await page.fill('input[name="password"]', 'Password123');
  await registerPage.submit();
  await expect(page).toHaveURL(/register/i);
});

test('TC12 - Registro: error con contraseñas que no coinciden', async ({ page }) => {
  const registerPage = new RegisterPage(page);
  await registerPage.goToRegister();
  await page.fill('input[name="username"]', randomUsername());
  await page.fill('input[name="email"]',    randomEmail());
  await page.fill('input[name="password"]', 'Password123');
  const confirm = page.locator('input[name="password_confirmation"], input[name="confirm_password"]');
  if (await confirm.count() > 0) {
    await confirm.fill('OtraClave999');
    await registerPage.submit();
    await expect(page).toHaveURL(/register/i);
  }
});

test('TC13 - Registro: happy path - crear cuenta exitosamente', async ({ page }) => {
  const registerPage = new RegisterPage(page);
  const username = randomUsername();
  const email    = randomEmail();
  await registerPage.goToRegister();
  await registerPage.fillForm(username, email, 'Password123');
  await registerPage.submit();
  await expect(page.locator('body')).not.toContainText(/error/i, { timeout: 10000 });
});

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────────────────────────────────────

test('TC14 - Login: página carga correctamente', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goToLogin();
  await expect(page.locator('input[name="username"], input[type="text"]').first()).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
});

test('TC15 - Login: error con credenciales incorrectas', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goToLogin();
  await loginPage.login('usuario_falso_xyz999', 'ClaveWrong123');
  await expect(page.locator('body')).toContainText(/invalid|incorrect|error|wrong/i, { timeout: 8000 });
});

test('TC16 - Login: error al enviar formulario vacío', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goToLogin();
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/login/i);
});

test('TC17 - Login: link "Forgot password" redirige a recuperación', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goToLogin();
  const forgotLink = page.locator('a[href*="recovery"], a[href*="reset"], text=Forgot');
  if (await forgotLink.count() > 0) {
    await forgotLink.first().click();
    await expect(page).toHaveURL(/recovery|reset|forgot/i);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// UI / VISUAL
// ─────────────────────────────────────────────────────────────────────────────

test('TC18 - UI: responsivo en mobile 375px sin scroll horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await expect(page.locator('body')).toBeVisible();
  const scrollWidth = await page.evaluate(() => document.body.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(400);
});

test('TC19 - UI: responsivo en tablet 768px', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await expect(page.locator('body')).toBeVisible();
});

test('TC20 - UI: no hay imágenes rotas en la home', async ({ page }) => {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  const broken = await page.evaluate(() =>
    Array.from(document.querySelectorAll('img'))
      .filter(img => !img.complete || img.naturalWidth === 0).length
  );
  expect(broken).toBe(0);
});

test('TC21 - UI: botón principal CTA es visible en home', async ({ page }) => {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  const cta = page.locator('a:has-text("Play"), a:has-text("Download"), a:has-text("Register"), .btn').first();
  await expect(cta).toBeVisible();
});

// ─────────────────────────────────────────────────────────────────────────────
// PÁGINAS ADICIONALES
// ─────────────────────────────────────────────────────────────────────────────

test('TC22 - How to Play: instrucciones de descarga visibles', async ({ page }) => {
  await page.goto(`${BASE}/how-to-play`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await expect(page.locator('body')).toContainText(/download|client|realmlist/i);
});

test('TC23 - FAQ: contenido carga correctamente', async ({ page }) => {
  await page.goto(`${BASE}/faq`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await expect(page.locator('body')).toContainText(/account|stormforge|question/i);
});

test('TC24 - News: al menos un artículo visible', async ({ page }) => {
  await page.goto(`${BASE}/news`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await expect(page.locator('article, .news-item, h2, h3').first()).toBeVisible();
});

test('TC25 - 404: página inexistente muestra error', async ({ page }) => {
  const response = await page.goto(`${BASE}/pagina-inexistente-xyz-abc`);
  await page.waitForTimeout(2000);
  const body = await page.locator('body').innerText();
  const is404 = response?.status() === 404 || /not found|404|error/i.test(body);
  expect(is404).toBeTruthy();
});


