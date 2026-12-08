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
  deletePostVersionMeta,
  getPostVersionMeta,
  recordPostVersion,
} from "@/lib/post-versioning";
import { revalidatePostPaths } from "@/lib/page-cache";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;
  const { id } = await params;

  try {
    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!post) {
      return apiError("Post not found", 404);
    }

    const { version, histories } = await getPostVersionMeta(post.id, post);

    return NextResponse.json(
      { post: { ...post, version, histories }, version, histories },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return apiError(error, 500);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;

  const { id } = await params;

  try {
    const existingPost = await prisma.post.findUnique({
      where: { id },
    });
    if (!existingPost) {
      return apiError("Post not found", 404);
    }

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
      category,
      status,
      restoreVersion,
    } = body as Record<string, unknown>;

    const data: Record<string, unknown> = {};

    if (typeof restoreVersion === "number") {
      if (!Number.isInteger(restoreVersion) || restoreVersion < 1) {
        return apiError("Invalid version number", 400);
      }
      const meta = await getPostVersionMeta(id, existingPost);
      const target = meta.histories.find((h) => h.version === restoreVersion);
      if (!target) {
        return apiError(`Version v${restoreVersion} not found`, 404);
      }
      data.title = target.title;
      data.summary = target.summary;
      data.content = target.content;
      data.coverImage = target.coverImage;
      data.category = target.category;
      if (target.status === "PUBLISHED") {
        data.status = PostStatus.PUBLISHED;
        if (!existingPost.publishedAt) data.publishedAt = new Date();
      } else if (target.status === "ARCHIVED") {
        data.status = PostStatus.ARCHIVED;
      } else {
        data.status = PostStatus.DRAFT;
      }
    } else {
      if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
          return apiError("Post title cannot be empty", 400);
        }
        data.title = title.trim();
      }
      if (slug !== undefined) {
        if (typeof slug !== "string") {
          return apiError("Invalid slug format", 400);
        }
        if (slug.trim()) {
          const cleanSlug = slugify(slug.trim());
          if (!cleanSlug) {
            return apiError("Invalid URL slug", 400);
          }
          const duplicate = await prisma.post.findFirst({
            where: {
              slug: cleanSlug,
              NOT: { id },
            },
          });
          if (duplicate) {
            return apiError(
              "A post with this URL slug already exists. Please choose a different slug.",
              400
            );
          }
          data.slug = cleanSlug;
        }
      }
      if (summary !== undefined) {
        data.summary =
          typeof summary === "string" && summary.trim() ? summary.trim() : null;
      }
      if (content !== undefined) {
        if (typeof content !== "string" || !content.trim() || content.trim() === "<p></p>") {
          return apiError("Post content cannot be empty", 400);
        }
        data.content = content;
      }
      if (coverImage !== undefined) {
        data.coverImage =
          typeof coverImage === "string" && coverImage.trim()
            ? coverImage.trim()
            : null;
      }
      if (category !== undefined && typeof category === "string" && category.trim()) {
        data.category = category.trim();
      }
      if (status !== undefined) {
        if (status === "PUBLISHED") {
          data.status = PostStatus.PUBLISHED;
          if (!existingPost.publishedAt) {
            data.publishedAt = new Date();
          }
        } else if (status === "ARCHIVED") {
          data.status = PostStatus.ARCHIVED;
        } else {
          data.status = PostStatus.DRAFT;
        }
      }
    }

    const updated = await prisma.post.update({
      where: { id },
      data,
    });

    const { version, histories } = await recordPostVersion(updated, user.email);
    revalidatePostPaths(existingPost.slug);
    if (updated.slug !== existingPost.slug) {
      revalidatePostPaths(updated.slug);
    }

    const res = apiSuccess({
      post: { ...updated, version, histories },
      version,
      histories,
    });
    res.headers.set("Cache-Control", NO_STORE_HEADERS["Cache-Control"]);
    return res;
  } catch (error: unknown) {
    console.error("Error updating post:", error);
    return apiError(error, 500, "Failed to update post");
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;

  const { id } = await params;

  try {
    const existing = await prisma.post.findUnique({
      where: { id },
      select: { slug: true },
    });
    if (!existing) {
      return apiError("Post not found", 404);
    }
    await prisma.post.delete({ where: { id } });
    await deletePostVersionMeta(id);
    revalidatePostPaths(existing.slug);
    return apiSuccess({});
  } catch (error: unknown) {
    console.error("Error deleting post:", error);
    return apiError(error, 500);
  }
}
