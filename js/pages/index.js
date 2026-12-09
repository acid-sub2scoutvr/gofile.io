/**
 * Route table; :params supported (e.g. "/d/:code"). Only the home page and
 * the 404 fallback are part of the boot module graph — every other page is a
 * lazy entry fetched with a dynamic import() on first visit (the browser
 * module cache serves it afterwards), so a first load of / doesn't download
 * the file manager, checkout, legal pages, the speedtest…
 */
import { homePage } from './home.js';
import { notFoundPage } from './notFound.js';

/**
 * Memoized lazy entry: the import runs once per route. A failed load is NOT
 * memoized — the next navigation retries the network instead of reusing the
 * rejection.
 */
const lazy = (loader) => {
  let pending = null;
  return {
    load() {
      pending ??= loader().catch((error) => {
        pending = null;
        throw error;
      });
      return pending;
    },
  };
};

export const routes = [
  ['/', homePage],
  // Target of the "login link" emails: attaches the account, then goes home.
  ['/login/:token', lazy(() => import('./login.js').then((m) => m.loginPage))],
  ['/myfiles', lazy(() => import('./files.js').then((m) => m.createMyfilesRedirect()))],
  // THE content browsing URL (existing share links keep working): share code
  // for public folders, uuid otherwise.
  ['/d/:contentId', lazy(() => import('./files.js').then((m) => m.createFilesRoute()))],
  ['/myprofile', lazy(() => import('./profile.js').then((m) => m.profilePage))],
  ['/premium', lazy(() => import('./premium.js').then((m) => m.premiumPage))],
  ['/api', lazy(() => import('./api.js').then((m) => m.apiPage))],
  ['/faq', lazy(() => import('./faq.js').then((m) => m.faqPage))],
  // Not for search indexes (noindex): ping/download/upload per region, for
  // the upload-proxy choice in My Profile -> Preferences.
  ['/speedtest', lazy(() => import('./speedtest.js').then((m) => m.speedtestPage))],
  // Support tool (noindex, no nav entry): connectivity/account/content
  // self-diagnostics with a copy-pastable report for support tickets.
  ['/debug', lazy(() => import('./debug.js').then((m) => m.debugPage))],
  ['/contact', lazy(() => import('./contact.js').then((m) => m.contactPage))],
  ['/terms', lazy(() => import('./terms.js').then((m) => m.termsPage))],
  ['/privacy', lazy(() => import('./privacy.js').then((m) => m.privacyPage))],
  ['/abusepolicy', lazy(() => import('./abusePolicy.js').then((m) => m.abusePolicyPage))],
  // Preview of the UI primitives — not linked from the nav.
  ['/ui', lazy(() => import('./uiKit.js').then((m) => m.uiKitPage))],
  // Bare aads page — not linked from the nav either.
  ['/test', lazy(() => import('./test.js').then((m) => m.testPage))],
  // Staff-only report queue — not linked from the nav either.
  ['/moderation', lazy(() => import('./moderation.js').then((m) => m.moderationPage))],
  ['/admin', lazy(() => import('./admin.js').then((m) => m.adminPage))],
];

export const notFound = notFoundPage;
