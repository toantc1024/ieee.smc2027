/**
 * CMS Content Management Service (Fullstack Prisma + Last-Known-Good Resilience)
 * Always queries PostgreSQL live first; updates an in-process Last-Known-Good (LKG)
 * snapshot on every read/write so transient remote DB wakeups never drop user edits.
 */

import prisma from "@/lib/prisma";
import {
  DEFAULT_HEADER_DATA,
  normalizeHeaderConfig,
  type HeaderConfig,
} from "@/lib/header-config";
import {
  DEFAULT_FOOTER_CONFIG,
  normalizeFooterConfig,
  type FooterConfigData,
} from "@/lib/footer-config";
import type { PostStatus } from "@/types";
import type { Prisma } from "@prisma/client";

export interface CmsPageRecord {
  id: string;
  slug: string;
  title: string;
  blocks: Prisma.JsonValue;
  content: Prisma.JsonValue;
  version: number;
  is_published: boolean;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

interface CmsLkgStore {
  pages: Map<string, CmsPageRecord>;
  header: HeaderConfig | null;
  footer: FooterConfigData | null;
}

const globalForCmsLkg = globalThis as unknown as {
  cmsLkgStore?: CmsLkgStore;
};

const lkgStore: CmsLkgStore =
  globalForCmsLkg.cmsLkgStore ??
  (globalForCmsLkg.cmsLkgStore = {
    pages: new Map<string, CmsPageRecord>(),
    header: null,
    footer: null,
  });

export class CmsService {
  public setPageLkg(record: CmsPageRecord) {
    const cleanSlug = record.slug.replace(/^\/+|\/+$/g, "");
    lkgStore.pages.set(record.id, record);
    lkgStore.pages.set(record.slug, record);
    if (cleanSlug) {
      lkgStore.pages.set(cleanSlug, record);
    }
  }

  public removePageLkg(identifier: string, slug?: string) {
    lkgStore.pages.delete(identifier);
    if (slug) {
      lkgStore.pages.delete(slug);
      lkgStore.pages.delete(slug.replace(/^\/+|\/+$/g, ""));
    }
  }

  public getCachedPage(identifier: string): CmsPageRecord | null {
    const clean = identifier.replace(/^\/+|\/+$/g, "");
    return (
      lkgStore.pages.get(identifier) ??
      (clean ? lkgStore.pages.get(clean) ?? null : null)
    );
  }

  public setHeaderLkg(header: HeaderConfig) {
    lkgStore.header = header;
  }

  public setFooterLkg(footer: FooterConfigData) {
    lkgStore.footer = footer;
  }

  public getCachedLayoutSettings(): {
    header: HeaderConfig;
    footer: FooterConfigData;
  } {
    return {
      header: lkgStore.header ?? normalizeHeaderConfig(DEFAULT_HEADER_DATA),
      footer: lkgStore.footer ?? normalizeFooterConfig(DEFAULT_FOOTER_CONFIG),
    };
  }

  public async getAllPages() {
    const pages = await prisma.page.findMany({
      orderBy: { createdAt: "asc" },
    });

    return pages.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      blocks: p.blocks,
      is_published: p.isPublished,
      meta_title: p.metaTitle,
      meta_description: p.metaDescription,
      block_count: Array.isArray(p.blocks) ? p.blocks.length : 0,
      created_at: p.createdAt.toISOString(),
      updated_at: p.updatedAt.toISOString(),
    }));
  }

  public async getPageByIdOrSlug(
    identifier: string
  ): Promise<CmsPageRecord | null> {
    const clean = identifier.replace(/^\/+|\/+$/g, "");
    const conditions: Prisma.PageWhereInput[] = [
      { id: identifier },
      { slug: identifier },
    ];
    if (clean && clean !== identifier) {
      conditions.push({ id: clean }, { slug: clean });
    }

    try {
      const page = await prisma.page.findFirst({
        where: { OR: conditions },
      });
      if (!page) {
        this.removePageLkg(identifier, clean);
        return null;
      }

      const formatted: CmsPageRecord = {
        id: page.id,
        slug: page.slug,
        title: page.title,
        blocks: page.blocks,
        content: page.content,
        version: page.version,
        is_published: page.isPublished,
        meta_title: page.metaTitle,
        meta_description: page.metaDescription,
        created_at: page.createdAt.toISOString(),
        updated_at: page.updatedAt.toISOString(),
      };
      this.setPageLkg(formatted);
      return formatted;
    } catch (error) {
      const cached = this.getCachedPage(identifier);
      if (cached) {
        return cached;
      }
      throw error;
    }
  }

  public async upsertPage(input: {
    id: string;
    slug: string;
    title: string;
    blocks: Prisma.InputJsonValue;
    isPublished?: boolean;
    metaTitle?: string | null;
    metaDescription?: string | null;
  }) {
    const page = await prisma.page.upsert({
      where: { id: input.id },
      update: {
        slug: input.slug,
        title: input.title,
        blocks: input.blocks,
        isPublished: input.isPublished ?? true,
        metaTitle: input.metaTitle ?? input.title,
        metaDescription: input.metaDescription ?? "",
      },
      create: {
        id: input.id,
        slug: input.slug,
        title: input.title,
        blocks: input.blocks,
        isPublished: input.isPublished ?? true,
        metaTitle: input.metaTitle ?? input.title,
        metaDescription: input.metaDescription ?? "",
      },
    });

    const formatted: CmsPageRecord = {
      id: page.id,
      slug: page.slug,
      title: page.title,
      blocks: page.blocks,
      content: page.content,
      version: page.version,
      is_published: page.isPublished,
      meta_title: page.metaTitle,
      meta_description: page.metaDescription,
      created_at: page.createdAt.toISOString(),
      updated_at: page.updatedAt.toISOString(),
    };
    this.setPageLkg(formatted);
    return formatted;
  }

  public async deletePage(id: string) {
    if (id === "home") {
      throw new Error("Cannot delete the default home page.");
    }
    const deleted = await prisma.page.delete({ where: { id } });
    this.removePageLkg(id, deleted.slug);
    return deleted;
  }

  public async getHeaderSetting(): Promise<HeaderConfig> {
    try {
      const setting = await prisma.setting.findUnique({
        where: { key: "header" },
      });
      const normalized =
        !setting || !setting.data || typeof setting.data !== "object"
          ? normalizeHeaderConfig(DEFAULT_HEADER_DATA)
          : normalizeHeaderConfig(setting.data as Partial<HeaderConfig>);
      lkgStore.header = normalized;
      return normalized;
    } catch (error) {
      if (lkgStore.header) return lkgStore.header;
      throw error;
    }
  }

  public async saveHeaderSetting(data: Prisma.InputJsonValue) {
    const saved = await prisma.setting.upsert({
      where: { key: "header" },
      update: { data },
      create: { key: "header", data },
    });
    lkgStore.header = normalizeHeaderConfig(
      saved.data as unknown as Partial<HeaderConfig>
    );
    return saved;
  }

  public async getFooterSetting(): Promise<FooterConfigData> {
    try {
      const setting = await prisma.setting.findUnique({
        where: { key: "footer" },
      });
      const normalized = normalizeFooterConfig(setting?.data);
      lkgStore.footer = normalized;
      return normalized;
    } catch (error) {
      if (lkgStore.footer) return lkgStore.footer;
      throw error;
    }
  }

  public async saveFooterSetting(data: Prisma.InputJsonValue) {
    const saved = await prisma.setting.upsert({
      where: { key: "footer" },
      update: { data },
      create: { key: "footer", data },
    });
    lkgStore.footer = normalizeFooterConfig(saved.data);
    return saved;
  }

  public async getLayoutSettings(): Promise<{
    header: HeaderConfig;
    footer: FooterConfigData;
  }> {
    try {
      const rows = await prisma.setting.findMany({
        where: { key: { in: ["header", "footer"] } },
      });
      const headerRow = rows.find((r) => r.key === "header");
      const footerRow = rows.find((r) => r.key === "footer");

      const header =
        headerRow?.data && typeof headerRow.data === "object"
          ? normalizeHeaderConfig(headerRow.data as Partial<HeaderConfig>)
          : normalizeHeaderConfig(DEFAULT_HEADER_DATA);
      const footer = normalizeFooterConfig(footerRow?.data);

      lkgStore.header = header;
      lkgStore.footer = footer;
      return { header, footer };
    } catch {
      return this.getCachedLayoutSettings();
    }
  }

  public async listPosts(status?: PostStatus) {
    return prisma.post.findMany({
      where: status ? { status } : undefined,
      include: { author: true },
      orderBy: { createdAt: "desc" },
    });
  }
}

export const cmsService = new CmsService();
export default cmsService;
