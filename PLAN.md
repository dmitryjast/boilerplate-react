# PLAN

Living document: current work, TODO, open questions, session log.
**Update at the end of every session** (and when switching tasks). Project architecture lives in [DEVELOPMENT.md](DEVELOPMENT.md).

_Last updated: 2026-12-01_

---

## In progress

- Dashboard Profile section (P3), step by step (user's plan): 1) empty tab pages + routes ✅; 2) `components/ui/Tabs` (route-based `NavLink` tabs) in `Profile.tsx` ✅; 3) tab contents one by one as separate components (General, Security, Notifications, Billing) — check backend endpoints for each first.

## TODO (by priority)

### P0 — build is broken ✅ (2026-10-16)
- [x] `auth.api.ts`, `Header.tsx`, `HeaderProfile.tsx` — removed unused imports
- [x] `VerificationForm.tsx` — ref callback no longer returns a value
- [x] `CookiesPopup` — added Deny button (`handleDeny`), close icon class `deny` → `close`

### P1 — bugs
- [x] `HeaderMenu.tsx` — link `/Contacts` → `/contacts` (2026-10-17)
- [x] `HeaderProfile.tsx` — dead profile menu links removed: logged-in user sees "Go to Dashboard" button (2026-10-29)
- [x] Login / Register cross-links: "Forgot password?" (right under the password field) + "Don't have an account? Sign up" on Login, "Already have an account? Sign in" on Register, "Remember your password? Sign in" on Forgot (2026-10-30)
- [x] 404 page `pages/NotFoundPage/NotFound.tsx` + route `path="*"` (2026-10-17)
- [x] `ResetPassword` — link without `token`/`userId` now shows the normal page layout + link to `/forgot` (2026-10-17)
- [x] `Policy` — title passed as a prop from `App.tsx` (2026-10-17)
- [x] Guest on a public page was redirected to `/login` after failed `/auth/refresh` — `axios.ts` now redirects only from protected paths (`protectedRoutes`: `/dashboard`, `/verify-email`) (2026-10-30)
- [x] Header mobile layout — `HeaderMobileMenu` (burger ≤1024px, slide-in panel from the right) + footer breakpoints (2026-10-30)
- [x] `Modal` ignores `isOpen`/`onClose` — now a centered dialog with overlay, closes on overlay / Esc / X, locks body scroll; `CookiesPopup` no longer uses it (2026-11-09)
- [x] Bundle > 500 kB — resolved by excluding `/elements` from production (677 → 481 kB, no warning) (2026-10-30); code-splitting pages still possible later
- [x] `ResetPassword` — non-numeric `userId` in the link shows "Invalid reset link" (2026-11-09)

### Cookie consent ✅ (2026-10-17)
- [x] Accept / Deny / Manage, categories, footer "Cookie Settings", 12-month expiry, data validation — checked in the browser

### Styles (later, by user's decision)
- [x] `CookiesPopup` mobile: stacked Accept / Deny / Manage have different widths — reworked tablet/mobile layout (2026-11-09)
- [x] Checkbox labels are grey and look disabled — now `--color-text`, 14px (2026-10-30, SaaS restyle)
- [x] Page content sections get `section-<page> pt-60 pb-120`; auth forms limited to 480px (2026-10-30)
- [x] `HeroPage` `background` prop removed from the component and all pages (2026-10-30)
- [x] `CheckBox` adds `undefined` to class when no `className` is passed — fixed in all UI components (2026-11-09)

### P2 — code quality (ESLint: 0 problems ✅ 2026-11-09)
- [x] Remove `any` in UI components (`Input`, `TextArea`, `Select`, `CheckBox`, `DatePicker`, `Button`) (2026-11-09)
- [x] `VerificationForm` `variant='checkout'` had no styles — kept (form will be reused at the payment step: shown only for unverified users), base `.btn-checkout` styles added to `VerificationForm.scss` (2026-11-09)
- [x] `catch (error: any)` in Login/Register/ResetPassword → `isAxiosError` (2026-11-09)
- [x] `AuthContext.tsx`, `CookieConsentContext.tsx` — react-refresh lint error (provider + hook in one file): rule turned off for `src/context/*.tsx` in `eslint.config.js`, one file per context kept (2026-11-09)
- [x] `VerificationForm.tsx` — `handleVerifyByToken` used in `useEffect` before declaration + missing deps (react-hooks) (2026-11-09)
- [ ] Remove duplicated `accessToken` state in context or sync it with `localStorage` — on hold (user thinks it may be needed). Facts: nobody reads `accessToken` from `useAuth()`; axios uses `localStorage` only; state is `null` after reload and stale after `/auth/refresh`
- [x] Removed template leftovers `assets/react.svg`, `vite.svg`, `hero.png`, `public/icons.svg` and the Vite template text from README (2026-11-09), then `App.css` / `index.css` too (not imported anywhere)
- [ ] `InputMasked` — implement later, together with the first feature that needs a masked field (user's decision)

### P3 — new features
- [ ] Reset password: validate the link on page open — backend `POST /auth/reset-password/validate` `{ userId, token }` (doesn't consume the token, same response for any failure, rate limit) + frontend "Checking link…" → form / "expired" with link to `/forgot`. Keep the 401 handling on submit. Workflow: read the backend from here, write a spec, the backend chat implements it
- [x] Page titles — `<title>` per page via React 19 hoisting (2026-11-18)
- [ ] Page meta: `<meta name="description">` per page; `<meta name="robots" content="noindex" />` on the 404 page
- [x] Dashboard 404 — `pages/Dashboard/NotFound/DashboardNotFound` inside `DashboardLayout` (2026-11-27)
- [ ] Dashboard: layout (sidebar + user menu with Settings and Logout); Edit Profile and Change Password pages inside the dashboard (+ backend API?)
- [ ] Dashboard sidebar collapse (user's request, later): toggle button at the bottom, icon-only mode (~72px) with tooltips on hover, state in `localStorage`, width animation; badges become dots on icons
- [ ] Avatar upload in Profile (later, user's request) — `MeResponse.userPicture` already exists; `DashboardSidebarUser` shows it if set, otherwise initials. Needs backend upload endpoint + storage
- [x] Home — base SaaS landing (2026-11-09)
- [x] Features — demo sections (2026-11-10)
- [x] Pricing, About — basic demo content (2026-11-10)
- [x] Contact page — frontend (2026-11-10)
- [ ] Backend `POST /contact` — spec: body `{ name, email, subject, message }` (DTO: name 2+, email, subject 3–150, message 10–2000, `whitelist`); send an email to the team address (new env e.g. `CONTACT_EMAIL`) via `MailService` with a new `contact.hbs` template, `replyTo` = sender email; respond `200 { message }` without waiting for SMTP (or with short nodemailer timeouts); rate limit (`@nestjs/throttler`, e.g. 5 / 10 min per IP); optional: store messages in DB, honeypot field against spam
- [ ] Pricing plans from the backend once billing exists (prices must match what billing charges)
- [ ] Legal pages content — load dynamically from the backend once it has the endpoint (title + content per page instead of the `title` prop in `App.tsx`)
- [ ] Decide on React Query: add `QueryClientProvider` or drop the dependency
- [ ] Tests (Vitest + Testing Library) — at least the auth flow

## Open questions

- Profile pages: which endpoints already exist on the backend (NestJS)?
- SEO for SaaS public pages (landing, pricing): separate landing (Next/Astro) + SPA app on `app.` subdomain, or prerender public pages in Vite?
- NestJS backend: shared core (auth, users) + optional modules (`subscriptions` for SaaS, `orders`/`products` for a future Next.js e-commerce frontend)?
- React Query — use for all requests or keep plain axios?
- Import aliases (`@/…`) instead of relative paths?

## Session log

### 2026-10-16
- Analyzed the project: stack, structure, routing, auth flow.
- Ran `tsc -b` (6 errors) and `eslint` (18 problems) — added to TODO.
- Created `DEVELOPMENT.md` and `PLAN.md`.
- Closed P0: `npm run build` passes. Added Deny button to CookiesPopup (user's decision).
- Translated `DEVELOPMENT.md` and `PLAN.md` to English.
- Reworked cookie consent after reviewing the Diqoded project (`CookieBar`, `lib/consent.ts`):
  - first version used a module store with window events (`src/utils/consent.ts`) — rejected by the user as a hack, replaced with React context `context/CookieConsentContext.tsx` + `CookiesPopup/CookiesOptions.tsx`;
  - `COOKIE_CATEGORIES` in `data/constants.ts`;
  - `CookiesPopup`: Accept / Deny / Manage (analytics, marketing), close icon only hides; text no longer implies consent by browsing;
  - footer: "Cookie Settings" button reopens the popup;
  - decisions: no policy version field, no in-memory fallback if `localStorage` fails (user's call); no 12-month expiry and no cross-tab sync for now; storage key changed `cookies_accepted` → `cookie_consent`.
- Briefly split contexts into `XContext.ts` + `XProvider.tsx` + `hooks/useX.ts` and moved auth to it — reverted: out of scope, user wants one file per context like the original `AuthContext.tsx`. Auth is unchanged vs `HEAD`.
- Cookie consent review against GDPR/PECR: added 12-month expiry and stored data validation in `CookieConsentProvider`; documented the rule for adding optional services (gate + cleanup on withdrawal) in `DEVELOPMENT.md`.
  - decision: close icon only hides the popup (not a refusal); Deny stores the refusal. Note: CNIL (France) treats closing as refusal — revisit if a project targets the EU.
  - storage stays in `localStorage` (no SSR, single domain).
- Blank page on the running dev server (started before the context file renames): stale Vite module graph, code is fine — verified on a fresh server (port 5179). Fix: restart `npm run dev`.

### 2026-10-17
- Browser check of the cookie popup (temporary dev server on port 5179, user's server untouched):
  - first visit — popup shown; Manage opens categories, nothing pre-ticked except Essential;
  - Save my choice → `{ analytics: true, marketing: false, at }`, popup hidden, stays hidden after reload;
  - footer "Cookie Settings" reopens the popup with the saved choice prefilled;
  - Deny → all `false` stored, hidden after reload;
  - close icon → hidden, nothing stored, shown again after reload;
  - expired (> 12 months) and malformed values → removed, popup shown;
  - 390px width (iframe): buttons stack, Manage panel scrolls inside the popup (`max-height` works), no horizontal overflow.
- IDE error about `CookieConsentProvider.tsx` — stale editor tab of a deleted file, not a code problem.
- Cookie consent closed; style remarks moved to "Styles (later)".
- P1: fixed header menu link `/Contacts` → `/contacts`.
- P1: added 404 page (`NotFoundPage/NotFound.tsx` + empty `.scss`, route `*` last in `App.tsx`); checked in the browser — unknown URL shows it, "Back to Home" works, existing routes unaffected. Meta/noindex moved to P3 as a separate task.
- User committed: `533ca32` Changed cookie popup, `9ed0066` Added 404.
- P1: `Policy` takes `title` prop; routes pass Privacy Policy / Cookies Policy / Terms and Conditions. Dynamic legal pages from the backend added to P3.
- P1: `ResetPassword` without `token`/`userId` — message inside the page layout (Hero + breadcrumbs) with a link to `/forgot` instead of a bare `<p>`.
- Backend note (userId must be a number, ValidationPipe `transform`/`whitelist`): checked — frontend already sends `Number(userId)` / `user.id` and no extra fields; nothing to change. Edge case `?userId=abc` → `NaN` → 400 shows "Something went wrong" on reset (not fixed, optional).

### 2026-10-29
- Discussed boilerplate reuse for SaaS / Ecom projects. First idea: core + optional `ecom`/`saas` modules removed at setup (folders `src/modules/*` created) — then dropped: e-commerce needs SSR/SEO → separate Next.js boilerplate. This repo is **SaaS-only**; `src/modules` removed.
- `HeaderProfile`: logged-in user sees a "Go to Dashboard" button instead of the profile DropDown (My Purchases / Billing & Shipping removed). Logout is not on the public site — it lives in the dashboard (common SaaS practice).
- Added `pages/DashboardPage/Dashboard.tsx` (+ empty `.scss`), protected route `/dashboard`, stub with a Logout button.
- `tsc -b` and eslint on changed files pass.
- Header for guests: `DropDown` replaced with a "Sign In" text link + "Sign Up" button (`/register`); "Forgot Password" removed from the header. `DropDown` component untouched. Wrapper class `profile-wrapper` → `header-actions` (styles in `Header.scss` already targeted it); added `align-items`, `gap: 24px`, `.button { width: fit-content }` inside `.header-actions`.
- Browser (temp server 5179): desktop header OK (Sign In 51px, Sign Up 131px). Found: guest redirected from `/` to `/login`, header overflows at 390px — added to P1. Logged-in state ("Go to Dashboard", `/dashboard`, Logout) not checked — no test account.

### 2026-10-30
- P1: `axios.ts` — failed refresh redirects to `/login` only from protected paths (`startsWith` check on `protectedRoutes`); public pages stay. Browser (temp server 5179): `/`, `/about-us`, `/privacy-policy`, unknown URL stay for a guest; `/dashboard` → `/login`.
- Started fixing all P1 items by mistake (user meant only the first one) — reverted, nothing else changed.
- SaaS restyle (user chose "strict neutral" + compact page header): Inter font; tokens in `main.scss` `:root` (text `#0F172A`, secondary `#64748B`, background-2 `#F8FAFC`, border `#E2E8F0`, accent `#4F46E5` / hover `#4338CA`, error `#DC2626`, `--radius` 8px, `--radius-lg` 12px, shadows, focus ring); headings h1 56 → h6 18, weight 600; inputs/selects/textarea 44px, 1px border, focus ring; buttons 44px, primary indigo, secondary white with border; global `form` gap 16px. Restyled header, footer, breadcrumbs, compact `HeroPage` (no image, 40px title), DropDown, Accordion, CookiesPopup, ScrollToTop, VerificationBanner, Slider, DatePicker, ErrorMessage, Elements page. New icons `checkbox.svg`, `checkbox-on.svg`, `icon-arrow.svg`; new favicon. Logo untouched (user's request).
- Browser (temp server 5179): home, login, register, elements, cookie popup checked on desktop. Mobile not re-checked (header overflow is a known P1).
- SaaS page set agreed: Home, Features, Pricing, About, Contact, Legal (Privacy / Cookies / Terms), 404, auth pages, Dashboard (+ Settings later); no blog/changelog for the demo.
- `ServicesPage` → `FeaturesPage` (`/features`), new `PricingPage` (`/pricing`, stub), `/contacts` → `/contact`; header menu Features · Pricing · About · Contact; footer columns Navigation (Features, Pricing, About, Contact) / Contact Information.
- `/elements` route only in dev (`import.meta.env.DEV`).
- Removed `background` prop from `HeroPage` and all pages; content sections got `section-<page> pt-60 pb-120`; auth pages (Login, Register, Forgot, ResetPassword + new `ResetPassword.scss`, VerifyEmail) limit content to 480px.
- Browser: login, pricing checked; `/features`, `/contact`, `/about-us`, `/elements` (dev) open; old `/services` → 404.
- Footer: one "Navigation" column; left column `flex: 2`, text wrapped in `.footer-description` (`max-width: 360px`).
- Breakpoints agreed: container + 20px (`1360px`) → `1024px` (covers most of mobile) → `767px` (what 1024 didn't cover) → specific (e.g. `400px`).
- `HeaderProfile.tsx` → `HeaderMobileMenu.tsx` (git mv): desktop auth actions + burger (≤1024px) + slide-in panel (360px, full width ≤767px) that reuses `HeaderMenu` and the auth actions; closes on link click, overlay, Esc, X; locks body scroll. Footer: wraps at ≤1024px (first column full width), single column + stacked bottom row at ≤767px.
- Browser (iframes 390 / 900px): burger shown, desktop menu hidden, no horizontal overflow; panel opens, link click navigates and closes, Esc and overlay close; footer stacks.
- Split by user's design: `Header` → `Logo`, `HeaderMenu`, `HeaderActions`. `HeaderActions` (new) owns the auth buttons, renders them in `.header-actions-desktop` and passes the same JSX as `children` to `HeaderMobileMenu` (burger + panel, imports `HeaderMenu`). Desktop vs mobile switch is CSS at 1024px (`.header-actions-desktop` / `.header-mobile-menu`). Re-checked in the browser.
- Footer bottom row: `column-reverse` at ≤767px (legal links above copyright).
- Footer bottom row was 83px tall: browser default `ul` margin (16px top/bottom) collapsed through `.legal-pages-menu` into the flex `.column`. Added `ul, ol { margin: 0; }` to `zeroing.scss` — row now 50.6px (24px padding + content); all lists have 0 margin; Elements lists still spaced by wrapper `gap`.
- Login: `.forgot-link` (right-aligned, 14px, accent) after the password field; `.auth-switch` under the form (top border, secondary text, accent link) on Login, Register and Forgot — styles in each page's `.scss`. Checked in the browser.

### 2026-11-09
- Elements page: new last section `section-modal` ("Open test modal" button in `.modal-wrapper`, styles like other sections).
- P1: `Modal` rewritten — `isopen` class (visibility + opacity/translate transition like the mobile menu), `.modal-overlay` (click closes), `.modal-dialog` (520px, `--radius-lg`, `--shadow-lg`, 24px padding ≤767px), `.modal-close` (lucide `X`), Esc + body scroll lock in `useEffect`, z-index 110 (above `VerificationBanner` 100).
- `CookiesPopup` used `Modal` as a non-blocking bottom-left banner — by user's decision it now renders its own `div.cookies-popup` (position/z-index moved from `Modal.scss` to `CookiesPopup.scss`); behaviour unchanged.
- Browser (temp server 5179): modal hidden by default, opens on the button, closes on Esc / overlay / X, click inside keeps it open, body scroll locked while open; cookie banner shows bottom-left as before (consent restored after the test).
- New `ui/Banner` (non-blocking floating block): props `isOpen`, `className`, `children`, optional `onClose` (renders the X button), `position` = `top|bottom` + `-` + `left|center|right` (default `bottom-left`); 10px offsets, full width with 10px sides at ≤767px; no overlay / scroll lock / Esc. Not used for future toasts (stacking, auto-dismiss — separate component).
- P1: `ResetPassword` — `isValidLink` (`token` present and `userId` digits only, `/^\d+$/`); otherwise "Invalid reset link" + link to `/forgot` instead of the form.
- `CookiesPopup` moved onto `<Banner position='bottom-left' onClose={closePopup} className='cookies-popup'>`; its own close button and container styles removed, `CookiesPopup.scss` keeps only `max-width: 680px` and content styles.
- Browser (temp server 5179): all 6 positions placed correctly; 390px — banner full width, no horizontal overflow; X hides without storing consent, popup shown again after reload (consent restored after the test).

- `CookiesPopup` restyle + responsive: icon 32px in accent color (was 60px black), text 14px secondary (links inherit size), Deny / Manage → `variant='secondary'`, `max-width: 640px`; options block separated by a top border, "Save my choice" fit-content. ≤767px: padding 20px, Accept + Deny in one row (equal width), Manage full width below, "Save my choice" full width; removed the non-standard 860px breakpoint. Browser: 900px and 390px, closed and with Manage open, no horizontal overflow (consent restored after the test).
- Elements: horizontal scroll at ≤~520px — `.buttons-wrapper` (3 buttons in a row, ~503px) had no wrap; added `flex-wrap: wrap; gap: 12px 20px`. Swiper slides outside the viewport are clipped by Swiper, not a cause.

- `className` fallback `${className ?? ''}` in `CheckBox`, `Input`, `TextArea`, `Select`, `DatePicker`, `Slider` (same as `Modal` / `Banner`) — no more `undefined` class; `Button` unchanged (default `className='button'`).
- Tried moving `.auth-switch` into a `components/AuthSwitch` component — reverted by user's decision (used rarely, not worth a component); markup and styles stay in Login / Register / Forgot.
- Browser (temp server 5179): no `undefined` classes on /login, /register, /forgot, /elements.

- P2: `[key: string]: any` removed — `Input` / `CheckBox` extend `Omit<ComponentProps<'input'>, 'type'>`, `TextArea` extends `ComponentProps<'textarea'>`, `Select` extends `Omit<ComponentProps<'select'>, 'children'>` (own `type` union, `label`, `errorMessage`, `items`, `resize` kept; duplicated `disabled` / `className` / `id` / `placeholder` / `value` / `onChange` removed). `CheckBox` unused `message` prop removed. `DatePicker`: no index signature and no `{...props}` spread (nobody passed extra props). `ComponentProps` includes `ref` in React 19 → `register()` works. Browser: Register validation errors, Elements checkbox / select / datepicker / textarea OK.

- P2: `Button` typed as polymorphic: `ButtonProps<T extends ElementType = 'button'>` = own props (`children`, `as`, `className`, `variant`) & `Omit<ComponentProps<T>, 'as' | 'children' | 'className'>`. `to`, `type`, `disabled`, `onClick` come from the element's own props (`<Link>` requires `to`, plain button rejects `to`); default `type='submit'` only for `<button>`, overridable. `variant` stays `string` — `VerificationBanner` uses its own `verify` / `sent` variants. Checked with a temp type-test file (valid usages pass, `<Button to>`, `<Button as={Link}>` without `to`, unknown prop fail) and in the browser (header Sign Up → `<a href="/register">`, form submit `type="submit"`, cookie buttons `type="button"`, disabled works).
- Found: `VerificationForm` `variant='checkout'` has no styles — added to P2, not changed.

- P2: `catch (error: any)` → `catch (error)` + `isAxiosError(error) && error.response?.status === …` in Login (401), Register (409), ResetPassword (401). No `any` left in `src`. Browser: Login with a non-existent test account → "Invalid email or password." (backend 401).

- `VerificationForm.scss` (was empty): `.verification-form .btn-checkout` — accent background, white text, hover `--color-main-3`. Variant kept by user's decision (payment-step form for unverified users). Not checked in the browser (page needs a logged-in unverified user).

- P2: `VerificationForm` — link verification moved into the `useEffect` (`verifyByToken`, same body; `token!` no longer needed), deps `[token, userId, navigate, refreshUser]`, `verifyStartedRef` guard so it runs once (`refreshUser` is not memoized in `AuthContext`, StrictMode runs effects twice in dev). eslint: only the 2 accepted react-refresh errors in contexts left. Not checked in the browser — needs a logged-in user and a real token from the email.

- P2: deleted unused `src/assets/react.svg`, `vite.svg`, `hero.png`, `public/icons.svg`; README trimmed to the project's own part (lines 1–25, Vite template block removed). Then also deleted `App.css` / `index.css` (not imported; global styles load from `assets/styles/main.scss` + `zeroing.scss` in `main.tsx`). Build OK.

- P2: `eslint.config.js` — `react-refresh/only-export-components` off for `src/context/*.tsx` (provider + hook in one file is the project convention; only effect: editing a context file does a full reload in dev instead of hot update). `eslint src` is clean (0 problems).

- `VerificationBanner` moved onto `<Banner position='bottom-right' onClose>` (own fixed/opacity styles and `✕` button removed, unused `closing` class gone): white card like the cookie banner, `MailCheck` icon in accent, 16px title, 14px secondary text, `max-width: 380px` (full width ≤767px), `btn-verify` = accent, `btn-sent` = light green (opacity kept 1 while disabled), z-index 21. Checked in the browser with the user's test account (desktop, 660px, 390px; "Sent" state simulated in DOM — no email sent). Correction: earlier note said it's an in-flow strip — it was a fixed banner.
- Open: verification and cookie banners overlap at ≤~1050px (both full width ≤767px; at 768–1050px cookie 640px left + verification 380px right) — needs a decision.

- "Send verification email" did nothing: `POST /auth/send-verification` waits for SMTP (Mailtrap sandbox) and never answered; Chrome had 6 pending connections to `localhost:3000` (per-host limit) so even `/auth/me` queued. Backend alive (`curl` 401 in ~1ms). Likely SMTP hang (nodemailer default timeouts up to minutes) — not confirmed, backend not changed. Backend side to do: short nodemailer timeouts / don't block the response on sending.
- Cause found (after backend restart): `send-verification` still hangs (no answer after 2+ min, other endpoints fine). From this machine Mailtrap `sandbox.smtp.mailtrap.io` port 587 (backend `SMTP_PORT`) doesn't connect, 25 / 465 neither, **2525 answers** `220 smtp.mailtrap.io ESMTP ready` → fix in backend `.env`: `SMTP_PORT=2525` (user's call). Registration still works because it sends the email without `await`.
- Frontend: `VerificationBanner` — `sending` state ("Sending...", button disabled), `error` shown under the button (`.error-message`, red); `axios.create` `timeout: 15000` (all requests; timed-out request → generic error). Checked in the browser: "Sending..." for ~15s, then the error text, button active again.

- Home rebuilt as a base SaaS landing (slider in hero dropped — users see only the first slide, one message converts better):
  - `HeroHome` is now a static hero (props `badge`, `title`, `description`, `actions`, `children` for the preview), no Swiper; styles in `Hero.scss` (`background-2` + soft indigo radial glow at the top + bottom border to separate it from the sections, centered, 760px text, buttons wrap / full width ≤400px). `ui/Slider` untouched (still on `/elements`).
  - `Home.tsx`: hero with "Get started" (`/register`) + "View pricing" (`/pricing`); CSS-only app preview under the hero was added, then removed by user's decision (`HeroHome` `children` slot kept for a real screenshot); Features (6 cards, lucide icons; 3 → 2 cols ≤1024px → 1 col ≤767px); How it works (3 steps → 1 col ≤767px); FAQ on `Accordion` (max 800px); dark CTA card (`--color-main-1`) with "Get started" + "Contact us".
  - Data: first in `data/homeData.ts` + `homeFaqData` in `data/accordionData.ts`, then moved into `Home.tsx` (see rule below).
  - `demo-background-2.jpg` / `-3.jpg` now unused (kept); `demo-background.jpg` still used on `/elements`.
  - Browser (temp server 5179): 1564px, 900px, 390px — no horizontal overflow, FAQ opens.

### 2026-11-10
- 404: `NotFound.scss` was empty — text and "Back to Home" button stuck together; `.section-inner` is now a column with `gap: 24px`.

- Pages decision: keep all four (Features, Pricing, About, Contact) as separate pages, no anchors.
- Features page: one "Core features" section — 4 cards (icon, title, text, checklist with lucide `Check`; 2 cols → 1 ≤767px). Stats strip and Integrations grid were added, then removed (user: keep it basic). No fake images. Data: `features` const in `Features.tsx`.

- Rule agreed: `data/` only for shared data and app settings (`COUNTRIES`, `COOKIE_CATEGORIES`, …); content of a single page lives in that page's file as a const above the component. Moved: `features`, `steps`, `faqItems` → `Home.tsx`, `features` → `Features.tsx`; deleted `data/homeData.ts`, `data/featuresData.ts`, `homeFaqData` removed from `accordionData.ts` (`demoAccordionData` for `/elements` stays).

- Pricing: head + 3 plan cards (Starter $0 / Pro $29 "Most popular" / Business $99; name, description, price "/ month", full-width "Get started" → `/register` — primary on Pro, secondary on others; checklist). 3 cols → 1 col max 480px centered ≤1024px. No monthly/yearly toggle, no FAQ (basic). `plans` const in `Pricing.tsx`. Browser: 1564 / 900 / 390px OK.
- About: "Our story" (h2 + 2 paragraphs, max 760px) + "Our values" (3 cards icon + title + text; 3 cols → 1 ≤767px). `values` const in `About.tsx`. Browser: 1564 / 900 / 390px OK.

- Contact page: left "Get in touch" + contacts list (email / phone / office with lucide icons, same demo data as the footer), right form card (Name, Email, Subject, Message; react-hook-form + zod `schemas/contact.schema.ts`; `api/contact/contact.api.ts` + `contact.types.ts` → `POST /contact`; success state "Thank you!"; button "Sending..."). 2 cols → 1 ≤1024px. Server error style added locally (`form > .error-message`). Browser: validation errors OK, submit → backend 404 (no endpoint yet) → error shown in red; 1564 / 900 / 390px no overflow.
- Fixed: global `.error-message` in `main.scss` was scoped to `.input-wrapper` / `.select` only → form-level server errors (Login / Register / Forgot / ResetPassword / Contact) were plain text color. Added `form > .error-message { color: var(--color-error); font-size: 14px }` to the global `form` rule; local rule removed from `Contact.scss`.

- zod `.trim()` (edges only, inner spaces / line breaks kept) on text and email fields, suggested by the backend chat (backend trims before length checks): `contact` (name, email, subject, message), `register` (name, email), `login` (email), `forgot` (email). Passwords untouched. `zodResolver` passes trimmed values to `onSubmit`. Checked with zod directly: `"  a  "` → min-length error, `"  John  Smith  "` → `"John  Smith"`.

- Contact form extracted into `components/ContactForm` (`ContactForm.tsx` + `.scss`: state, react-hook-form + zod, `contactApi`, success state, card styles) so it can be dropped on any page (e.g. Home) without the Contact page; `Contact.tsx` keeps only the info column + `<ContactForm />`. Browser: same look, validation errors OK.

- 429 handling (backend is adding `@nestjs/throttler`): "Too many attempts. Please try again later." — inline check `isAxiosError(error) && error.response?.status === 429` in each place (no shared helper, user's call): Login, Register, ResetPassword (before the generic else), Forgot, ContactForm, VerificationBanner, VerificationForm (link verify, code check, send, resend — send/resend previously only logged to console, now set `error` on 429). Not checked in the browser — backend doesn't return 429 yet.

### 2026-11-18
- Page titles: `SITE_NAME = 'React Boilerplate'` in `data/constants.ts` (same name as the footer copyright); each page renders `<title>{`${title} | ${SITE_NAME}`}</title>` first in its fragment (React 19 hoists it to `<head>`), Home — just `SITE_NAME`. `index.html` fallback `frontend` → `React Boilerplate`. Browser (temp server 5179, logged in): public, policy, `/elements`, 404, `/dashboard` titles OK; guest-only auth pages redirected to `/` (logged in) — not checked, same pattern.

- Dashboard structure (user's choice): `components/Dashboard/` (`DashboardLayout`, `DashboardSidebar`, `DashboardHeader`) and `pages/Dashboard/` (`Overview`, `Profile`, `ChangePassword`) — `.tsx` stubs + empty `.scss`, not wired. Old `pages/DashboardPage/Dashboard.tsx` moved (`git mv`) to `pages/Dashboard/Overview/Overview.tsx` (same content, class `section-overview`), route `/dashboard` → `<Overview />`, old folder deleted.

- Layouts (React Router layout routes, like `AuthRoute`): new `components/Layouts/PublicLayout` (`Header` + `<Outlet />` + `Footer` + `ScrollToTop`) wraps all public, guest-only, `/verify-email`, policy, `/elements` and 404 routes. Dashboard: `AuthRoute requireAuth` → `/dashboard` with `DashboardLayout` (`DashboardSidebar` + `.dashboard-main` with `DashboardHeader` + `<Outlet />`), nested `index` → `Overview`, `profile` → `Profile`, `password` → `ChangePassword` (stubs). `BannerStack` (verification + cookies) stays global in `App.tsx`. Browser (temp server 5179, logged in): public pages have header/footer/ScrollToTop, dashboard pages don't; `/dashboard/unknown` → public 404.
- Decided for later (dashboard markup): verification reminder becomes a full-width strip inside `DashboardLayout` above the content and is removed from the public site; cookie banner stays global in `BannerStack`.
- React Query: keep the dependency, decide when building dashboard data.

### 2026-12-01
- Profile structure agreed: tabs are nested routes (deep links, back button, own `<title>` and form per tab); everything inside a tab (tabs UI, forms) — separate components. Wrapper page stays `Profile` (user's choice instead of "Settings"). Tabs: General, Security (change password), Notifications, Billing.
- Step 1: `pages/Dashboard/Profile/Profile.tsx` is now the wrapper (`.section-profile` + `<Outlet />`); new empty tab pages `Profile/General`, `Profile/Notifications`, `Profile/Billing`; `ChangePassword` moved (`git mv`) to `Profile/Security/Security.tsx` (+ `.scss`). Each tab renders `<title>{Tab} | Profile | SITE_NAME</title>` + empty `.section-profile-<tab>`. Routes: `profile` → index `<Navigate to="general" replace />`, `general`, `security`, `notifications`, `billing`; `/dashboard/password` removed. `pageTitles`: all profile paths → "Profile". User menu "Account settings" → `/dashboard/profile/general`. Sidebar Profile link unchanged (`/dashboard/profile`, `end: false` keeps it active on every tab).
- Browser: `/dashboard/profile` redirects to General; every tab shows its `<title>`, header "Profile", sidebar Profile active; `/dashboard/profile/xyz` and old `/dashboard/password` → dashboard 404.
- Step 2: new `components/ui/Tabs` (`items: { label, to, icon?, end? }[]`, `className`): `nav.tabs` with `NavLink`s — underline style (14px/500 secondary, active indigo text + 2px indigo bar over the 1px bottom border), horizontal scroll without scrollbar when tabs don't fit; on route change the active tab is centered by changing the tabs' own `scrollLeft` (page doesn't scroll). `Profile.tsx`: `tabs` const (General `UserRound`, Security `ShieldCheck`, Notifications `Bell`, Billing `CreditCard`, absolute paths) → `<Tabs />` + `<Outlet />`, gap 24px → 12px ≤1024px. Browser: active tab highlighted, click → URL + `<title>` change, browser Back returns to the previous tab; 390px — tabs scroll, Billing scrolled into view, page not scrolled, no page overflow.

### 2026-11-27
- Dashboard markup started with `DashboardLayout`: `<Outlet />` wrapped in `main.dashboard-content`; `DashboardLayout.scss` — flex row, `min-height: 100vh`, `background-2`; sidebar 260px, white, right border, `sticky` full height, hidden ≤1024px (mobile panel later); `.dashboard-main` `flex: 1; min-width: 0`, column; content padding 32px → 20px ≤767px. Sidebar / header still empty. Browser (temp server 5179, logged in): 1920px sidebar 260px + main 1660px; 390px (iframe) sidebar hidden, padding 20px, no horizontal overflow. `Overview` still has the public `HeroPage` + breadcrumbs + Logout — to be replaced when header is done.
- `DashboardSidebar` (`aside`): reused `Header/Logo` (140px) in a 72px top block with bottom border (`DashboardHeader` should match the height); nav from a `navItems` const (Overview `end`, Profile; lucide `LayoutDashboard` / `User`, 18px; Change Password not in the sidebar — belongs to Profile, user's decision) via `NavLink`; links 15px / 500 secondary, hover `background-2`, `.active` indigo text on `rgba(79,70,229,.08)`. `ul` `padding: 0` (global `ul, ol { padding-left: 30px }` in `main.scss` — icons now at 24px, aligned with the logo). Many items: nav is `flex: 1; min-height: 0; overflow-y: auto` — scrolls inside the sidebar, logo stays. Browser: active item correct on `/dashboard` and `/dashboard/profile`; 33 items injected in DOM — nav scrolls, logo and page don't move.
- Logout moved to the sidebar instead of a header user menu (user's decision; no separate Settings — Profile plays that role): `.dashboard-sidebar-user` pinned at the bottom (border-top, 16px 24px) — avatar 36px (`userPicture` or initials from `name`, indigo on light indigo), name 14px/600 + email 13px secondary (ellipsis), icon button `LogOut` (`aria-label` / `title` "Log out", same style as `.modal-close`), `logout()` + `navigate('/')` like in `Overview`; extracted into `DashboardSidebar/DashboardSidebarUser.tsx` (next to the sidebar like `Header/HeaderMenu.tsx`, styles stay in `DashboardSidebar.scss`). `DashboardHeader` will only have the page title + mobile burger. Browser: block at the bottom, long email truncated, hover OK; Logout not clicked (would end the test session). `Overview` still has its own Logout button — remove with the header work.
- Role badge for everyone (user's decision: boilerplate shows it, real projects decide): `.user-name-row` (name shrinks with ellipsis + `.user-role` badge `flex-shrink: 0`, `max-width: 80px` + ellipsis, `title` = full role, 11px/600 indigo on light indigo, `capitalize`). Browser: test account role is `user`. Long name + `admin` → name ~61px ("Alexan…"); long name + long role → name 27px ("A…") — text area is only ~115px wide; tried role on its own line under email (block 76 → 102px) — reverted by user's decision, badge stays next to the name.
- `DashboardHeader` (`header`, sticky top, z-index 10): 72px (bottom border lines up with the sidebar logo block), white, padding 32px → 20px ≤767px; `h1.dashboard-header-title` 20px, ellipsis. Title from a `pageTitles` map by `pathname` (trailing slash ignored, unknown → empty) — app uses `BrowserRouter`, so no `useMatches` / route `handle`. `Overview` cleaned: `HeroPage`, breadcrumbs, Logout button and `useAuth` / `useNavigate` removed — only `<title>` + empty `.section-overview`. Browser: Overview / Profile / Change Password titles, `/dashboard/profile/` OK; 390px no overflow, header sticks on scroll. Notes: browser tab says "Dashboard", header says "Overview"; `Profile` / `ChangePassword` stubs have no `<title>` yet.
- Sidebar user block: role (secondary 13px, capitalize) on the second line instead of email; name gets the full first line (user's decision; badge-next-to-name variant dropped).
- Header user menu (user's choice, like a reference screenshot; sidebar user block stays too; no notifications bell for now): `DashboardHeader/DashboardHeaderUser.tsx` on `ui/DropDown` (`align='right'`) — pill trigger (avatar 32 + name + role + `ChevronDown`, rotates when open; name/role hidden ≤767px), header block (avatar 40 + name + email), items Account settings (`UserCog`, `/dashboard/profile`) and Sign out (`LogOut`, `divider`, `danger`, `logout()` + `navigate('/')`). Title gets `flex: 1`.
- `ui/DropDown` extended (was unused anywhere): optional `header`, `className`, item `icon` / `divider` / `danger`; closes on Esc and on link click (before: stayed open after `Link` navigation); items are `display: flex` with 10px gap; button items `type='button'`.
- New `components/ui/Avatar` (`name`, `src`, `size` = 36, `className`; image or initials from `name`; class `.avatar`) — UI primitive with no `useAuth` (user's decision: `components/Dashboard` is only for the dashboard frame; first was `Dashboard/DashboardAvatar` reading `useAuth`). Used in sidebar user block, header trigger (32) and menu header (40) as `<Avatar name={user?.name} src={user?.userPicture} />`; `.user-avatar` styles removed from `DashboardSidebar.scss`.
- Browser (temp server 5179): menu opens on click, closes on Esc / outside click / Account settings (→ `/dashboard/profile`, title "Profile"); 390px — trigger shows only avatar + chevron, menu 260px fits (110–370px), no overflow. Sign out not clicked (would end the test session).
- To do later: notifications bell in the header (needs backend API).
- New `components/ui/Clock` (`locale` = `'en-US'`, `className`): `<time>` with time (`01:41 PM`, 14px/600, tabular numbers) and date with weekday (`Fri, Nov 27, 2026`, 12px secondary); updates every second via `setInterval`. In `DashboardHeader` left of the user menu (`.dashboard-header-clock`, right-aligned), hidden ≤767px. Browser: 1920px and 900px shown, 390px hidden, no overflow. Minute rollover not watched live.
- Floating sidebar (user's choice, like a reference screenshot): 12px from viewport edges (`sticky; top: 12px; height: calc(100vh - 24px)`), white card with border, `--radius-lg`, no shadow (removed by user's request). Header: no border, page background (`background-2`), `margin-top: 12px`.
- Sidebar colors in CSS variables on `.dashboard-sidebar` (`--sidebar-background`, `-border`, `-text`, `-text-secondary`, `-section-title`, `-hover-background`, `-active-background`, `-active-text`, `-badge-background`, `-badge-text`) — a dark sidebar is a variable override. Checked by setting dark values in DOM: everything recolors except the logo (dark text image — a dark sidebar needs a light logo).
- Global `p, span, a, li { color; font-size: 16px; line-height: 160% }` in `main.scss` stops spans inheriting from their link — `.nav-label` gets `color` / `font-size` / `font-weight: inherit`, `.user-name` its own color; explicit line-heights on sidebar texts.
- Nav sections: `navSections` (`{ title?, items }`) — General (Overview) / Account (Profile); titles 11px uppercase. Item `badge?: number` → red pill on the right (`99+` above 99); no real data yet (checked with a badge injected in DOM).
- Border radius unified with Home (user's request): cards `--radius-lg` (sidebar, dropdown menu), controls `--radius` (nav links, header user trigger — was a 999px pill, dropdown items — was 6px), pills / circles only for badges and avatars.
- Sidebar logo 140 → 116px (user's request).
- Tried sidebar user block side padding 12px — reverted to 24px (user: 24 looked better, aligned with logo and nav icons).
- Header user trigger: white background like the sidebar, closed and open (user's request); hover and open state only darken the border (`--color-border-hover`), chevron rotates when open.
- Mobile sidebar (≤1024px): open state `isSidebarOpen` in `DashboardLayout` (class `sidebar-open`); `DashboardHeader` gets `isMenuOpen` / `onMenuClick` → burger button (`Menu`, 40px, white, left of the title, `aria-expanded`); `DashboardSidebar` gets `onClose` → X button in the logo block (≤1024px only) and closes on nav link click. The same sidebar card becomes `position: fixed` (12px from top / left / bottom, 280px, max `100vw - 24px`), slides in from the left (`translateX` + `visibility`, 0.3s, like `HeaderMobileMenu`); `.dashboard-overlay` (z 50, sidebar z 51) closes on click; Esc closes; body scroll locked while open; closes automatically when the viewport grows past 1024px (`matchMedia`). Browser (iframes 900 / 390px): burger shown, panel opens / closes on Esc, overlay, X, link click (→ `/dashboard/profile`, title "Profile"), scroll lock on / off, no horizontal overflow; desktop 1920px — burger, X, overlay hidden, sidebar sticky.
- Edge spacing unified to 12px (user's choice): ≤1024px (where the sidebar becomes a slide-in panel) header `0 12px`, content `12px` all sides — same as the sidebar's 12px from the viewport edge (was 32px at 768–1024 and 20px ≤767). Desktop (>1024px) header / content 32px unchanged. Browser (iframes 390 / 900 / 1024 / 1200): burger at 12px, 32px only above 1024, no overflow.
- Header ≤1024px (user's choice): no `margin-top`, `height: auto`, `padding: 12px` → 70px tall, burger 40 → 46px, `.user-trigger` `min-height: 46px` (was 42px on mobile without name/role) — burger and user button sit exactly 12px from top / left / right. Desktop unchanged (72px, `margin-top: 12px`, aligned with the sidebar logo block). Browser (iframes 390 / 900 / 1200): 12px top / sides on 390 and 900, desktop as before, no overflow.
- `.dashboard-content` top padding removed (user's idea: header is transparent, its own spacing already separates it): `0 32px 32px` → `0 12px 12px` ≤1024px. Gap from header buttons to content: 13px desktop (content starts at 84px, in line with the sidebar logo block border), 12px ≤1024px.
- Dashboard 404: `pages/Dashboard/NotFound/DashboardNotFound.tsx` (+ `.scss`; component name avoids a clash with the public `NotFound` in `App.tsx`), route `path="*"` last inside `/dashboard`. White centered card (`--radius-lg`): `SearchX` icon in light indigo circle, h2 "Page Not Found", text, "Back to Overview" → `/dashboard`; `<title>` "Page Not Found | …". `DashboardHeader` fallback title for paths missing in `pageTitles` `''` → `'Page Not Found'` (new dashboard pages must be added to `pageTitles`). Browser: `/dashboard/unknown/deep` — sidebar + header, no public header, no active nav item, button → Overview; 390px no overflow; public unknown URL still → public 404.
- Found: global `BannerStack` (bottom-left) covered the sidebar user block in the dashboard — solved below.
- Verification reminder moved into the dashboard (as planned 2026-11-18): `VerificationBanner` (same name, same send logic — Sending… / error / 429 / Sent) is now an in-flow card at the top of `.dashboard-content` (white, border, `--radius-lg`; icon in light indigo circle, title "Verify your email", text, button, X close — hidden until reload), margin-bottom 24px → 12px ≤1024px; ≤767px stacked with full-width button and X in the top-right corner. No longer uses `ui/Banner`; removed from the public site.
- Verification strip restyled (user: looked like a popup): pale red background `--color-background-error` + border `#FECACA`, icon in a light red circle (`--color-error`); `btn-verify` button red to match (`--color-error`, hover `#B91C1C`, focus `--focus-ring-error`; user's request), `btn-sent` stays green. Close button hidden with CSS only (`.banner-close { display: none }`) — markup and `isOpen` logic kept so it can be turned back on. Browser: desktop and 390px OK.
- `BannerStack` moved out of `App.tsx` into the layouts (user's choice): `PublicLayout` — `bottom-left`, `DashboardLayout` — `bottom-right` (no overlap with the sidebar user block); both hold only `CookiesPopup` (state lives in `CookieConsentContext`). Every route is inside one of the two layouts.
- Browser (temp server 5179, consent removed for the test and restored after): dashboard — strip above content, cookie banner bottom-right, X hides the strip; public `/` — no verification, cookie banner bottom-left; 390px dashboard — stacked strip, no overflow. "Send verification email" not clicked (sends a real email). Note: `BannerStack` keeps 10px edge offsets (dashboard uses 12px).

### Before 2026-10-16 (from git, branch `dev`)
- `8713b75` Added error output to forgot form
- `0f479fa` Added full auth functionality
- `56b9469` Added verification
- `1660750` Added reset password functionality
- `9a9caf4` Added verification banner and profile component
