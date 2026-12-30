import { expect, Locator, Page } from '@playwright/test';
import { Locale } from './env';

export const layoutLocators = {
  header: (page: Page): Locator => page.locator('header').first(),
  footer: (page: Page): Locator => page.locator('footer').first(),
  main: (page: Page): Locator => page.locator('main').first(),

  headerNavLinks: (page: Page): Locator =>
    page.locator('header nav a, header [role="navigation"] a').filter({ hasText: /\S+/ }),

  headerCta: (page: Page): Locator =>
    page
      .locator('header button:visible, header a:visible')
      .filter({ hasText: /Bepul maslahat|Бесплатная консультация|Free Consultation|무료 상담/i })
      .first(),

  languageSwitcherLink: (page: Page, targetLang: Locale): Locator => {
    const labelMap: Record<Locale, RegExp> = {
      uz: /^(?:.*\s)?(?:O['‘’`]?Z|UZ)(?:\s*uz)?$/i,
      ru: /^(?:.*\s)?(?:РУ|RU)(?:\s*ru)?$/i,
      en: /^(?:.*\s)?EN(?:\s*en)?$/i,
      ko: /^(?:.*\s)?(?:한국어|KO)(?:\s*ko)?$/i,
    };
    return page
      .locator(`header a[href="/${targetLang}"]:visible, header a[href^="/${targetLang}/"]:visible`)
      .or(
        page
          .locator('header a:visible, header button:visible')
          .filter({ hasText: labelMap[targetLang] })
      )
      .first();
  },

  mobileMenuToggle: (page: Page): Locator =>
    page
      .locator(
        'header button[data-testid="mobile-menu-toggle"]:visible, header button[aria-label*="menu" i]:visible, header button[aria-label*="menyu" i]:visible, header button[aria-label*="меню" i]:visible, header button[aria-label*="메뉴" i]:visible'
      )
      .or(page.locator('header button[aria-expanded]:visible').last())
      .first(),

  floatingWidgetToggle: (page: Page): Locator =>
    page
      .locator(
        '[data-testid="floating-widget-toggle"]:visible, [data-testid="floating-widget"] button:visible, button[aria-label*="aloqa" i]:visible, button[aria-label*="contact" i]:visible, button[aria-label*="связ" i]:visible, button[aria-label*="상담" i]:visible, button[aria-label*="chat" i]:visible, button[aria-label*="messenger" i]:visible, div.fixed > button[aria-expanded]:visible'
      )
      .last(),

  floatingWidgetContainer: (page: Page): Locator =>
    page
      .locator('[data-testid="floating-widget"], aside[aria-label*="widget" i], div.fixed')
      .filter({ has: page.locator('a[href*="t.me"], a[href*="wa.me"], button') })
      .last(),

  leadModal: (page: Page): Locator => page.locator('[role="dialog"]').first(),
  leadModalClose: (page: Page): Locator =>
    page
      .locator('[role="dialog"] button[aria-label*="close" i], [role="dialog"] button[aria-label*="yopish" i], [role="dialog"] button:has-text("×"), [role="dialog"] button:has-text("✕")')
      .first(),
};

export const homeLocators = {
  treatmentFinder: (page: Page): Locator =>
    page
      .locator('main [data-testid="treatment-finder"]')
      .or(
        page
          .locator('main section')
          .filter({
            hasText:
              /Treatment Finder|Yo['‘’]?nalish topuvchi|Yo['‘’]?nalishni tanlang|Mos yo['‘’]?nalish|Подбор|진료.*찾기/i,
          })
          .filter({ has: page.locator('select, button, a[href*="/directions/"]') })
          .last()
      )
      .first(),
};

export const formLocators = {
  nameInput: (scope: Page | Locator): Locator =>
    scope.locator('input[name="name"], input[id*="name" i], input[placeholder*="ism" i], input[placeholder*="имя" i], input[placeholder*="name" i]').first(),

  phoneInput: (scope: Page | Locator): Locator =>
    scope.locator('input[name="phone"], input[type="tel"], input[id*="phone" i]').first(),

  countryField: (scope: Page | Locator): Locator =>
    scope.locator('select[name="country"], input[name="country"], [data-testid="country-select"]').first(),

  messengerField: (scope: Page | Locator): Locator =>
    scope.locator('select[name="messenger"], input[name="messenger"], [data-testid="messenger-select"]').first(),

  directionField: (scope: Page | Locator): Locator =>
    scope.locator('select[name="direction"], [data-testid="direction-select"]').first(),

  messageTextarea: (scope: Page | Locator): Locator =>
    scope.locator('textarea[name="message"], textarea[id*="message" i], textarea').first(),

  emailInput: (scope: Page | Locator): Locator =>
    scope.locator('input[name="email"], input[type="email"]').first(),

  companyInput: (scope: Page | Locator): Locator =>
    scope.locator('input[name="companyName"], input[name="company"], input[id*="company" i]').first(),

  activityTypeField: (scope: Page | Locator): Locator =>
    scope.locator('select[name="activityType"], input[name="activityType"]').first(),

  privacyCheckbox: (scope: Page | Locator): Locator =>
    scope.locator('input[name="privacyAccepted"], input[type="checkbox"]').first(),

  nextStepButton: (scope: Page | Locator): Locator =>
    scope
      .locator('button')
      .filter({ hasText: /Davom etish|Продолжить|Continue|Next|다음/i })
      .first(),

  submitButton: (scope: Page | Locator): Locator =>
    scope
      .locator('button[type="submit"], button')
      .filter({ hasText: /Yuborish|Yuborilmoqda|Ariza yuborish|Отправить|Отправка|Submit|Send|신청|문의/i })
      .last(),
};

export async function advanceLeadFormToStep2(
  scope: Page | Locator,
  opts: { name?: string; phone?: string } = {}
): Promise<Locator> {
  const dirSelect = formLocators.directionField(scope);
  if ((await dirSelect.count()) > 0 && (await dirSelect.isVisible())) {
    return dirSelect;
  }
  const nameInput = formLocators.nameInput(scope);
  if ((await nameInput.count()) > 0 && (await nameInput.isVisible())) {
    const curName = await nameInput.inputValue().catch(() => '');
    if (!curName.trim()) {
      await nameInput.fill(opts.name ?? 'E2E Test User');
    }
  }
  const phoneInput = formLocators.phoneInput(scope);
  if ((await phoneInput.count()) > 0 && (await phoneInput.isVisible())) {
    const curPhone = await phoneInput.inputValue().catch(() => '');
    if (curPhone.trim().length < 7) {
      await phoneInput.fill(opts.phone ?? '+998901234567');
    }
  }
  const nextBtn = formLocators.nextStepButton(scope);
  if ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
    await nextBtn.click();
  }
  await expect(dirSelect).toBeVisible();
  return dirSelect;
}

export const adminLocators = {
  loginEmail: (page: Page): Locator =>
    page.locator('input[name="email"], input[type="email"]').first(),
  loginPassword: (page: Page): Locator =>
    page.locator('input[name="password"], input[type="password"]').first(),
  loginSubmit: (page: Page): Locator =>
    page.locator('button[type="submit"]').first(),
  sidebarLinks: (page: Page): Locator =>
    page.locator('aside a, nav a').filter({ hasText: /\S+/ }),
  logoutButton: (page: Page): Locator =>
    page
      .locator('aside button, nav button, header button')
      .filter({ hasText: /Chiqish|Выйти|Logout/i })
      .first(),
};
