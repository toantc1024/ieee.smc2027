import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  Calendar,
  Clock,
  ChevronRight,
  Eye,
  FileText,
  Download,
  Building,
  GraduationCap,
  MapPin,
  ExternalLink,
  Tag,
} from "lucide-react";
import { prisma } from "@/lib";
import { getCurrentUser } from "@/lib/auth";
import { cmsService } from "@/services";
import { PostStatus } from "@prisma/client";
import { CONFERENCE_INFO, IMPORTANT_DATES } from "@/data/conference";
import { extractPageBlocks } from "@/lib/page-blocks";
import { DEFAULT_NEWS_ITEMS } from "@/data/news-data";
import { DraftPreviewBanner } from "@/components/shared/draft-preview-banner";
import { NewsDetailToolbar, NewsDetailShareBar } from "./news-detail-client";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ preview?: string }>;
}

export const dynamic = "force-dynamic";

async function getLiveConferenceMeta() {
  const defaultMilestones = [
    {
      title:
        IMPORTANT_DATES.find((d) => d.id === "paper-submission")?.title ||
        "Paper Submission Deadline",
      label: "Deadline",
      date:
        IMPORTANT_DATES.find((d) => d.id === "paper-submission")?.date ||
        "April 08, 2027",
      highlight: false,
    },
    {
      title:
        IMPORTANT_DATES.find((d) => d.id === "acceptance")?.title ||
        "Acceptance Notification",
      label: "Notification",
      date:
        IMPORTANT_DATES.find((d) => d.id === "acceptance")?.date ||
        "May 30, 2027",
      highlight: false,
    },
    {
      title:
        IMPORTANT_DATES.find((d) => d.id === "camera-ready")?.title ||
        "Final Camera-Ready",
      label: "Final Submission",
      date:
        IMPORTANT_DATES.find((d) => d.id === "camera-ready")?.date ||
        "July 15, 2027",
      highlight: false,
    },
    {
      title: "Conference Main Dates",
      label: CONFERENCE_INFO.venue.split(" ")[0] + " Saigon",
      date: CONFERENCE_INFO.dates,
      highlight: true,
    },
  ];

  let milestones = defaultMilestones;
  let cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl;
  let contactEmail = CONFERENCE_INFO.contactEmail;

  try {
    const [pages, footerSetting] = await Promise.all([
      prisma.page.findMany({
        where: { slug: { in: ["home", "submissions"] } },
        select: { slug: true, blocks: true, content: true },
      }),
      cmsService.getFooterSetting().catch(() => null),
    ]);

    if (footerSetting?.contactEmail?.trim()) {
      contactEmail = footerSetting.contactEmail.trim();
    }

    for (const p of pages) {
      const blocks = extractPageBlocks(p);
      const datesBlock = blocks.find(
        (b) =>
          (b.type === "ImportantDatesSection" || b.type === "ImportantDates") &&
          Array.isArray(b.props?.dates) &&
          b.props.dates.length > 0
      );
      if (datesBlock?.props?.dates) {
        const dbDates = datesBlock.props.dates as Array<{
          id?: string;
          title?: string;
          date?: string;
          category?: string;
          status?: string;
          highlight?: boolean;
        }>;
        const picked = dbDates.slice(0, 4).map((d, idx) => ({
          title: d.title || `Milestone ${idx + 1}`,
          label: d.category || d.status || "Milestone",
          date: d.date || "TBA",
          highlight: Boolean(d.highlight) || idx === dbDates.slice(0, 4).length - 1,
        }));
        if (picked.length > 0) {
          milestones = picked;
        }
      }

      const cfpBlock = blocks.find(
        (b) =>
          (b.type === "CallForPapers" ||
            b.type === "CfpPoliciesBlock" ||
            b.type === "CfpBrochureBannerBlock") &&
          typeof b.props?.cfpPdfUrl === "string" &&
          b.props.cfpPdfUrl.trim().length > 0
      );
      if (cfpBlock?.props?.cfpPdfUrl) {
        cfpPdfUrl = String(cfpBlock.props.cfpPdfUrl);
      }
    }
  } catch {
    // Fall back silently to static CONFERENCE_INFO & IMPORTANT_DATES
  }

  return { milestones, cfpPdfUrl, contactEmail };
}

async function getPostData(slug: string, allowDraftPreview = false) {
  try {
    // 1. Lookup in PostgreSQL
    const post = await prisma.post.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
        ...(allowDraftPreview ? {} : { status: PostStatus.PUBLISHED }),
      },
      include: {
        author: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (post) {
      // Increment view count on public published visits without mutating updated_at
      if (!allowDraftPreview && post.status === PostStatus.PUBLISHED) {
        prisma.$executeRaw`UPDATE "posts" SET "views" = COALESCE("views", 0) + 1 WHERE "id" = ${post.id}`.catch(
          () => {}
        );
      }

      // Fetch 4 related posts
      const related = await prisma.post.findMany({
        where: {
          status: PostStatus.PUBLISHED,
          NOT: { id: post.id },
        },
        orderBy: { publishedAt: "desc" },
        take: 4,
        select: {
          id: true,
          slug: true,
          title: true,
          summary: true,
          coverImage: true,
          category: true,
          publishedAt: true,
          createdAt: true,
        },
      });

      return {
        post: {
          id: post.id,
          slug: post.slug,
          title: post.title,
          summary: post.summary,
          content: post.content,
          coverImage: post.coverImage,
          category: post.category,
          status: post.status,
          views:
            !allowDraftPreview && post.status === PostStatus.PUBLISHED
              ? (post.views || 0) + 1
              : post.views || 0,
          publishedAt: post.publishedAt?.toISOString() || post.createdAt.toISOString(),
          updatedAt: post.updatedAt.toISOString(),
          authorName: post.author?.name || "IEEE SMC 2027 Organizing Committee",
        },
        relatedPosts: related.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.title,
          summary: r.summary,
          coverImage: r.coverImage,
          category: r.category,
          date: new Date(r.publishedAt || r.createdAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          }),
        })),
      };
    }
  } catch (err) {
    console.error("DB post lookup error:", err);
  }

  // 2. Fallback to DEFAULT_NEWS_ITEMS if not found in database
  const cleanSlug = slug.replace(/^news-/, "");
  const defaultItem = DEFAULT_NEWS_ITEMS.find(
    (item) =>
      item.id === slug ||
      item.id.replace(/^news-/, "") === cleanSlug ||
      item.externalUrl === `#${slug}` ||
      item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").includes(cleanSlug)
  );

  if (defaultItem) {
    const related = DEFAULT_NEWS_ITEMS.filter((i) => i.id !== defaultItem.id)
      .slice(0, 4)
      .map((r) => ({
        id: r.id,
        slug: r.id,
        title: r.title,
        summary: r.summary,
        coverImage: r.image || null,
        category: r.category,
        date: r.date,
      }));

    return {
      post: {
        id: defaultItem.id,
        slug: defaultItem.id,
        title: defaultItem.title,
        summary: defaultItem.summary,
        content: defaultItem.content,
        coverImage: defaultItem.image || null,
        category: defaultItem.category,
        status: PostStatus.PUBLISHED,
        views: defaultItem.viewCount || 1420,
        publishedAt: `${defaultItem.year}-${defaultItem.month}-${defaultItem.day}`,
        updatedAt: undefined,
        authorName: "IEEE SMC 2027 Organizing Committee",
      },
      relatedPosts: related,
    };
  }

  return null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPostData(slug);

  if (!data?.post) {
    return {
      title: "Article Not Found | IEEE SMC 2027",
    };
  }

  const { post } = data;
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://ieee-smc2027.org";

  return {
    title: `${post.title} | IEEE SMC 2027 Vietnam`,
    description: post.summary || `Read official announcement: ${post.title}`,
    openGraph: {
      title: post.title,
      description: post.summary || undefined,
      url: `${siteUrl}/news/${post.slug}`,
      siteName: "IEEE SMC 2027",
      images: post.coverImage ? [{ url: post.coverImage }] : undefined,
      type: "article",
    },
  };
}

export default async function PublicPostDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const resolvedSearch = searchParams ? await searchParams : undefined;
  const wantsPreview =
    resolvedSearch?.preview === "1" || resolvedSearch?.preview === "true";
  const currentUser = wantsPreview ? await getCurrentUser() : null;
  const allowDraftPreview = wantsPreview && currentUser?.role === "ADMIN";

  const [data, liveMeta] = await Promise.all([
    getPostData(slug, allowDraftPreview),
    getLiveConferenceMeta(),
  ]);

  if (!data?.post) {
    notFound();
  }

  const { post, relatedPosts } = data;
  const { milestones, cfpPdfUrl, contactEmail } = liveMeta;

  const formattedDate = new Date(post.publishedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Calculate estimated reading time
  const plainText = post.content.replace(/<[^>]*>/g, " ");
  const wordCount = plainText.trim().split(/\s+/).filter(Boolean).length;
  const readingTimeMin = Math.max(1, Math.ceil(wordCount / 220));

  const coverImage = post.coverImage?.trim() || null;

  return (
    <div className="w-full bg-white font-sans text-[#2A4D77] min-h-screen">
      {post.status !== PostStatus.PUBLISHED && allowDraftPreview && (
        <DraftPreviewBanner />
      )}
      {/* ── 0. High-Resolution Hero Cover Image ── */}
      {coverImage && (
        <section className="relative z-20 w-full overflow-hidden bg-[#EBF4FB] border-b border-[#D4E4F2] p-0 m-0">
          <div className="relative w-full aspect-[21/9] max-h-[55vh]">
            <Image
              src={coverImage}
              alt={post.title}
              fill
              priority
              unoptimized
              className="object-cover w-full h-full"
              sizes="100vw"
            />
          </div>
        </section>
      )}

      {/* ── 1. Sticky Breadcrumb Bar in IEEE Blue ── */}
      <section className="sticky top-16 sm:top-[72px] z-40 w-full bg-[#00629B] text-white overflow-hidden border-b border-[#004F7C]">
        <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] py-2.5 relative z-10">
          <div className="flex items-center text-xs sm:text-sm">
            <nav
              aria-label="Breadcrumbs"
              className="flex items-center gap-2 text-white/90 overflow-x-auto scrollbar-none font-medium"
            >
              <Link
                href="/"
                className="hover:text-white transition-colors shrink-0 hover:underline"
              >
                Home
              </Link>
              <ChevronRight className="size-3.5 shrink-0 text-white/60" />
              <Link
                href="/news"
                className="hover:text-white transition-colors shrink-0 hover:underline"
              >
                News &amp; Announcements
              </Link>
              <ChevronRight className="size-3.5 shrink-0 text-white/60" />
              <span className="text-white/85 shrink-0">{post.category}</span>
              <ChevronRight className="size-3.5 shrink-0 text-white/60 hidden sm:inline" />
              <span className="text-white truncate max-w-[200px] sm:max-w-md hidden sm:inline font-semibold">
                {post.title}
              </span>
            </nav>
          </div>
        </div>
      </section>

      {/* ── 2. Main Article Section ── */}
      <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] py-6 sm:py-8">
        <div className="mb-6">
          <div className="flex flex-wrap gap-2 mb-3">
            <Link
              href="/news"
              className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold text-[#00629B] bg-[#EBF4FB] border border-[#BFD5EA] hover:bg-[#00629B] hover:text-white transition-colors"
            >
              {post.category}
            </Link>
          </div>

          <h1 className="w-full text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-[#004B87] leading-tight mb-4">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-[#D4E4F2] text-xs sm:text-sm">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-full bg-[#EBF4FB] text-[#00629B] flex items-center justify-center border border-[#BFD5EA] shrink-0 font-bold text-xs uppercase">
                {post.authorName.trim().charAt(0)}
              </div>
              <span className="block text-xs sm:text-sm font-semibold text-[#004B87] leading-tight">
                {post.authorName}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-[#3B5F8A] font-medium">
              <div className="flex items-center gap-1.5">
                <Calendar className="size-3.5 text-[#00629B]" />
                <span>{formattedDate}</span>
              </div>

              {post.views > 0 && (
                <>
                  <div className="w-1 h-1 bg-[#BFD5EA] rounded-full hidden sm:block" />
                  <div className="flex items-center gap-1.5">
                    <Eye className="size-3.5 text-[#00629B]" />
                    <span>{post.views.toLocaleString("en-US")} views</span>
                  </div>
                </>
              )}

              <div className="w-1 h-1 bg-[#BFD5EA] rounded-full hidden sm:block" />
              <div className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-[#00629B]" />
                <span>{readingTimeMin} min read</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-6 lg:gap-8 items-start">
          <NewsDetailToolbar
            title={post.title}
            slug={post.slug}
            summary={post.summary || ""}
            initialUpdatedAt={post.updatedAt}
          />

          <article className="post-public-article flex-1 min-w-0 w-full space-y-5 sm:space-y-6">
            {post.summary && (
              <div className="rounded-md border-l-4 border-[#00629B] bg-[#F4F8FD] p-4">
                <p className="text-sm sm:text-[15px] font-normal text-[#2A4D77] leading-relaxed italic">
                  &ldquo;{post.summary}&rdquo;
                </p>
              </div>
            )}

            <div className="tiptap-content-wrapper">
              <div
                className="tiptap post-reader prose sm:prose-lg max-w-none text-[#2A4D77] leading-[1.78] font-sans prose-headings:font-bold prose-headings:text-[#004B87] prose-headings:tracking-tight prose-strong:text-[#004B87] prose-a:text-[#00629B] prose-a:font-semibold hover:prose-a:underline prose-img:rounded-md prose-img:border prose-img:border-[#D4E4F2] prose-blockquote:border-l-[#00629B] prose-blockquote:bg-[#F4F8FD] prose-blockquote:p-4 prose-blockquote:rounded-r-md prose-table:border prose-table:border-[#D4E4F2] prose-th:bg-[#EBF4FB] prose-th:text-[#004B87] prose-th:font-semibold"
                dangerouslySetInnerHTML={{
                  __html:
                    post.content.includes("<") && post.content.includes(">")
                      ? post.content
                      : `<p>${post.content}</p>`,
                }}
              />
            </div>

            <div className="pt-5 border-t border-[#D4E4F2] flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#52739C] mr-1">
                <Tag className="size-3.5 text-[#00629B]" />
                <span>Tags:</span>
              </div>
              {["IEEE SMC 2027", "IEEE SMC Society", post.category, "Ho Chi Minh City"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium text-[#00629B] bg-[#EBF4FB] border border-[#BFD5EA]"
                  >
                    #{tag.replace(/\s+/g, "")}
                  </span>
                )
              )}
            </div>

            <div className="rounded-lg border border-[#D4E4F2] bg-[#F4F8FD] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-md bg-[#00629B] text-white flex items-center justify-center shrink-0 font-bold text-xs">
                  IEEE
                </div>
                <div>
                  <h4 className="text-sm sm:text-[15px] font-bold text-[#004B87] leading-snug">
                    IEEE SMC 2027 Organizing Secretariat
                  </h4>
                  <p className="text-xs text-[#3B5F8A] mt-0.5">
                    Contact: <span className="text-[#00629B] font-semibold">{contactEmail}</span>
                  </p>
                </div>
              </div>

              <Link
                href="/#contact"
                className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-md bg-white border border-[#BFD5EA] text-xs font-semibold text-[#004B87] hover:border-[#00629B] hover:text-[#00629B] transition-colors shrink-0"
              >
                <span>Contact Secretariat</span>
                <ChevronRight className="size-3.5 text-[#00629B]" />
              </Link>
            </div>

            <NewsDetailShareBar
              title={post.title}
              slug={post.slug}
              summary={post.summary || ""}
            />
          </article>
        </div>
      </div>

      <div className="w-full border-t border-[#D4E4F2] my-6 sm:my-8" />

      {/* ── 4. Full Width Sections Under the Post ── */}
      <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] pb-12 sm:pb-16 space-y-8 sm:space-y-10">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* Card 1: Important Conference Milestones */}
          <div className="rounded-lg border border-[#D4E4F2] bg-white p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between border-b border-[#E6F0FA] pb-2.5">
                <h3 className="text-sm sm:text-base font-bold text-[#004B87] flex items-center gap-2">
                  <Calendar className="size-4 text-[#00629B]" />
                  <span>Important Dates</span>
                </h3>
                <span className="text-xs font-bold text-[#00629B] bg-[#EBF4FB] px-2 py-0.5 rounded border border-[#BFD5EA]">
                  2027
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {milestones.map((m, mIdx) => (
                  <div
                    key={mIdx}
                    className={`p-2.5 rounded-md flex flex-col gap-1 border ${
                      m.highlight
                        ? "bg-[#EBF4FB] border-[#BFD5EA]"
                        : "bg-[#F4F8FD] border-[#D4E4F2]"
                    }`}
                  >
                    <span className="font-bold line-clamp-1 text-[#004B87]">
                      {m.title}
                    </span>
                    <span className="flex items-center justify-between gap-2 text-[#3B5F8A]">
                      <span className="font-medium capitalize">{m.label}</span>
                      <span className="font-bold text-[#00629B]">
                        {m.date}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/submissions#dates"
              className="inline-flex items-center justify-center gap-1.5 h-8.5 px-4 rounded-md bg-[#00629B] hover:bg-[#004F7C] text-white text-xs font-semibold transition-colors self-start"
            >
              <span>View Full Timeline</span>
              <ChevronRight className="size-3.5" />
            </Link>
          </div>

          {/* Card 2: Key Resources & Downloads */}
          <div className="rounded-lg border border-[#D4E4F2] bg-white p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="border-b border-[#E6F0FA] pb-2.5">
                <h3 className="text-sm sm:text-base font-bold text-[#004B87] flex items-center gap-2">
                  <Download className="size-4 text-[#00629B]" />
                  <span>Conference Resources</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <a
                  href={cfpPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-md border border-[#D4E4F2] hover:border-[#00629B] hover:bg-[#F4F8FD] transition-colors group"
                >
                  <div className="flex items-center gap-2 text-[#004B87] font-semibold">
                    <FileText className="size-3.5 text-[#00629B]" />
                    <span>Call for Papers PDF</span>
                  </div>
                  <Download className="size-3.5 text-[#52739C] group-hover:text-[#00629B] transition-colors" />
                </a>

                <Link
                  href="/travel"
                  className="flex items-center justify-between p-2.5 rounded-md border border-[#D4E4F2] hover:border-[#00629B] hover:bg-[#F4F8FD] transition-colors group"
                >
                  <div className="flex items-center gap-2 text-[#004B87] font-semibold">
                    <MapPin className="size-3.5 text-[#00629B]" />
                    <span>Venue &amp; Travel Guide</span>
                  </div>
                  <ChevronRight className="size-3.5 text-[#52739C] group-hover:text-[#00629B] transition-colors" />
                </Link>

                <a
                  href="https://ras.papercept.net/conferences/scripts/start.pl"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-md border border-[#D4E4F2] hover:border-[#00629B] hover:bg-[#F4F8FD] transition-colors group"
                >
                  <div className="flex items-center gap-2 text-[#004B87] font-semibold">
                    <GraduationCap className="size-3.5 text-[#00629B]" />
                    <span>PaperCept Portal</span>
                  </div>
                  <ExternalLink className="size-3.5 text-[#52739C] group-hover:text-[#00629B] transition-colors" />
                </a>

                <Link
                  href="/#contact"
                  className="flex items-center justify-between p-2.5 rounded-md border border-[#D4E4F2] hover:border-[#00629B] hover:bg-[#F4F8FD] transition-colors group"
                >
                  <div className="flex items-center gap-2 text-[#004B87] font-semibold">
                    <Building className="size-3.5 text-[#00629B]" />
                    <span>Contact Secretariat</span>
                  </div>
                  <ChevronRight className="size-3.5 text-[#52739C] group-hover:text-[#00629B] transition-colors" />
                </Link>
              </div>
            </div>

            <Link
              href="/submissions"
              className="inline-flex items-center justify-center gap-1.5 h-8.5 px-4 rounded-md border border-[#00629B] text-[#00629B] hover:bg-[#00629B] hover:text-white text-xs font-semibold transition-colors self-start"
            >
              <span>Submission Guidelines</span>
              <ChevronRight className="size-3.5" />
            </Link>
          </div>
        </section>

        {relatedPosts.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D4E4F2] pb-3">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-[#004B87] tracking-tight">
                  More Announcements &amp; Updates
                </h3>
                <p className="text-xs text-[#3B5F8A] mt-0.5">
                  Official milestones and conference news
                </p>
              </div>
              <Link
                href="/news"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#00629B] hover:underline transition-colors"
              >
                <span>View all announcements</span>
                <ChevronRight className="size-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedPosts.slice(0, 3).map((news) => {
                const detailUrl = `/news/${news.slug}`;

                return (
                  <article
                    key={news.id}
                    className="group relative flex flex-col overflow-hidden rounded-lg bg-white border border-[#D4E4F2] hover:border-[#00629B] transition-colors"
                  >
                    <Link
                      href={detailUrl}
                      className="block relative aspect-[16/9] w-full overflow-hidden bg-[#EBF4FB] border-b border-[#E6F0FA]"
                    >
                      {news.coverImage ? (
                        <Image
                          src={news.coverImage}
                          alt={news.title}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-5 bg-gradient-to-br from-[#F4F8FD] via-white to-[#E2EFFA]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/logo/ieee-smc-2027-conference-lockup-transparent.png"
                            alt="IEEE SMC 2027"
                            className="max-h-full max-w-full object-contain opacity-95"
                          />
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-4 justify-between gap-3">
                      <div className="space-y-1.5">
                        <Link href={detailUrl} className="block">
                          <h4 className="line-clamp-2 text-sm sm:text-base font-bold leading-snug text-[#004B87] group-hover:text-[#00629B] transition-colors">
                            {news.title}
                          </h4>
                        </Link>
                        {news.summary && (
                          <p className="line-clamp-2 text-xs sm:text-[13px] text-[#2A4D77] leading-relaxed">
                            {news.summary}
                          </p>
                        )}
                      </div>

                      <div className="pt-2.5 border-t border-[#E6F0FA] flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#52739C] whitespace-nowrap">
                          {news.date}
                        </span>
                        <Link
                          href={detailUrl}
                          className="inline-flex items-center justify-center gap-1 h-7.5 px-3 bg-[#EBF4FB] hover:bg-[#00629B] text-[#00629B] hover:text-white text-xs font-semibold rounded transition-colors shrink-0"
                        >
                          <span>Read</span>
                          <ChevronRight className="size-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
