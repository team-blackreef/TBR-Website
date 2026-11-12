# Team BlackReef website

Company site for Team BlackReef, a software studio in Mauritius. Next.js 16 (App Router), plain CSS modules, GSAP + Lenis for scroll motion.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Copy `.env.example` to `.env.local` and fill it in (see the file for what each value does).

## Where things live

- `src/lib/site.ts`: company details, services, process, FAQ and team. Most copy changes happen here.
- `src/app/*`: pages (`/`, `/services`, `/about`, `/contact`, `/privacy`) and `api/contact`.
- `src/app/globals.css`: colours, the type scale (Newsreader for headings, Geist for text) and buttons. The page is a black sheet with rounded lower corners; the light footer sits behind it and is revealed as you scroll.
- `src/components/Motion.tsx`: scroll choreography, the same on phones as on desktop. Elements opt in with `data-*` attributes (`data-reveal`, `data-rise`, `data-tilt`, `data-zoom`, `data-count`, ...); on touch screens, lists marked `data-touch-focus` light up the item in the middle of the screen in place of hover. Hover styles only apply on devices that hover, and every one also shows on tap. Content is fully visible without JavaScript or with reduced motion.
- `src/components/widgets/`: the interactive demo on each service page. Switching views morphs (`morph.ts`, with React's `<ViewTransition>`; the styles are at the end of `globals.css`), and the option pills slide (`Segmented.tsx`).
- `src/components/ServiceCards.tsx` and `Carousel.tsx`: the home page service cards and the carousel that holds them, matched to the Framer design. The icons in them are Phosphor (`src/components/Phosphor.tsx`); the three people in the team access card are Unsplash photos in `public/media/people/`.
- `src/components/ReefField.tsx`: the particle reef on the 404 page.
- `public/`: brand marks, team portraits, the origin and hackathon photos, and the grayscale reef and ocean photos (`public/media/reef.webp`, `waves.webp`, `water.webp`, from Unsplash).
- `public/team/avatar/`: square head-and-shoulders crops of the portraits in `public/team/color/`, used wherever a founder appears in a circle. When a portrait is added or changed, measure where its head sits, update the list in `scripts/avatars.mjs`, and run `node scripts/avatars.mjs`.
- `Assets/`: original source media, not served.

## NFC business cards

Each founder has a contact card at `/team/<slug>` (e.g. `/team/josh`). Its "Save contact" button serves `/team/<slug>/contact.vcf`, a vCard 3.0 file that opens a "Create New Contact" sheet on iPhone and imports into Contacts on Android. Both are built from the `team` entry in `src/lib/site.ts`; add `email` and `phone` there to include them. The contact photo is `public/team/card/<slug>.jpg` (square JPEG, about 360px).

To program a card, write a single URL record such as `https://www.teamblackreef.com/team/josh` with an app like NFC Tools. Use the `www` address, since the bare domain redirects. Test on an iPhone and an Android phone, then lock the tag. Don't change a slug once cards are printed.

Launch status and compliance notes: `checklist.md`.
