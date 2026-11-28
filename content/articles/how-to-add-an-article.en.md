> Sample article. It only explains the blog system and is not a published article. Delete it when you add your first real one.

The blog reads its articles from Markdown files. There is no database and no build step.

## Step 1: write the Markdown file

Create one file per language inside `content/articles/`. Name it after the article id:

```text
content/articles/my-first-post.ar.md
content/articles/my-first-post.en.md
```

## Step 2: register it in articles.json

Add an entry to `data/articles.json`:

```json
{
  "id": "my-first-post",
  "category": "guides",
  "tags": ["android"],
  "published": "2026-12-01",
  "updated": "2026-12-01",
  "title": { "ar": "عنوان", "en": "Title" },
  "excerpt": { "ar": "ملخص", "en": "Summary" },
  "file": {
    "ar": "content/articles/my-first-post.ar.md",
    "en": "content/articles/my-first-post.en.md"
  }
}
```

## Step 3: commit

Push the files. The article appears on the blog page with its reading time, table of contents, tags and related articles.

## Supported Markdown

Headings, paragraphs, **bold**, *italic*, `inline code`, links, lists, quotes and fenced code blocks with a copy button. Raw HTML is never rendered, which keeps the blog safe.
