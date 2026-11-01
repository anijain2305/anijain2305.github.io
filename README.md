# Animesh Jain's blog

Hugo source for https://anijain2305.github.io/ (repo `anijain2305/anijain2305.github.io`).
Pushing to `main` builds and deploys the site via GitHub Actions
(`.github/workflows/hugo.yaml`). `public/` is build output and never committed.

## Tools

- Hugo **v0.169.0** standard edition (no extended features, Go, Node, or Sass needed).
  Installed from the official release tarball (checksum verified) into
  `~/.local/tools/hugo-0.169.0/`, symlinked as `~/.local/bin/hugo`. Add
  `~/.local/bin` to `PATH` or call it by full path.
- No theme: the layouts in `layouts/` are a small custom shell, chosen over Ananke
  because the interactive article ships its own global styles (`h1`, `h2`,
  `button`, 1240px layout) that a theme would fight with. Site CSS is
  `static/css/site.css`.

## Local preview

```sh
cd ~/local/blog
~/.local/bin/hugo server --buildDrafts --bind 127.0.0.1 --port 1313
```

From your laptop: `ssh -L 1313:127.0.0.1:1313 <devserver>` and open
http://localhost:1313/. Drop `--buildDrafts` to see exactly what will publish.

## Layout

| Path | What |
|---|---|
| `hugo.toml` | Site config (base URL, title, time zone, issues link, security) |
| `layouts/baseof.html` | Page shell: head, nav, footer, per-page article CSS/JS |
| `layouts/page.html` | Markdown posts |
| `layouts/interactive.html` | Interactive HTML posts (`layout: interactive`) |
| `layouts/_partials/post-header.html` | Title, date, "Updated" date |
| `layouts/_partials/errata.html` | "Corrections and errata" section, from front matter |
| `content/posts/kimi-k3-roofline/` | The Kimi K3 roofline article (page bundle) |
| `scripts/import_article.py` | Imports a generated HTML article into a bundle |

### The Kimi K3 article

Permanent URL: `/posts/kimi-k3-roofline/`. Do not change the slug once published.

The source of truth is in torchtitan, not here:
`~/local/torchtitan/scripts/memory_study/` -- prose in `blog/*.md`, figures in
`blog_figures.py`, page build in `kimi_k3_blog.py`, data in `kimi_k3_data.json`,
`kimi_k3_configs.json`, and `bench/`. The bundle here holds the generated output:

- `index.html` -- front matter (hand-edited: dates, draft, errata) + generated body
- `article.css`, `article.js` -- generated; do not hand-edit
- `shell.css` -- hand-maintained blog-shell fixes (toggle clears the nav; wide
  tables/charts scroll on narrow screens)

To refresh after editing the drafts:

```sh
cd ~/local/torchtitan && python scripts/memory_study/kimi_k3_blog.py   # needs the `markdown` package
cd ~/local/blog && python3 scripts/import_article.py \
  ~/local/torchtitan/scripts/memory_study/kimi_k3_blog.html content/posts/kimi-k3-roofline
```

The import keeps the front matter, drops the generator's "Author notes (not
published)" blocks, the "Draft built" footer, and the leading `<h1>` (the layout
renders the title), and fails if the generator's page structure changes.

## Adding a post

Markdown: `~/.local/bin/hugo new content posts/<slug>/index.md`, write, preview.
Raw HTML in Markdown is disabled on purpose; use an interactive post for that.

Interactive HTML: create `content/posts/<slug>/index.html` with front matter like
the Kimi K3 post (`layout: interactive`, `params.article_css` / `article_js` naming
files in the bundle) followed by the article body only -- no `<html>`, `<head>`,
or `<body>`. Reference bundle files with relative URLs (`images/fig.svg`,
`data/x.json`), never `/images/...`. `hugo.toml` allows HTML content files for
this (Hugo blocks them by default).

Never put unpublished pages in `static/`; it is copied regardless of `draft`.

## Publishing

1. Preview with `hugo server` (no `--buildDrafts`) and read the whole post.
2. In front matter set `draft: false`, and set `date` and `lastmod` to the
   publication time (not in the future, or Hugo skips the page).
3. Clean production build: `rm -rf /tmp/blog-out && ~/.local/bin/hugo build --gc --minify -d /tmp/blog-out`
   and check the post is in `/tmp/blog-out/posts/`.
4. `git add -A && git commit && git push`. **The push publishes.**
5. Watch the run: `gh run watch` (or the repo's Actions tab).
6. Open the live URL, exercise the charts/toggles, reload a deep link.

## Corrections

1. Fix the source (for Kimi K3: the torchtitan drafts/data, then re-import).
2. Set `lastmod` to now. The post shows "Updated <date>" when lastmod's day is
   after the publication day.
3. For substantive corrections, add an entry under `params.errata`:
   ```yaml
   params:
     errata:
       - date: 2026-11-03
         text: "Corrected X to distinguish Y from Z. Updated Figure 2 and its conclusion."
   ```
   Spelling and wording fixes need no erratum.
4. Preview, commit, push, verify the same URL. Never change `slug`; if a URL
   must move, add the old path under `aliases`.

## Rollback

`git revert <commit> && git push` redeploys the previous content. Never hand-edit
or upload `public/` as a fix; it is regenerated on every deploy.

## Upgrading Hugo

1. Read the release notes between versions (template and security changes happen).
2. Install the new tarball into `~/.local/tools/hugo-<ver>/` with its checksum and
   repoint `~/.local/bin/hugo`.
3. Build with and without drafts; check the article, toggles, home, `/posts/`, RSS.
4. Update `HUGO_VERSION` in `.github/workflows/hugo.yaml` and the version in this
   README in the same commit.
