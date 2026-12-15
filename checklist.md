# Team BlackReef website: launch checklist

Security, compliance and launch-readiness for the Team BlackReef company site
(Next.js 16, App Router, statically prerendered). Each item gives its current
state and the date it was last checked against the code or a running build.
Tick an item only when it is satisfied. Re-check anything marked
"verify on deploy" against the real domain.

How items were verified on 2026-10-09: `next build`, `next start`, `curl`
against the production server, and a headless Chromium pass (console, keyboard,
reduced motion, JavaScript disabled, 360px and 1440px viewports).

## 1. Security

The site is static apart from one endpoint, `POST /api/contact`, which takes
untrusted input from the public form.

- [x] **No secrets in source**: the only secrets (`RESEND_API_KEY`,
      `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `DISCORD_ENQUIRY_WEBHOOK_URL`)
      are read from `process.env` in `src/app/api/contact/route.ts` and
      `src/lib/discord.ts`. `.env*` is gitignored. A grep of `src/`,
      `next.config.ts` and `public/` for common key prefixes finds nothing.
      Last verified 2026-10-09.
- [x] **Git history is clean**: one commit (the create-next-app scaffold), no
      env files. Rerun `git log --all -p | grep -E "re_|sk-|AKIA"` before the
      first push. Last verified 2026-10-09.
- [x] **No database, accounts or sessions**: nothing is stored, so row-level
      security, record access, password hashing and session cookies are N/A.
      Recheck if a CMS, login or database is ever added.
- [x] **Validate all input server-side**: `validateEnquiry()` in
      `src/lib/contact.ts` is shared by the form and the route. Last verified
      2026-10-09 with curl:
      - name 1-100 characters, email ≤ 254 and email-shaped, company ≤ 120
      - `service` must be one of the fixed options
      - message 10-5000 characters; `consent` must be `true`
      - non-JSON content type → `415`; malformed JSON → `400`; body over 16 KB
        → `413`; invalid fields → `400` with per-field messages
- [x] **Rate limit the form**: 5 requests per IP per 15 minutes, then `429`
      with a plain-language message. In-memory per instance, so it resets on
      restart and is not shared between serverless instances. Verified: the
      6th request returned `429`. Last verified 2026-10-09.
- [x] **Bot protection**: hidden honeypot field `website`; a filled honeypot
      gets a silent `200` and nothing is sent. No CAPTCHA (deliberately: it
      would need a third-party script and consent). Last verified 2026-10-09.
- [x] **Cross-site posts rejected**: a request whose `Origin` host differs from
      the site's host gets `403`. Verified with `Origin: https://evil.example`.
      Last verified 2026-10-09.
- [x] **Header injection blocked**: line breaks are stripped from the name
      before it goes into the email subject; the visitor's address is only used
      as `reply_to`. Email body is plain text. Last verified in code 2026-10-09.
- [x] **Trim API responses**: errors return a fixed `{ "error": "..." }`. Email
      provider failures are logged server-side by status code only and return a
      generic `send_failed`. No stack traces or provider messages reach the
      client. Last verified 2026-10-09.
- [x] **Escape user content**: form input is never rendered as HTML. The only
      `dangerouslySetInnerHTML` is the fixed Organization JSON-LD in
      `src/app/layout.tsx`. Last verified 2026-10-09.
- [x] **Security headers**: set for every path in `next.config.ts`:
      Content-Security-Policy, Strict-Transport-Security (2 years, preload),
      X-Content-Type-Options, X-Frame-Options `DENY`, Referrer-Policy,
      Permissions-Policy (camera, mic, geolocation, payment off) and
      Cross-Origin-Opener-Policy. `X-Powered-By` removed. Verified with
      `curl -I`. Last verified 2026-10-09.
- [ ] **CSP without `'unsafe-inline'` scripts**: not satisfied, by choice. Next
      inlines bootstrap scripts, and removing `'unsafe-inline'` needs a
      per-request nonce, which would make every page dynamic. Risk is low: no
      user content is rendered as HTML and no third-party scripts load. Revisit
      if the site ever renders user-generated content.
- [x] **Force HTTPS**: `http://` on both `teamblackreef.com` and
      `www.teamblackreef.com` returns `308` to HTTPS, the apex redirects to
      `www`, and HSTS is sent. Last verified on the custom domain 2026-10-11.
- [x] **Scan dependencies**: `npm audit --omit=dev` reports 0 vulnerabilities.
      The full audit lists 5 high-severity issues in dev-only tooling
      (`braces`, via ESLint); none ship to the browser or server. Last verified
      2026-10-09.
- [x] **No exposed source maps**: `productionBrowserSourceMaps: false`; no
      `.map` files in `.next/static` after build. Last verified 2026-10-09.

## 2. Privacy and legal (Mauritius)

The Data Protection Act 2017 applies to personal data collected through the
contact form.

- [x] **Privacy policy published** at `/privacy`: controller, what is
      collected, purpose and legal basis, processors and overseas transfer,
      retention (24 months), data-subject rights, how to complain to the Data
      Protection Office, cookies, changes. Linked from the footer and the form.
      Last verified 2026-10-09.
- [x] **Consent at the point of collection**: required checkbox on the contact
      form linking to the policy; the server rejects submissions without it.
      Last verified 2026-10-09.
- [x] **Data minimisation**: the form asks for name, email and message;
      company is optional; there is no budget field, since price is discussed
      on the first call. Enquiries are emailed and copied to a private Discord
      channel; the site itself stores nothing. Delete them from Discord as well
      as the inbox after 24 months, or when someone asks. The
      IP address is held in memory for rate limiting only. Last verified in
      code 2026-10-09.
- [x] **No cookies, analytics or trackers**: no cookies are set, no
      third-party scripts load (fonts are self-hosted by `next/font`), so no
      cookie banner is needed. Recheck if analytics are added. Last verified
      2026-10-09.
- [ ] **Have the privacy policy reviewed**: written in good faith from the Act;
      have someone qualified confirm it before launch, and confirm the 24-month
      retention period and the email provider's transfer safeguards.
- [ ] **Company details in the footer**: `src/lib/site.ts` holds `legalName`
      ("Team BlackReef") and an empty `brn`. Once the company is
      registered, add "Ltd" and fill in the Business Registration Number; the footer then
      switches from "Based in Mauritius" to "Registered in Mauritius, BRN …".
- [ ] **Register with the Data Protection Office** if the company is required
      to as a controller. Confirm with the DPO guidance.

## 3. Production-credibility signals

- [x] **View-source isn't empty**: all pages are statically prerendered server
      components; the client components are islands (nav, hero canvas,
      form, motion). With JavaScript disabled `/services` still renders 3,500+
      characters of content. Last verified 2026-10-09.
- [x] **Custom 404 page**: `src/app/not-found.tsx`, returns status `404`,
      `noindex`. Last verified 2026-10-09.
- [x] **Fonts load without a flash**: Archivo (with its width axis) and
      Unbounded (800/900, headlines) are self-hosted at build time by
      `next/font/google` with metric-matched fallback. No CSP change needed.
- [x] **Unique page titles**: template `"%s | Team BlackReef"`; the home page uses
      an absolute title. Checked in the rendered HTML for all five pages. Last
      verified 2026-10-09.
- [x] **Meta descriptions**: every page sets its own. Last verified 2026-10-09.
- [x] **Open Graph and Twitter images**: `public/og.png` (1200×630) with alt
      text, set on every page by `pageMetadata()` in `src/lib/seo.ts`. Each
      page has its own `og:title`, `og:url` and description. Last verified
      2026-10-11.
- [x] **Structured data**: built in `src/lib/seo.ts`. Every page carries a
      `ProfessionalService` (the business, with founders and contact point) and
      a `WebSite`; the home page adds `FAQPage`; `/services` lists each
      `Service`; `/about` lists each team member as a `Person`; subpages carry
      a `BreadcrumbList`. Last verified 2026-10-11.
- [x] **Exactly one `<h1>` per page**: checked in the browser on `/`,
      `/services`, `/about`, `/contact`, `/privacy`. Last verified 2026-10-09.
- [x] **Canonical tags**: each page sets `alternates.canonical`, resolved
      against `metadataBase`.
- [ ] **`NEXT_PUBLIC_SITE_URL` set**: it was set in Vercel on 2026-10-11, but on
      2026-12-15 the live sitemap listed `http://localhost:3000`. Production
      builds now default to `https://www.teamblackreef.com`. Check the sitemap
      and the other Vercel settings after the next deploy.
- [x] **`llms.txt`**: `public/llms.txt`. Last verified 2026-10-09.
- [x] **`robots.txt`**: allows everything except `/api/`, points to the
      sitemap. Last verified 2026-10-09.
- [x] **`sitemap.xml`**: lists the five public pages with `<lastmod>` dates
      from `lastModified` in `src/lib/seo.ts`; bump a date when that page's
      content changes. Last verified 2026-10-11.
- [x] **Favicon and touch icon**: `src/app/icon.svg`, `src/app/apple-icon.png`.
- [x] **`lang` attribute**: `<html lang="en">`.
- [x] **Alt text**: every `<img>` has an `alt`. Content images are described;
      the colour copy of each portrait (shown on hover) and the CTA badge use
      `alt=""` because they duplicate or decorate. Checked in the browser on all pages. Last verified
      2026-10-09.
- [x] **No console errors**: no errors on any page while scrolling the full
      length, or across client-side navigation (`/` → `/about` → `/services`
      → `/`). The 404 page logs the expected 404 for its own document. Next
      logs "preloaded but not used" warnings for CSS it prefetches for linked
      routes; these are framework warnings, not errors. Last verified
      2026-10-09.
- [ ] **Real-browser pass**: check Safari on iPhone and Mac, and Firefox.
      Verification so far was headless Chromium only.

## 4. Accessibility

- [x] **Colour contrast meets WCAG AA**: the site is white on black. Body and
      muted text is 74% white on black (about 11.5:1), the weakest text token
      (`--fg-faint`, 60% white) is 7.4:1, errors are 8:1. The scroll-lit
      manifesto words still start at 40% opacity (about 3.7:1, large text).
      Computed from the tokens in `globals.css`, not re-run through an
      automated checker after the 2026-10-12 reskin.
- [x] **Keyboard**: skip link first, then a logical order through nav and
      form; every focused element shows a visible ring. FAQ uses native
      `<details>`. The mobile menu closes on Escape. Last verified on
      `/contact` 2026-10-09.
- [x] **Form errors**: messages appear inline next to each field, linked
      with `aria-describedby`, fields get `aria-invalid`, and focus moves to
      the first problem. The send status is announced through `role="status"`.
      Last verified 2026-10-09.
- [x] **Interactive service widgets** (`src/components/widgets/`): real
      buttons, `role="tablist"` with arrow/Home/End keys, `aria-pressed`
      filters, 44px touch targets, visible focus rings and `aria-live` status
      messages. Default state renders without JavaScript; reduced motion
      removes the count-up, auto-advance and transitions. Clicked through in
      headless Chromium at 1440, 768 and 360px on 2026-10-12; not tested with a
      screen reader.
- [x] **Reduced motion respected**: smooth scrolling, the scroll scenes, the
      particle animation and the phone demo cycling are all off with
      `prefers-reduced-motion: reduce`, and no content stays hidden (0 hidden
      animated elements). Last verified 2026-10-09.
- [x] **Content without JavaScript**: every animated element is fully visible
      in the server markup; hidden start states are only applied by
      JavaScript. Last verified 2026-10-09.
- [x] **Phones**: no horizontal scroll and no text under 12px on any page at
      320px (iPhone SE), 393px (iPhone 15) and 430px (Pro Max). The hero reef
      sizes itself to the space above the headline so it never sits behind
      text on short screens. Footer links have taller tap areas, and the
      services sub-nav fades at the edge to show it scrolls. Last verified on
      the deployed site 2026-10-09 (headless Chromium with touch emulation).
- [ ] **Screen reader pass** with VoiceOver and NVDA.

## 5. Performance

- [x] **Static pages**: every page is prerendered (`○` in the build output);
      only `/api/contact` runs on demand.
- [x] **JavaScript**: about 230 KB gzipped on the home page, of which GSAP,
      ScrollTrigger and Lenis are the largest additions to React and Next.
      Last verified 2026-10-09.
- [x] **Media**: portraits and the origin photo are WebP (about 15-90 KB
      each). There is no video on the site (removed 2026-10-12);
      `/media/*` is still cached for a year because `origin.webp` lives there.
- [x] **Animations pause off-screen**: the hero canvas stops when scrolled away
      or the tab is hidden.
- [x] **Lighthouse on the deployed site** (Lighthouse 12.8.2, headless
      Chrome, live `www.teamblackreef.com`), as Performance / Accessibility /
      Best practices / SEO:
      - `/` mobile 97 / 100 / 100 / 100 (LCP 2.5 s, TBT 110 ms, CLS 0)
      - `/` desktop 100 / 100 / 100 / 100 (LCP 0.5 s)
      - `/services` mobile 98 / 100 / 100 / 100
      - `/about` mobile 97 / 100 / 100 / 100
      - `/contact` mobile 98 / 100 / 100 / 100
      - `/privacy` mobile 99 / 100 / 100 / 100
      The home page's accessibility deduction was contrast in two scroll
      effects: unread manifesto words started at 14% opacity and unlit
      process steps at 35%. Manifesto words now start at 40% (about 3.7:1,
      above the 3:1 needed for large text) and unlit steps switch the heading
      to graphite instead of fading. Accessibility is now 100 on every page.
      Last verified 2026-10-11. **Not re-run after the 2026-10-12 black
      reskin** (new display font, grain overlay, SVG ink filter): recheck on
      deploy.

## 6. Before launch

- [ ] Set up `contact@teamblackreef.com` (the site, `public/llms.txt` and
      `CONTACT_TO_EMAIL` all use it as of 2026-10-11) as a forward in Namecheap
      and confirm a test email arrives.
- [ ] **Contact form email**: Resend account created, `teamblackreef.com`
      verified, and `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and
      `CONTACT_FROM_EMAIL` set in Vercel production (2026-10-11). Recheck they
      are still set, since `NEXT_PUBLIC_SITE_URL` was missing on 2026-12-15, then
      send one real test enquiry through `/contact` and confirm it arrives.
- [ ] Confirm team roles. Everyone is listed as "Co-founder" in
      `src/lib/site.ts`; replace with real titles if wanted.
- [ ] Confirm the timelines in the FAQ (3-6 weeks for websites, 2-4 months for
      apps) and the "reply within one business day" promise match how the team
      will actually work.
- [ ] Get consent from everyone shown in photos, including everyone visible in
      the Finnovate Hackathon team photo on the home page (`public/media/origin.webp`),
      such as the people working behind the team.
- [x] Add a custom domain in Vercel and update `NEXT_PUBLIC_SITE_URL` to it:
      `www.teamblackreef.com` serves production, the apex redirects to it, and
      `NEXT_PUBLIC_SITE_URL` points at it. Security headers, the cross-origin
      `403` on `/api/contact` and the custom 404 rechecked on the domain.
      Last verified 2026-10-11.
- [x] Submit the sitemap in Google Search Console: submitted 2026-10-11
      (first status "Couldn't fetch" is normal; recheck it reads as Success).
- [ ] **Email signatures**: once `public/email/badge.png` is live on
      `www.teamblackreef.com`, everyone installs their signature from the
      email kit zip and sends a test email to a phone.
- [ ] Set up a Google Business Profile and add the site to Bing Webmaster
      Tools. (LinkedIn company page added to the footer, contact page and
      `sameAs` on 2026-10-11.)
