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
- `src/components/ReefField.tsx`: the particle reef in the hero.
- `src/components/Motion.tsx`: scroll choreography. Elements opt in with `data-*` attributes (`data-reveal`, `data-rise`, `data-parallax`, `data-clip`, ...). Content is fully visible without JavaScript or with reduced motion.
- `public/`: brand marks, team portraits (`-color` versions show on hover), the origin photo.
- `Assets/`: original source media, not served.

Launch status and compliance notes: `checklist.md`.
