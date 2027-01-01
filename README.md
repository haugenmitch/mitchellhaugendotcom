# mitchellhaugen.com

The source for [mitchellhaugen.com](https://mitchellhaugen.com), my personal site. It is built with
[Astro](https://astro.build) and styled like a TUI: a file tree on the left, framed
panes, a key bar along the bottom, and vim-style keys. The look follows the
[mch style guide](https://github.com/haugenmitch/StyleGuide) (palette, JuliaMono, box-drawing frames).

## Commands

| Command           | What it does                                      |
| ----------------- | ------------------------------------------------- |
| `npm install`     | install dependencies                              |
| `npm run dev`     | dev server at `localhost:4321`, reloading on save |
| `npm run build`   | build the static site into `dist/`                |
| `npm run preview` | serve the built `dist/` locally                   |
| `npm run format`  | format every Markdown file with Prettier          |
| `npm run spell`   | spell check every Markdown file                   |

Pushing to `main` checks the Markdown formatting, then builds and deploys the site to GitHub Pages
([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)). Large files live in Git LFS.

## Layout

```
src/
  pages/
    posts/        blog posts, one Markdown file each
    puzzles/      puzzles, one Markdown file each
    tools/        interactive tools (Astro pages)
    index.astro   home page: logo, ASCII animation, latest posts and puzzles
    about.astro   about page (text in src/content/about.md)
  banners/        source pictures for post banners (see Banner)
  layouts/        BaseLayout (the TUI frame) and MarkdownPostLayout (posts and puzzles)
  components/     file tree, entry lists, logo
  lib/content.ts  reads the posts and puzzles for the tree and lists; lists the tools
  lib/banner.ts   turns a banner picture into braille text art
  lib/remark-md-links.mjs  turns links to .md files into page URLs
  scripts/        the TUI keys (tui.ts) and the home page animation (hero.ts)
  styles/         global.css (the whole site) and rulers.css (the ruler tools)
public/           fonts, images, favicons, tool scripts
scripts/          the Git pre-commit hook and its installer
```

## Writing a post or puzzle

Add a Markdown file to `src/pages/posts/` or `src/pages/puzzles/` named `YYYYMMDD-slug.md`, such
as `20270101-worlds_in_collision.md`. The date prefix keeps files in order and is dropped from the name
shown in the file tree (`worlds_in_collision.md`). The page's URL keeps it:
`/puzzles/20270101-worlds_in_collision/`. The post shows up in the file tree, its section's list, and
the home page on its own.

### Front matter

```yaml
---
layout: ../../layouts/MarkdownPostLayout.astro   # required, always this
title: 'worlds in collision'                        # required; lowercase, per the style guide
pubDate: 2027-01-01                              # sorts the lists; shown as "date"
description: 'one line for the lists'            # optional; shown in italics under the details
author: 'Mitchell Haugen'                        # optional; shown as "author"
tags: ['physics', 'geometry']                    # optional; shown as teal #tags
---
```

Under the title, the post shows its details as blue labels: date, tags, author, and length (word
count and reading time at 230 words a minute generated automatically). Without a `description`, the
lists show the first few hundred characters of the text instead, skipping code blocks and
anything inside `<details>`.

### Banner

Every post can open with a banner: a picture redrawn in blue braille dots, like the home page
animation. To give a post one, save a picture in `src/banners/` with the same name as the post,
such as `src/banners/20270101-worlds_in_collision.png` (`.png`, `.jpg`, or `.webp`). The site turns
it into text art when it builds ([`src/lib/banner.ts`](src/lib/banner.ts)); a post without a
picture starts at its title.

The art is 72 characters wide and at most 16 lines tall, and it always shows the whole picture,
trimmed of any empty border. Pictures that convert well:

- **Light shapes on a black background.** Black becomes empty space and white becomes dots, so
  bold, simple, high-contrast shapes read best. Photos and busy scenes turn to noise.
- **Wide, about 3:1.** A wide picture fills the banner; a square one comes out small in the middle.
- **Any size.** The art is only 144 × 64 dots, so 900 pixels wide is plenty.

### What you can use in the text

Posts are GitHub-flavored Markdown. Each element has its own style:

| Write                    | Looks like                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------- |
| `## heading`             | headings keep their `#` prefix in gray; `#` red, `##` green, `###` blue, all one size |
| `**bold**`, `*italic*`   | bold and italic text                                                                  |
| `[text](url)`            | a blue, underlined link                                                               |
| `- item`                 | a list with teal `•` bullets                                                          |
| `1. item`                | a numbered list with teal numbers                                                     |
| `` `code` ``             | orange inline code on a darker background                                             |
| ` ```lang ` fenced block | a code block with a gray bar on its left                                              |
| `> quote`                | a gray quote with the same left bar                                                   |
| `---`                    | a dashed rule                                                                         |
| a pipe table             | a table with thin gray cell borders                                                   |
| `$x^2$`                  | inline math (see [Math](#math))                                                       |
| `$$ ... $$`              | a centered display equation                                                           |

`--` becomes an em dash (—), `...` an ellipsis, and straight quotes become curly quotes.

### Spoilers, hints, and solutions

A `<details>` element makes a box that starts closed, with a purple `[+] title` that opens it.
Use it for hints and solutions. Leave a blank line after `<summary>` and before `</details>`, or
the Markdown inside won't render:

```html
<details>
<summary>hint #1</summary>

The hint, in **Markdown**, math included: $t = \sqrt{Rr(R + r)}$.

</details>
```

Text inside `<details>` never appears in the post's summary on the lists.

### Math

LaTeX math renders at build time with [KaTeX](https://katex.org), so pages load no math scripts.
Wrap inline math in single dollar signs and display math in double dollar signs on their own lines:

```latex
The speed of a circular orbit is $v = 1/\sqrt{r}$.

$$
\begin{aligned}
t^2 &= \frac{Rr^3 - R^3 r}{r - R} \\[0.6em]
t   &= \sqrt{Rr(R + r)}
\end{aligned}
$$
```

KaTeX supports most of LaTeX math ([list](https://katex.org/docs/supported)). `aligned` lines up
steps on `&`; `\\[0.6em]` adds space between rows that hold fractions. Equations too wide for the
column scroll sideways, so split long lines on phones. Math uses KaTeX's own fonts, the one place
the site leaves JuliaMono. To write a literal dollar sign, escape it: `\$`.

### Links between posts

Link to another post by its file, relative to the post you're writing. Editors can follow these
links, and the site turns them into page URLs when it builds:

```markdown
[worlds in collision](../puzzles/20270101-worlds_in_collision.md)
[its backstory](../puzzles/20270101-worlds_in_collision.md#backstory)
```

The first becomes `/puzzles/20270101-worlds_in_collision/`. A link to a `.md` file that doesn't
exist stops the build with an error naming the file, so broken links can't ship
([`src/lib/remark-md-links.mjs`](src/lib/remark-md-links.mjs)). A page URL such as
`/puzzles/20270101-worlds_in_collision/` also works, but nothing checks it.

### Figures and diagrams

For figures in the text, use HTML with the `figure` class, which draws a thin frame and a gray `└─`
caption, centered in the column. The frame fits the picture, and a caption longer than the
picture is wide wraps under it:

```html
<figure class="figure">
<img src="/images/my_picture.png" alt="What it shows.">
<figcaption>what it shows</figcaption>
</figure>
```

Diagrams work best as inline SVG inside that figure: the SVG scales to the column, and its text
uses the page's JuliaMono. Per the style guide, draw on the `bar` background (`#333333`) with the
palette's hex colors, and keep no blank lines inside the HTML. Prefix any classes in an inline
`<style>` with the diagram's own class (`.cc-diagram .cc-orbit`), because inline styles apply to
the whole page.

## Formatting and spelling

[Prettier](https://prettier.io) formats Markdown ([`.prettierrc.json`](.prettierrc.json)): it
evens out list bullets and tables and keeps your line breaks. It leaves code blocks, math, and
inline HTML alone. In VS Code, with the recommended extensions installed, Markdown formats on
save ([`.vscode/settings.json`](.vscode/settings.json)). Elsewhere, run `npm run format`.

[CSpell](https://cspell.org) checks spelling ([`cspell.json`](cspell.json)), skipping math,
inline SVG, and HTML tags. The VS Code extension Code Spell Checker underlines misspellings as you
type, using the same settings. To silence a word that isn't a mistake:

- **Everywhere:** add it to `"words"` in `cspell.json` (in VS Code, the quick fix "Add to
  workspace dictionary" does this).
- **In one file:** put `<!-- cspell:ignore resharing -->` anywhere in the file.
- **On one line:** put `<!-- cspell:disable-next-line -->` on the line before it.

[Harper](https://writewithharper.com) checks grammar. Its VS Code extension underlines issues as
you type, and `harper-cli` checks from the terminal (install it from Harper's GitHub releases). Both
skip three rules that fight the site's style (dashes, lowercase list items, lowercase headings) and
share [`.harper-dictionary.txt`](.harper-dictionary.txt), one name per line, for words Harper
doesn't know. Harper has no way to silence one sentence in Markdown, so expect an occasional false
alarm, such as "it's" flagged as "its".

`npm install` also installs a Git pre-commit hook ([`scripts/pre-commit`](scripts/pre-commit)) that
checks the Markdown files you're committing. **Unformatted Markdown blocks the commit**; run
`npm run format`, stage the result, and commit again. **Misspellings only print a warning**, and so
do grammar issues in posts when `harper-cli` is installed. To skip the hook once, use
`git commit --no-verify`.

## Tools

Interactive tools are Astro pages under `src/pages/tools/`, listed in `projects` in
`src/lib/content.ts` so they appear in the tree and on the home page. The style guide's
[website guide](https://github.com/haugenmitch/StyleGuide/blob/main/website/README.md#tool-pages)
explains how to style and wire one in.

## Credits

Font: [JuliaMono](https://github.com/cormullion/juliamono).
