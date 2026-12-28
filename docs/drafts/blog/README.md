# Blog drafts: not published

Three posts were on the public blog from 2026-04-12 to 2026-12-28 under the
heading "Clinical perspectives". They make medical statements and name no
author, no reviewer and no sources, and the repository holds no record of who
wrote or checked them. They were taken off the site on 2026-12-28 and are kept
here as drafts, one file per language (`posts.en.json`, `posts.de.json`,
`posts.fr.json`).

To publish a post:

1. A clinician checks the text, and the figures in it against their sources.
2. Add to the post `author` (name and title), `reviewedBy` if someone else
   reviewed it, and `sources` (one citation per entry).
3. Put it back under `blog.posts` in `messages/en.json`, `messages/de.json`
   and `messages/fr.json`.
4. Add `/blog` back to `staticRoutes` in `app/sitemap.ts`.

The blog page and its link in the menu appear by themselves once a post with
an author and sources is in the catalogue (`app/[locale]/blog/types.ts`).
