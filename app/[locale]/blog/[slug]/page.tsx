import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { MarketingNav } from "@/components/marketing/nav";
import { MarketingFooter } from "@/components/marketing/footer";
import { auth } from "@/lib/auth";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { publishedPosts } from "../types";

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "blog" });
  const session = await auth();
  const posts = publishedPosts(t.has("posts") ? t.raw("posts") : []);
  const post = posts.find((p) => p.slug === slug);

  if (!post) notFound();

  return (
    <div className="min-h-screen bg-white">
      <MarketingNav isLoggedIn={!!session} />

      <main className="max-w-2xl mx-auto px-6 pt-28 pb-24">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-teal-600 transition-colors mb-10"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t("title")}
        </Link>

        <article>
          <div className="flex items-center gap-3 mb-6">
            <span className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold">
              {post.category}
            </span>
            <time className="text-xs text-slate-400">
              {new Date(post.date).toLocaleDateString(locale, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight mb-6">
            {post.title}
          </h1>

          <p className="text-sm text-slate-500 mb-6">
            {t("writtenBy", { author: post.author })}
            {post.reviewedBy && <> · {t("reviewedBy", { reviewer: post.reviewedBy })}</>}
          </p>

          <p className="text-lg text-slate-500 leading-relaxed mb-8 border-l-4 border-teal-400 pl-4 italic">
            {post.excerpt}
          </p>

          <div className="prose prose-slate prose-sm max-w-none">
            {post.body.split("\n\n").map((paragraph, i) => (
              <p key={i} className="text-slate-700 leading-relaxed mb-4">
                {paragraph}
              </p>
            ))}
          </div>

          <section className="mt-10 pt-6 border-t border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">{t("sources")}</h2>
            <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
              {post.sources.map((source) => (
                <li key={source}>{source}</li>
              ))}
            </ul>
          </section>
        </article>

        <div className="mt-16 pt-8 border-t border-slate-100">
          <div className="bg-teal-50 rounded-2xl p-6 text-center">
            <p className="font-semibold text-slate-900 mb-2">{t("ctaTitle")}</p>
            <p className="text-sm text-slate-500 mb-4">{t("ctaBody")}</p>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 transition-colors"
            >
              {t("ctaButton")}
            </Link>
          </div>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
