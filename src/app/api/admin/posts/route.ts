import { NextResponse } from "next/server";
import { PostStatus } from "@prisma/client";
import {
  prisma,
  slugify,
  requireAdminRequest,
  apiSuccess,
  apiError,
} from "@/lib";
import {
  getBulkPostVersionNumbers,
  recordPostVersion,
} from "@/lib/post-versioning";
import { revalidatePostPaths } from "@/lib/page-cache";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

export async function GET() {
  const { errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;
  try {
    const posts = await prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    const versionMap = await getBulkPostVersionNumbers(posts.map((p) => p.id));
    const versionedPosts = posts.map((p) => ({
      ...p,
      version: versionMap[p.id] ?? 1,
    }));

    return NextResponse.json(
      { posts: versionedPosts },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    console.error("Error fetching posts:", error);
    return apiError(error, 500);
  }
}

export async function POST(request: Request) {
  const { user, errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return apiError("Invalid JSON body", 400);
    }

    const {
      title,
      slug,
      summary,
      content,
      coverImage,
      category = "General",
      status = "DRAFT",
    } = body as Record<string, unknown>;

    const cleanTitle = typeof title === "string" ? title.trim() : "";
    const cleanContent = typeof content === "string" ? content.trim() : "";

    if (!cleanTitle || !cleanContent || cleanContent === "<p></p>") {
      return apiError("Post title and content cannot be empty", 400);
    }

    const rawSlugInput =
      typeof slug === "string" && slug.trim() ? slug.trim() : cleanTitle;
    const baseSlug = slugify(rawSlugInput) || `post-${Date.now()}`;

    const resolvedStatus =
      status === "PUBLISHED"
        ? PostStatus.PUBLISHED
        : status === "ARCHIVED"
          ? PostStatus.ARCHIVED
          : PostStatus.DRAFT;

    let newPost = null;
    for (let attempt = 0; attempt < 4; attempt++) {
      const candidateSlug =
        attempt === 0
          ? baseSlug
          : `${baseSlug}-${Date.now().toString().slice(-4)}-${Math.random()
              .toString(36)
              .slice(2, 6)}`;
      try {
        newPost = await prisma.post.create({
          data: {
            title: cleanTitle,
            slug: candidateSlug,
            summary:
              typeof summary === "string" && summary.trim()
                ? summary.trim()
                : null,
            content: content as string,
            coverImage:
              typeof coverImage === "string" && coverImage.trim()
                ? coverImage.trim()
                : null,
            category:
              typeof category === "string" && category.trim()
                ? category.trim()
                : "General",
            status: resolvedStatus,
            publishedAt:
              resolvedStatus === PostStatus.PUBLISHED ? new Date() : null,
            authorId: user.id,
          },
        });
        break;
      } catch (err: unknown) {
        const isUniqueCollision =
          typeof err === "object" &&
          err !== null &&
          "code" in err &&
          (err as { code: string }).code === "P2002";
        if (!isUniqueCollision || attempt === 3) {
          throw err;
        }
      }
    }

    if (!newPost) {
      return apiError("Unable to generate unique post slug", 409);
    }

    const { version, histories } = await recordPostVersion(newPost, user.email);
    revalidatePostPaths(newPost.slug);

    return apiSuccess({
      post: { ...newPost, version, histories },
      version,
      histories,
    });
  } catch (error: unknown) {
    console.error("Error creating post:", error);
    return apiError(error, 500);
  }
}
