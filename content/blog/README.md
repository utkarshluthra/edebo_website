# Edebo blog content

Every blog post is one Markdown file in this folder. This folder is the only source of truth: the HTML under `site/blog/` and `site/sitemap-blog.xml` are generated from it and should never be edited by hand.

## Add a new post

1. Copy `_template.md` to `content/blog/<url-slug>.md` (or run `npm run blog:new -- "Post title" treatments`).
2. Fill in the frontmatter and write the post. Remove `draft: true` when it is ready.
3. Commit and push to `main`.

Vercel then builds and deploys the site automatically (`npm run build`), and a GitHub Action also commits the generated `site/blog/` and `site/sitemap-blog.xml` back to the repo. You can also build locally:

```bash
npm install        # first time only
npm run build      # writes site/blog and site/sitemap-blog.xml
npm run blog:check # validate content without writing
npm run dev        # build, then preview at http://localhost:8080/blog/
```

`site/sitemap.xml` is hand-maintained; blog URLs go in `sitemap-blog.xml` automatically.

## Frontmatter

| Field | Required | Notes |
|---|---|---|
| `title` | yes | 50-65 characters, main keyword early. Becomes the H1. |
| `description` | yes | 120-160 characters. Meta description and lede. |
| `date` | yes | `YYYY-MM-DD`. Newest posts list first. |
| `category` | yes | One of the keys in `scripts/blog/config.mjs`. |
| `keyword` | no | The single query this post targets. |
| `tags` | no | Drives related-post suggestions. |
| `faq` | no | List of `q` / `a`. Rendered on the page and as FAQ schema. |
| `updated` | no | Set when a post is materially revised. |
| `related` | no | Slugs to pin as "Keep reading". |
| `slug`, `seoTitle`, `author`, `image`, `draft` | no | See `_template.md`. |

## What the build checks

- Fails on: missing required fields, unknown category, duplicate slugs, a `/blog/...` link to a post that does not exist, a `related` slug that does not exist.
- Warns on: long titles, descriptions outside 70-165 characters, an H1 inside the body, posts under 500 words, fewer than 2 internal links.

## Editorial rules

- Write for dermatologists, plastic surgeons, clinic owners and aesthetic industry teams in India.
- Edebo is a measurement and visualisation tool, not a diagnostic device. Avoid "diagnose", "clinically validated", "most accurate".
- Cite published research by name rather than inventing numbers. Edebo's own validation figures are not yet published.
- Edebo has one public price: ₹11,999 a month with unlimited scans and tests, from launch on 1 January 2027 (₹7,999 a month before launch). Do not mention the old Starter, Pro, Premium or platform plans.
- Link every new post to at least three existing posts, and add a link back to it from one or two older posts.
