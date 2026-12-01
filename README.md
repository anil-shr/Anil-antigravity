# Anil Shrestha — Editorial Portfolio & Private Realtime CMS

Swiss-editorial multi-page portfolio and private Realtime CMS for **Anil Shrestha** (`https://anilshrestha11.com.np/`), architected for **$0/month** production hosting on GitHub + Vercel / Cloudflare Pages + Supabase Free Tier.

## Routes Implemented

### Public Portfolio (8 Primary Routes + Case Study + 5 Tool Sub-Routes)
- `/` — Asymmetric Swiss split hero, curated mixed-ratio work grid, services editorial index, typographic skill columns
- `/about` — Biography, studio philosophy, 4-stage methodology, career timeline, verified social profiles
- `/skills` — Typographic multi-column discipline & software index + technical handoff standards
- `/services` — Editorial index rows (`01`–`04`) with deliverables matrices and engagement timelines
- `/work` — Discipline-filterable & searchable archive respecting each project's `aspect_ratio` and `object_fit`
- `/work/:slug` — Editorial case study detail with metadata grid, brief/approach/solution narrative, deliverables, lightbox, and prev/next pagination
- `/games-tools` — Directory of 5 standalone utilities & monochrome arcade tools:
  - `/games-tools/nepali-date-converter` — Bidirectional B.S. ↔ A.D. converter (2000–2090 B.S.) + live Nepal Standard Time (UTC+5:45)
  - `/games-tools/color-palette-studio` — Swiss color harmony studio, swatch locking, WCAG 2.1 AA/AAA contrast audit, CSS token export
  - `/games-tools/type-scale-calculator` — Modular fluid typography & CSS `clamp()` generator
  - `/games-tools/dino-runner` — 60fps monochrome canvas endless runner
  - `/games-tools/snake-arcade` — 60fps grid Snake canvas game with keyboard & touch D-pad
- `/resume` — Print-optimized Curriculum Vitae sheet with one-click Print / Save as PDF
- `/contact` — Direct project inquiry form wired to CMS inbox + Pokhara studio NPT clock & WhatsApp link

### Private Realtime CMS
- `/admin/login` — Supabase Auth (or local preview credentials `admin@anilshrestha11.com.np` / `editorial2026` when env vars are unset)
- `/admin` — Full Realtime CRUD for Projects (including `aspect_ratio` and `object_fit` framing preview), Services, Skills & CV Experience, Media Library, Inquiries Inbox, Profile & Social Links, and Site Settings.

## Zero-Cost Production Deployment ($0/month)

1. **Supabase Free Tier:**
   - Open your Supabase project SQL Editor and run [`supabase/schema.sql`](./supabase/schema.sql).
   - In **Authentication → Users**, create your private admin email/password account.
   - Copy your Project URL and Anon Key into `.env` (see `.env.example`).
2. **Vercel or Cloudflare Pages:**
   - Connect your GitHub repository.
   - Build command: `npm run build` | Output directory: `dist`.
   - Set environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
   - SPA routing rewrites are preconfigured in [`vercel.json`](./vercel.json) and [`public/_redirects`](./public/_redirects).

## Local Development

```bash
npm install
npm run dev
```

## Verification

```bash
npx tsc --noEmit
npm run build
```
