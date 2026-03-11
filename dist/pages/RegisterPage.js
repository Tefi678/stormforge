"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegisterPage = void 0;
class RegisterPage {
    page;
    constructor(page) {
        this.page = page;
    }
    async goToRegister() {
        // Navegamos directo a la URL de registro (el sitio no tiene botón en header)
        await this.page.goto('https://stormforge.gg/en/account/register', {
            waitUntil: 'domcontentloaded'
        });
        await this.page.waitForSelector('form', { timeout: 15000 });
    }
    async fillForm(username, email, password) {
        await this.page.fill('input[name="username"]', username);
        await this.page.fill('input[name="email"]', email);
        await this.page.fill('input[name="password"]', password);
        // Confirmación de contraseña si existe el campo
        const confirm = this.page.locator('input[name="password_confirmation"], input[name="confirm_password"]');
        if (await confirm.count() > 0)
            await confirm.fill(password);
        // Checkbox de términos si existe
        const checkbox = this.page.locator('input[type="checkbox"]');
        if (await checkbox.count() > 0)
            await checkbox.first().check();
    }
    async submit() {
        await this.page.click('button[type="submit"], button:has-text("Create account"), button:has-text("Register")');
    }
}
exports.RegisterPage = RegisterPage;
