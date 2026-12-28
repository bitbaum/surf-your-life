export type Post = {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  body: string;
  /** The clinician who wrote the post, by name and title. */
  author: string;
  /** The clinician who reviewed it, when that is someone other than the author. */
  reviewedBy?: string;
  /** What the post's medical statements rest on, one citation per entry. */
  sources: string[];
};

/**
 * A post is shown only when it names who wrote it and what it rests on.
 *
 * Three posts were public for months with medical statements, no author, no
 * reviewer and no sources. They are in docs/drafts/blog until a clinician puts
 * a name and the citations on them; this filter is what keeps the next one
 * from going out the same way.
 */
export function publishedPosts(posts: unknown): Post[] {
  if (!Array.isArray(posts)) return [];
  return (posts as Post[]).filter(
    (post) =>
      typeof post.author === "string" &&
      post.author.trim() !== "" &&
      Array.isArray(post.sources) &&
      post.sources.length > 0,
  );
}
