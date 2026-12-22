# RetroOS — a Chirpy-style personal site for GitHub Pages

A text-focused personal website template built on the **RetroWindowsGUI** asset pack. It looks like a desktop from 1998, reads like a modern blog, and follows the same authoring conventions as the [Chirpy](https://chirpy.cotes.page/) Jekyll theme: posts are Markdown files, math and Mermaid are opt-in per post, and the whole site deploys to GitHub Pages from a single push.

![RetroOS social preview](assets/img/og-card.png)

## What you get

- **Writing first:** paginated home feed, pinned posts, categories, tags, yearly archives, reading time, table of contents, previous/next links, code blocks with copy buttons, prompt callouts, tables, footnotes, and figures.
- **MathJax 3:** add `math: true` to a post and write `$...$` / `$$...$$`.
- **Mermaid 11:** add `mermaid: true` and use ```` ```mermaid ```` code fences. Diagrams are re-rendered when dark mode changes.
- **Search:** a retro “Find: All Files” dialog (`Ctrl/⌘ K` or `/`) over a client-side index of every post.
- **Dark mode:** a second palette-mapped copy of the UI bitmaps, applied before first paint.
- **Chirpy-style configuration:** `_config.yml`, `_tabs/`, `_data/contact.yml`, `_data/home.yml`, the same post front matter, comments providers, edit-post link, analytics, SEO, feed, and sitemap.
- **A working desktop:** sidebar window, taskbar clock, Start menu, desktop shortcuts on wide screens, and a (harmless) Shut Down dialog.
- **Keyboard and screen-reader friendly:** skip link, landmark regions, visible focus rings, AA contrast in both themes, keyboard-scrollable code blocks, diagrams, and tables, and `prefers-reduced-motion` support. The accessibility audit (axe-core, WCAG 2.1 A/AA) reports zero violations on the demo pages.
- **GitHub Actions workflow:** builds with Jekyll 4 and deploys to GitHub Pages.

## Host it on GitHub Pages

You need a GitHub account and a repository. The workflow in `.github/workflows/pages.yml` builds and deploys the site; **use GitHub Actions as the Pages source**, not “Deploy from a branch” (the category/tag archive plugin is not available in the legacy branch builder).

### 1. Create the repository

- **User site (recommended):** create a public repository named `<username>.github.io` (replace `<username>` with your GitHub username, lowercase). The site will live at `https://<username>.github.io/`.
- **Project site:** create any public repository, e.g. `my-blog`. The site will live at `https://<username>.github.io/my-blog/`.

On the GitHub Free plan, Pages requires a public repository. If this repository is marked as a template, you can click **Use this template → Create a new repository**; otherwise upload these files or push them with git.

### 2. Edit `_config.yml`

At minimum, change:

```yaml
title: Your Name
brand: YOUR.OS             # short name in title bars and the Start menu
tagline: What you do, in one line
description: >-
  One or two sentences used for search engines and social cards.
url: "https://<username>.github.io"   # no trailing slash
baseurl: ""                           # "" for <username>.github.io; "/my-blog" for a project site
github:
  username: <username>
social:
  name: Your Name
  email: you@example.com
```

Also update `twitter.username` if you use it, the links under `social.links`, and `_data/contact.yml` for the sidebar buttons.

### 3. Turn on GitHub Pages

1. Push the repository to GitHub (the default branch should be `main` or `master`).
2. Open the repository on GitHub: **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Go to the **Actions** tab and watch the **Build and Deploy** workflow. If it did not start automatically, open it and click **Run workflow**.
5. When the workflow finishes, the deployment URL is shown on the workflow summary and in **Settings → Pages**.

> **Project sites:** the workflow passes `steps.pages.outputs.base_path` as `--baseurl`, so links and assets are prefixed with `/my-blog` automatically. Set `baseurl: "/my-blog"` in `_config.yml` as well so local previews match. For a user site or a custom domain, leave `baseurl: ""`.

### 4. Custom domain (optional)

In **Settings → Pages → Custom domain**, enter your domain (for example `www.example.com`) and configure the DNS records GitHub shows. Then set `url` to `https://www.example.com` and `baseurl` to `""` in `_config.yml`. If you use an apex domain, add GitHub’s A records; for a `www` subdomain, add a CNAME record. Keep **Enforce HTTPS** enabled after the certificate is issued.

### Local preview

You need Ruby 3.1+ and Bundler. The workflow uses Ruby 3.4.

```bash
bundle install
bundle exec jekyll serve
# open http://127.0.0.1:4000
```

Build the production files without serving:

```bash
JEKYLL_ENV=production bundle exec jekyll build
# output goes to _site/
```

Do not open `_site/index.html` directly from the filesystem: the search index and page links expect to be served over HTTP.

## Make it yours

| What | Where |
|:-----|:------|
| Site identity, URL, theme, comments, analytics | `_config.yml` |
| Home-page greeting, intro, facts, portrait caption | `_data/home.yml` |
| Sidebar social buttons | `_data/contact.yml` |
| About page | `_tabs/about.md` |
| Sidebar navigation / tabs | `_tabs/*.md` (`title`, `icon`, `order`, `permalink`) |
| Avatar | `assets/img/avatar.png` (a 32 × 32 pixel portrait works best) |
| Social preview image | `assets/img/og-card.png` (1200 × 630) |
| Favicon and desktop icons | `assets/img/favicon.svg`, `assets/img/desktop-*.svg` |
| Demo posts | `_posts/*.md` — replace them with your own |
| Colors and typography | `assets/css/main.css` (variables at the top) |

Personal details are set for k4v1th (GitHub: k4v1th).

## Writing posts

Create `_posts/YYYY-MM-DD-slug.md`. The URL becomes `/posts/slug/`.

```yaml
---
title: "Writing math that behaves like text"
date: 2026-10-02 10:30:00 +0000
categories: [Math]
tags: [mathjax, markdown, jekyll]
description: "One or two sentences shown on cards, in search, and in meta tags."
math: true          # load MathJax on this page
mermaid: true       # load Mermaid on this page
pin: true           # show in the Pinned strip on the home page
toc: true           # default comes from _config.yml; set false to hide
comments: true      # default true; set false to disable on this post
image: /assets/img/og-card.png   # optional per-post social image
---

Your Markdown starts here.
```

| Field | Required | Notes |
|:------|:---------|:------|
| `title` | yes | Shown in the window title, article heading, feed, and `<title>`. |
| `date` | yes | Include timezone, e.g. `2026-10-02 10:30:00 +0000`. |
| `categories` | no | One or more; each creates `/categories/<slug>/`. Capitalised names look best in the UI. |
| `tags` | no | Each creates `/tags/<slug>/`. |
| `description` | recommended | Used on cards, in search results, and for SEO/social descriptions. |
| `math`, `mermaid` | no | Default `false`. See below. |
| `pin` | no | Pinned posts appear in the “Pinned — start here” window on page 1 and are skipped by the paginated feed. |
| `toc`, `comments` | no | Default `true`. |

### MathJax

Set `math: true` in the front matter. Inline math uses single dollar signs; display math uses double dollar signs on their own lines:

```markdown
Inline: $e^{i\pi} + 1 = 0$.

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$
```

- Leave a blank line before and after every `$$` block.
- Write a literal dollar sign as `\$`; inline code such as `` `$x$` `` is left untouched.
- To disable math everywhere, set `math.enabled: false` in `_config.yml`.

See the live demo post `_posts/2026-10-02-mathjax-in-markdown.md` for aligned equations and matrices.

### Mermaid diagrams

Set `mermaid: true` in the front matter, then use a `mermaid` code fence:

````markdown
```mermaid
flowchart LR
    A["Markdown source"] --> B["Jekyll build"] --> C["SVG in the browser"]
```
````

Flowcharts, sequence diagrams, state diagrams, class diagrams, ER diagrams, and the rest of Mermaid’s catalogue work. A few practical notes:

- Quote labels that contain punctuation, brackets, or slashes.
- The Mermaid module is loaded from jsDelivr only on pages with `mermaid: true`. The CDN version is pinned in `assets/js/mermaid-init.js`.
- Diagrams use the site’s CSS variables and are re-rendered when the visitor switches between light and dark mode.
- If a diagram fails to parse, the original code block remains visible and the browser console names the error.
- To disable Mermaid everywhere, set `mermaid.enabled: false` in `_config.yml`.

### Prompt callouts

Chirpy’s prompt syntax works unchanged: a blockquote with a class.

```markdown
> This is a tip.
{: .prompt-tip }

> This is a note.
{: .prompt-info }

> This is a warning.
{: .prompt-warning }

> This is dangerous.
{: .prompt-danger }
```

Available classes: `.prompt-tip`, `.prompt-info`, `.prompt-warning`, `.prompt-danger`.

### Code, tables, and figures

- Fenced code blocks with a language get a label and a **Copy** button automatically:

  ````markdown
  ```python
  def greet(name: str) -> str:
      return f"Hello, {name}!"
  ```
  ````

- Tables are wrapped for horizontal scrolling and styled automatically:

  ```markdown
  | Tool | Purpose |
  |:-----|:--------|
  | Jekyll | Static site build |
  | MathJax | Typeset equations |
  ```

- For a captioned image, put a `figure` in the post and use Liquid to respect `baseurl`:

  ```html
  <figure class="post-figure">
    <img src="{{ '/assets/img/posts/your-image.png' | relative_url }}" alt="Describe the image" width="1200" height="560">
    <figcaption>Caption text for the figure.</figcaption>
  </figure>
  ```

  Leave a blank line before and after the HTML block.

### Table of contents

The TOC is generated in the browser from the post’s `<h2>` and `<h3>` headings, so there is no plugin to install and nothing to maintain. It appears as a sticky “Contents” window on wide screens and as a collapsible panel above the article below 1180px. Use `toc: false` to hide it on a post, or `toc: false` in `_config.yml` to hide it site-wide. Headings get stable ids and `#` anchor links automatically.

### Pinning

Add `pin: true` to one or more posts. They appear in the **Pinned — start here** window above the feed on page 1 and are excluded from the paginated list, so they are never shown twice. On page 2 and beyond, only regular posts appear.

### Search

Search is built in. It reads `/search.json`, which Jekyll generates from every post at build time. Open it with the sidebar **Search** button, the mobile title-bar magnifier, `Ctrl/⌘ K`, `/` (when not typing), or **Start → Find…**. Results are ranked by title, tag, category, description, and body matches, and the top 20 are shown.

### Comments

Set a provider in `_config.yml`; nothing is injected unless you opt in.

```yaml
comments:
  provider: giscus          # giscus | utterances | disqus
  giscus:
    repo: your-name/your-repo
    repo_id: R_kgDO...
    category: General
    category_id: DIC_kwDO...
    mapping: pathname
    strict: "0"
    input_position: bottom
    lang: en
    reactions_enabled: "1"
```

- **giscus (recommended):** install the [giscus app](https://github.com/apps/giscus) on the repository, enable Discussions, and copy the ids from [giscus.app](https://giscus.app). Giscus follows the site’s light/dark toggle live.
- **utterances:** set `provider: utterances` and `utterances.repo: owner/repo`, `issue_term: pathname`. Install the [utterances app](https://github.com/apps/utterances) first. Utterances uses its GitHub light theme; switching the site theme does not reload its iframe.
- **disqus:** set `provider: disqus` and `disqus.shortname`.

Disable comments on a single post with `comments: false`.

### Edit on GitHub

```yaml
actions:
  edit_post:
    enabled: true
    url: "https://github.com/<user>/<repo>/edit/main"
    static_url: false
```

With `static_url: false`, the post’s source path (for example `_posts/2026-10-02-mathjax-in-markdown.md`) is appended to `url`. Set `static_url: true` to use the URL unchanged.

### Add a tab or page

Add a Markdown file to `_tabs/`. The sidebar, Start menu, and footer pick it up automatically, ordered by `order`:

```markdown
---
title: Now
icon: star
order: 5
layout: page
permalink: /now/
description: What I am doing at the moment.
---

What I am doing at the moment.
```

`icon` can be any of the inline symbols defined in `_includes/icon-sprite.html` (`home`, `archive`, `folder`, `tag`, `info`, `search`, `rss`, `mail`, `star`, `book`, `clock`, `terminal`, and others). To add a new icon, add a `<symbol id="i-yourname">` to that file.

### Categories and tags

Just use them in front matter. `jekyll-archives` generates `/categories/<slug>/` and `/tags/<slug>/` pages from the built-in layouts `_layouts/category.html` and `_layouts/tag.html`; the index pages live in `_tabs/categories.md` and `_tabs/tags.md`. No manual archive files are needed.

## Coming from Chirpy?

The authoring workflow is deliberately the same: fork/use the template, edit `_config.yml`, write Markdown in `_posts/`, put pages in `_tabs/`, and push to `main` for GitHub Actions to deploy. Here is how the pieces map.

| Chirpy | RetroOS | Notes |
|:-------|:--------|:------|
| `theme: jekyll-theme-chirpy` | Files live in this repository | Use it as a template, not a gem theme, so you can edit the UI freely. |
| `title`, `tagline`, `description`, `url`, `baseurl`, `lang`, `timezone` | Same keys | `brand` is an extra short name for title bars. |
| `github.username`, `twitter.username`, `social` | Same keys | Used by `jekyll-seo-tag`. |
| `theme_mode` (`light` / `dark` / empty) | `theme_mode` (`light` / `dark` / `auto`) | Saved in `localStorage` when toggled; the inline script prevents flash. |
| `avatar`, `toc`, `paginate` | Same keys | `paginate_path` defaults to `/page:num/`. |
| `comments.provider` + `disqus` / `utterances` / `giscus` | Same structure | Same provider names and keys. |
| `analytics.google.id` | Same key | Other Chirpy analytics providers are not included. |
| `actions.edit_post` | Same keys | Works in the post footer. |
| `_tabs/` collection | `_tabs/` collection | Same `title`, `icon`, `order`, `permalink`; `layout: page` by default. |
| `_data/contact.yml` | `_data/contact.yml` | Same `type`, `icon`, `url` format. |
| `_posts/` with `title`, `date`, `categories`, `tags`, `math`, `mermaid`, `pin`, `toc`, `comments`, `image` | Same front matter | `description` is recommended and used on cards. |
| `/posts/:title/`, `/archives/`, `/categories/:name/`, `/tags/:name/` | Same URL scheme | Category/tag archives come from `jekyll-archives`. |
| `> text` + `{: .prompt-tip }` | Same syntax | `tip`, `info`, `warning`, `danger`. |
| MathJax via `math: true` | Same, plus `math.enabled` master switch | `$...$` and `$$...$$`. |
| Mermaid via `mermaid: true` | Same, plus `mermaid.enabled` master switch | CDN module pinned to Mermaid 11.12.2. |
| Chirpy search (SimpleJekyllSearch) | Custom “Find: All Files” dialog | Reads `/search.json`; no extra dependency. |

**Not included:** PWA/offline cache, multilingual UI (`_data/locales`), page-view counters, CDN/self-hosted static-asset switching, and the full Font Awesome icon set. Icons are inline SVGs so the site works without an icon CDN. The theme uses `jekyll-archives`, so deploy with GitHub Actions (the same approach Chirpy recommends) rather than the legacy branch builder.

## Project structure

```text
.
├── .github/workflows/pages.yml    # Build + deploy to GitHub Pages
├── _config.yml                    # Site configuration
├── _data/
│   ├── contact.yml                # Sidebar social buttons
│   └── home.yml                   # Home hero copy and facts
├── _includes/                     # Head, sidebar, taskbar, cards, dialogs, icons…
├── _layouts/                      # default, home, post, page, archive, categories, tags, category, tag
├── _posts/                        # Your Markdown posts
├── _tabs/                         # Sidebar pages: about, archives, categories, tags
├── assets/
│   ├── css/main.css               # All styles and design tokens
│   ├── fonts/                     # Pixelify Sans, IBM Plex Sans, IBM Plex Mono (woff2)
│   ├── img/ui/                    # Web-ready RetroWindowsGUI slices + dark/ variants
│   ├── img/posts/                 # Images used in posts
│   ├── js/main.js                 # Theme, search, TOC, dialogs, copy, progress
│   └── js/mermaid-init.js         # Mermaid loader and theme-aware renderer
├── 404.html
├── index.html                     # Home feed (paginated)
├── search.json                    # Generated search index
├── Gemfile
└── README.md
```

## Customizing the look

All design tokens live at the top of `assets/css/main.css` under `:root` and `[data-theme="dark"]`: desktop colors, surface bevel colors, paper, ink, accent, link, code colors, prompt tints, and the URLs of the UI bitmaps. Change `--desktop` and `--accent` first; most of the site follows.

- **UI bitmaps:** the files in `assets/img/ui/` are crops and renames of the RetroWindowsGUI pack (`frame.png`, `panel.png`, `button*.png`, `toggle-*.png`, `progress.png`, `dither.png`, `icons.png`, `grip.png`). The `dark/` folder contains palette-mapped copies. If you change `--surface`/`--highlight`/`--shadow` drastically, regenerate `dark/` with the same palette mapping or the bevels will drift from your CSS colors.
- **Fonts:** swap the `.woff2` files in `assets/fonts/` and update the `@font-face` blocks and `--font-*` variables. Pixelify Sans is used only for display headings; body text is IBM Plex Sans and code/metadata is IBM Plex Mono.
- **Hero:** edit `_data/home.yml` — greeting, headline, intro, buttons, facts, and portrait caption. The avatar is `assets/img/avatar.png`; replace it with your own square image.
- **Favicon and social card:** replace `assets/img/favicon.svg` and `assets/img/og-card.png` (1200 × 630). `social_preview_image` in `_config.yml` points to the latter.
- **Home-page sections:** `_layouts/home.html` controls the hero, pinned strip, and feed. Post cards are in `_includes/post-card.html`.

## Troubleshooting

| Symptom | Fix |
|:--------|:----|
| Actions workflow fails on `jekyll-archives` or the plugin is ignored | **Settings → Pages → Source** must be **GitHub Actions**, not “Deploy from a branch”. The legacy builder cannot load `jekyll-archives`. |
| Site loads without CSS or links 404 on a project site | Set `baseurl: "/your-repo"` in `_config.yml`; the workflow also passes the Pages `base_path` at build time. |
| GitHub Pages shows 404 after the first deploy | Check the **Actions** run finished green and that the repository is public on the Free plan. Give the first deployment a minute. |
| Search dialog says the index is unavailable | You are probably opening `_site/index.html` via `file://`, or `search.json` was not generated. Serve the site with `bundle exec jekyll serve`. |
| Math renders as raw `$...$` | Add `math: true` to the post; leave blank lines around `$$` blocks; make sure `math.enabled` is not `false`. |
| Mermaid shows a code block instead of a diagram | Add `mermaid: true`; check the browser console for a parse error; quote labels containing punctuation; confirm the visitor can reach `cdn.jsdelivr.net`. |
| Comments area is empty | Set `comments.provider`, install the provider’s GitHub app, and check the ids. |
| Dark mode flashes light on load | Keep the inline theme script in `_includes/head.html` before the stylesheet. |
| `bundle exec jekyll serve` fails on Ruby 3.4 | Run `bundle install` first; if native gems fail, install build tools (`build-essential` on Debian/Ubuntu, Xcode command line tools on macOS). |

## Credits and license

- **Interface assets:** the RetroWindowsGUI pack supplied for this project; web-ready derivatives live in `assets/img/ui/`. Check the original pack’s license before redistributing the artwork separately.
- **Fonts:** [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans), [IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans), and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono), under the SIL Open Font License 1.1.
- **Libraries:** [Jekyll](https://jekyllrb.com/) (MIT), [MathJax](https://www.mathjax.org/) (Apache 2.0), [Mermaid](https://mermaid.js.org/) (MIT), and the GitHub Pages plugins listed in `Gemfile`.
- **Template code:** MIT — see [LICENSE](LICENSE). Not affiliated with Microsoft or with the Chirpy theme; Chirpy’s conventions are acknowledged with thanks.
