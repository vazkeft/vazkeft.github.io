# Vazkeft LLC: company website

Static site for Vazkeft LLC, a cybersecurity research and engineering firm
serving defense and critical-infrastructure missions. One repo, two
independent deployments of the same commit:

| Address | Host | Deployed by |
| --- | --- | --- |
| https://vazkeft.com/ | Cloudflare Pages (project `vazkeft-com`) | Cloudflare's Git integration on push to `main` |
| https://vazkeft.github.io/ | GitHub Pages, no custom domain | `.github/workflows/github-pages.yml` |

Neither redirects to the other. The old source repo, vazkeft/vazkeft.com, is
archived; its history is part of this repo.

No build step, no framework, no package manager. Every page is a plain
`index.html` that the host serves as-is.

## Structure

```
index.html                                   home
capabilities/index.html                      capability index
capabilities/vulnerability-research/index.html
capabilities/offensive-security/index.html   (includes bug-bounty operations)
capabilities/managed-defense/index.html      detection engineering and managed defense
capabilities/secure-delivery/index.html      secure CI/CD and supply chain
mission/index.html
contracting/index.html
careers/index.html
contact/index.html
404.html
css/site.css                                 the whole design system
js/site.js                                   mobile nav, scroll reveals, hero field
assets/vazkeft-mark.svg                      logo used in JSON-LD
favicon.svg  apple-touch-icon.png  og.png  robots.txt  sitemap.xml  .nojekyll
scripts/stage.sh                             copies the public files to _site/ (used by both hosts)
.github/workflows/github-pages.yml           GitHub Pages deploy (vazkeft.github.io)
.github/workflows/checks.yml                 required PR checks: actionlint, gitleaks
docs/screenshots/                            screenshots of the previous (Astro) design (not deployed)
```

URLs are identical to the previous Astro site (`/capabilities/<slug>/`,
`/mission/`, and so on), so existing links keep working.

## Design system

- Dark-first, monochrome (near-black `#0a0a0b`, off-white `#f4f3ef`) with
  light "paper" sections (`.theme-light`) for rhythm. Red `#e50914` is the only
  accent and is used sparingly (marks, index numbers, active lines, primary
  buttons). Small red text uses `#ff3b45` on dark and `#c4070f` on light for AA
  contrast.
- Type: Inter Tight (display and text) and IBM Plex Mono (technical labels),
  loaded from Google Fonts with system fallbacks.
- Strict 12-column grid: section labels sit in columns 1 to 3, content starts at
  column 4.
- Motion: reveal on scroll, hairlines that draw in, and a quiet topographic dot
  field in the home hero. All of it is gated behind the `html.js` class and is
  disabled by `prefers-reduced-motion`.

## Editing

- Header and footer markup is duplicated in every page. When you change one,
  change all eleven HTML files (search for `class="hdr"` and `class="ftr"`).
- Mark the current page in the primary nav with `aria-current="page"`
  (`aria-current="true"` on capability detail pages for the Capabilities link).
- **Asset versioning:** CSS and JS are linked as
  `/css/site.css?v=YYYYMMDDNN` and `/js/site.js?v=YYYYMMDDNN`. After any change
  to either file, bump the version in every HTML file so returning visitors get
  the new file.
- New pages: add a folder with `index.html`, give it a unique `<title>`, meta
  description, canonical URL and OG/Twitter tags, and add it to `sitemap.xml`.
- Do not use the em-dash character anywhere (text, attributes, comments). Avoid
  en-dashes too.

## Local preview

Any static file server from the repo root works, for example:

```
python -m http.server 8080
```

Root-absolute paths (`/css/...`) mean pages must be served from a server root,
not opened via `file://`.

## Deployment

The repo root is the site root. Changes reach `main` only through a pull
request that passes the `lint` and `secrets` checks (ruleset "Protect main").
Every push to `main` then deploys twice:

- **vazkeft.github.io:** `.github/workflows/github-pages.yml` runs
  `scripts/stage.sh` and publishes `_site/` with `actions/deploy-pages`. In the
  repo settings, Pages > Source must be **GitHub Actions**. Do not switch to
  "Deploy from a branch": that would publish `README.md`, `CLAUDE.md` and
  `docs/` as well.
- **vazkeft.com:** Cloudflare Pages project `vazkeft-com` builds the same commit
  with build command `bash scripts/stage.sh` and output directory `_site`.
  The apex and `www` are custom domains on that project (Cloudflare DNS).
  Pull requests get preview deployments on `*.vazkeft-com.pages.dev`.

`scripts/stage.sh` copies the repo without `docs/`, `scripts/`, `*.md`,
`LICENSE` and `.github/`, and fails if a `CNAME` file exists (GitHub Pages
must never claim vazkeft.com) or if an em-dash appears in a published file.
`.nojekyll` disables Jekyll processing on GitHub Pages.
- Social images: `og.png` (1200x630) and `apple-touch-icon.png` (180x180) were
  rendered from the shield mark. When `og.png` changes, bump the `?v=` on
  `og:image` and `twitter:image` in every page so crawlers refetch it.

## Before launch: content checklist

- [ ] `contracting/index.html`: replace the CAGE and UEI "Available on request"
      values only once real identifiers are issued. Never publish unissued
      numbers.
- [ ] Confirm the NAICS codes listed match the registrations.
- [ ] Decide whether to move contact from `vazkeft@gmail.com` to a
      `@vazkeft.com` mailbox (site-wide find and replace, including JSON-LD).
- [ ] `careers/index.html`: replace the "No posted openings" panel with real
      roles when hiring.
