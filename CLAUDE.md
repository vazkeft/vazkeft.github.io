# Vazkeft website

Zero-build static site for Vazkeft LLC (cybersecurity research and
engineering). Plain HTML pages in folder/index.html form, one stylesheet
(`css/site.css`), one vanilla script (`js/site.js`). Dark-first monochrome
design with `#e50914` red as a sparing accent. See README.md for structure.

## Rules

- No fabricated company facts: no invented CAGE/UEI numbers, certifications,
  clearances, contract awards, customer names, team size, metrics, addresses,
  or phone numbers. Identifiers in `contracting/index.html` stay "Available on
  request" until real data exists.
- Public contact is `vazkeft@gmail.com` (mailto only). No phone, street
  address, or form backend.
- Keep the site fully static: no build step, no frameworks, no CDN JavaScript,
  vanilla JS only. Google Fonts `<link>` is the only external resource.
- Never use the em-dash character (U+2014) or its HTML entity anywhere: copy, meta
  tags, alt text, CSS or JS comments. Avoid en-dashes too. Rewrite the
  sentence instead.
- Respect `prefers-reduced-motion` for any animation, and keep all content
  visible without JS (initial hidden states only under `html.js`).
- Use root-absolute paths (`/css/...`, `/capabilities/...`).
- Header and footer are duplicated in every page; edit all pages together.
- Asset versioning: after changing `css/site.css` or `js/site.js`, bump the
  `?v=YYYYMMDDNN` query on their links in every HTML file.
- New pages need a unique title, meta description, canonical, OG/Twitter tags,
  and an entry in `sitemap.xml`.

## Deployment

This one repo feeds two independent sites from `main`: vazkeft.com (Cloudflare
Pages project `vazkeft-com`) and vazkeft.github.io (GitHub Pages workflow). Both
publish the output of `scripts/stage.sh`. Never add a `CNAME` file: the
github.io site must not claim vazkeft.com. Changes go through a PR.

## Development

No install. Serve the repo root with any static server, for example
`python -m http.server 8080`, then open http://localhost:8080/.
Before committing, scan for em-dashes (PowerShell:
`Select-String -Path **\*.html,css\*,js\* -Pattern ([char]0x2014)`).
