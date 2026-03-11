import { Page } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  async goToLogin() {
    await this.page.goto('https://stormforge.gg/en/account/login', {
      waitUntil: 'domcontentloaded'
    });
    await this.page.waitForSelector('input[name="username"], input[type="text"]', { timeout: 10000 });
  }

  async login(username: string, password: string) {
    await this.page.fill('input[name="username"]', username);
    await this.page.fill('input[name="password"]', password);
    await this.page.click('button[type="submit"]');
  }
}
