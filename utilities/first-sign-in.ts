import type { Browser, BrowserContext, Page } from '@playwright/test';
import LoginPage from '../page-objects/LoginPage';

/**
 * Sign in for the first time in a new browser context and complete the one-time terms step:
 * "Confirm details to continue" for patients, the terms alone for clinicians. It is a Keycloak
 * required action, so until it is done `POST /auth/login` for the account answers 401, and the
 * API has no way to complete it.
 *
 * Returns the context and a page that is back on the app. The caller closes the context.
 */
export default async function firstSignIn(
  browser: Browser,
  baseURL: string,
  email: string,
  password: string,
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ baseURL });
  try {
    const page = await context.newPage();
    const login = new LoginPage(page);
    await login.goto();
    await login.login(email, password);
    // Personal and patient accounts get "Confirm details to continue" (checkbox, then Next).
    // Clinicians get only the terms checkbox, then Accept.
    const checkboxes = page.getByRole('checkbox');
    await checkboxes.first().waitFor();
    for (const checkbox of await checkboxes.all()) await checkbox.check();
    await page.getByRole('button', { name: /^(Next|Accept)$/ }).click();
    const appOrigin = new URL(baseURL).origin;
    await page.waitForURL(url => url.origin === appOrigin);
    return { context, page };
  } catch (error) {
    await context.close();
    throw error;
  }
}
