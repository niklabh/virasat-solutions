# Editing guide for AI assistants

This is the plain static website for Virasat Solutions (HTML, CSS and vanilla JS, with no build step). It is hosted on GitHub Pages at https://virasatsolutions.in, and every push to `main` goes live. The person asking for changes is usually non-technical, so explain what you changed in plain language.

## Rules

- **The header, top contact bar, footer, floating WhatsApp button and lightbox are duplicated in every `*.html` page.** A change to any of them (phone, email, address, registration numbers, nav links) must be made in every HTML file. Edit them in `index.html`, then run `python3 scripts/sync-layout.py`, which copies the header and footer blocks into all other pages. Verify with `grep`.
- **Do not invent facts.** The client brief forbids made-up certifications, lab-testing claims, institutional clients, testimonials, statistics or standards-compliance claims. Use only content the client has provided. Ask if you are unsure.
- Keep **product specifications** (dimensions and materials supplied by the client, shown in `.spec-block` and `.spec` elements) separate from **general guidance** (the Knowledge Centre).
- Avoid repeating the same content on one page.
- **Design:** navy `#02283F`, matte gold `#C79A4B`, warm ivory and soft grey. Use the existing CSS variables and classes in `css/style.css` instead of new colours or inline styles. Keep the look minimal and premium.
- **No shopping cart, prices or payment features.** The site works on enquiries only. The enquiry form sends through a Cloudflare Worker in `worker/` (deploy with `npx wrangler deploy` from that folder; see README), or opens WhatsApp. The Worker is not part of GitHub Pages: changing it needs a separate deploy.
- **Images:** convert to WebP (see `README.md`). Never commit the large originals. `clientdata/` is git-ignored and private.
- When adding a page, copy an existing page as the starting point, add it to the nav and footer in `index.html` where relevant, run `scripts/sync-layout.py`, then run `python3 scripts/build-sitemap.py`.
- Knowledge Centre articles are separate pages named `knowledge-<topic>.html`, each listed as a card in `knowledge-centre.html`.
- **SEO:** each page has a unique `<title>` (60 characters or fewer) and meta description (160 or fewer), repeated in the `og:` and `twitter:` tags and in the page's JSON-LD block (which also holds its breadcrumb). Keep them in sync when you change one. Share images are 1200×630 JPEGs in `assets/img/og/` (default: `assets/img/brand/og-image.jpg`). After adding pages or product photos, rebuild `sitemap.xml` with `python3 scripts/build-sitemap.py` (it lists every page and its product photos).
- Keep it mobile-friendly. Check widths of about 375px and 1280px.

## Business details (single source of truth)

- Name: Virasat Solutions. Tagline: Preserving Excellence
- Proprietor: Swasti Rani
- Address: H4/404, Valley Shilp, Sector 36, Kharghar, Navi Mumbai, Maharashtra 410210
- Phone / WhatsApp: +91 98117 52604 (`tel:+919811752604`, `https://wa.me/919811752604`)
- Email: virasatsolutions.india@gmail.com
- Registration No.: 2610300321009076 · MSME: MH-27-0249703 · GSTIN: 27AUCPR1941D1ZT

## Workflow

1. Make the change.
2. Preview it with `python3 -m http.server 8000`.
3. Open a pull request, or commit to `main` if the user asks.
