import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import useSeo from "../hooks/useSeo";
import { BLOG_INDEX_SEO, blogPath } from "../seo";
import { BLOG_POSTS, formatBlogDate } from "../lib/blog";

export default function BlogIndex() {
  useSeo(BLOG_INDEX_SEO);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 py-14 text-center text-white">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold backdrop-blur-md">
            <BookOpen className="h-3.5 w-3.5" />
            Guides
          </div>
          <h1 className="text-3xl font-bold sm:text-4xl">Motorcycle Guides</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm text-red-100 sm:text-base">
            Practical advice for buying, selling, and owning a motorcycle.
          </p>
        </div>
      </div>

      {/* Articles */}
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-5">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              to={blogPath(post.slug)}
              className="block rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <p className="text-xs font-medium text-gray-400">{formatBlogDate(post.date)}</p>
              <h2 className="mt-1 mb-1.5 text-lg font-semibold text-gray-900">{post.title}</h2>
              <p className="text-sm leading-relaxed text-gray-600">{post.description}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-red-600">
                Read more <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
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
