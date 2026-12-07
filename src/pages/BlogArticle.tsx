import { Link, useParams } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import useSeo from "../hooks/useSeo";
import { blogPostSeo, SITE_NAME, type PageSeo } from "../seo";
import { getBlogPost, formatBlogDate } from "../lib/blog";

const NOT_FOUND_SEO: PageSeo = {
  title: `Guide Not Found | ${SITE_NAME}`,
  description: "This guide could not be found.",
  canonicalPath: "/blog",
};

export default function BlogArticle() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getBlogPost(slug) : undefined;

  useSeo(post ? blogPostSeo(post) : NOT_FOUND_SEO);

  if (!post) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Guide not found</h1>
        <p className="mt-2 text-gray-600">This guide doesn't exist or may have moved.</p>
        <Link to="/blog" className="mt-6 inline-flex items-center gap-1.5 font-semibold text-red-600 hover:underline">
          Back to Guides <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 py-14 text-white">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <Link to="/blog" className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-100 hover:text-white">
            <BookOpen className="h-3.5 w-3.5" /> Guides
          </Link>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{post.title}</h1>
          <p className="mt-2 text-xs text-red-100">{formatBlogDate(post.date)}</p>
        </div>
      </div>

      {/* Article */}
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <article
          className="prose prose-gray max-w-none prose-headings:font-semibold prose-a:text-red-600 prose-a:no-underline hover:prose-a:underline"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />

        <div className="mt-10 rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm">
          <p className="mb-3 text-sm text-gray-600">Ready to find your next bike?</p>
          <Link
            to="/Browse"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-red-700"
          >
            Browse Motorcycles
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
