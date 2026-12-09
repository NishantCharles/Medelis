# Medelis Healthcare

The website and admin panel for Medelis Healthcare, a pharmaceutical company: a product catalogue of therapeutic ranges and SKUs, insights, and enquiry forms for distributors, stockists and franchise partners.

**See it:** [the website](https://nishantcharles.github.io/Medelis/) · [the admin panel](https://nishantcharles.github.io/Medelis/admin/)

This is a public demo, built as a static site. The website shows the real catalogue. The admin panel runs on sample data in your browser: made-up enquiries, FAQs, testimonials and partner logos alongside the catalogue. There is no backend, no account and no customer data here. The forms check what you type and then say so, but nothing is sent or saved.

## What's in it

| Path | What it is |
|---|---|
| [`src/app/(public)`](src/app/(public)) | The website: home, therapeutic ranges, product pages, insights, franchise and contact pages. |
| [`src/app/admin`](src/app/admin) | The admin panel: dashboard, products, ranges, insights, FAQs, testimonials, partner logos, enquiries and their status, contact details, legal pages, SEO overrides. |
| [`src/content`](src/content) | The catalogue and page copy the site is built from. |
| [`src/demo`](src/demo) | The demo's sample data (`tables.ts`) and the notices that stand in for saving. |
| [`design`](design) | The original homepage design. |

The production app keeps its data on its own server, which is not part of this repository.

## Run it

```bash
npm install
npm run dev       # http://localhost:3000 (website) and /admin/ (panel)
npm run build     # static export into out/, served under /Medelis/
npm run deploy    # build, then publish out/ to the gh-pages branch
```

## Credits

- **Nishant David Charles**: product design and design direction for the website and the admin panel; the website's front end.
- **Harshit Mathur**: the admin panel's build and the server behind it, which stays private. With **Krishan Joshi** and **Meena**.

Built with the team at Microlent Systems.

Next.js 15 · React 19 · TypeScript · Tailwind CSS v4 · Zod
