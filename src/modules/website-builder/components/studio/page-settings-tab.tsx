"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, PanelTop } from "lucide-react";
import { toast } from "sonner";
import {
  DEFAULT_HEADER_DATA,
  normalizeHeaderConfig,
  type HeaderConfig,
} from "@/lib/header-config";
import { broadcastCmsUpdate } from "@/lib/cms-live-sync";
import { useBuilderStore } from "../../store/builder-store";
import { PageParentPicker } from "./page-parent-picker";

export function PageSettingsTab() {
  const { data, updatePageMeta } = useBuilderStore();
  const root = data.root;

  const [headerConfig, setHeaderConfig] = useState<HeaderConfig | null>(null);
  const [targetMenu, setTargetMenu] = useState<string>("top-level");
  const [menuLabel, setMenuLabel] = useState<string>(root.title || "");
  const [addingLink, setAddingLink] = useState(false);

  const pageHref =
    !root.slug || root.slug === "home"
      ? "/"
      : `/${root.slug.replace(/^\/+/, "")}`;

  useEffect(() => {
    setMenuLabel(root.title || "");
  }, [root.title]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    fetch("/api/admin/header", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.header) {
          const normalized = normalizeHeaderConfig(json.header);
          setHeaderConfig(normalized);
          const firstDropdown =
            normalized.navLinks.find((n) => n.type !== "link") ||
            normalized.navLinks[0];
          if (firstDropdown) {
            setTargetMenu(`trigger:${firstDropdown.id}`);
          }
        }
      })
      .catch(() => {});
  }, []);

  const currentPlacements = useMemo(() => {
    if (!headerConfig) return [];
    const found: string[] = [];
    for (const item of headerConfig.navLinks) {
      if (item.href === pageHref) {
        found.push(`Top-level: ${item.name}`);
      }
      for (const col of item.columns || []) {
        for (const sub of col.links || []) {
          if (sub.href === pageHref) {
            found.push(`${item.name} -> ${sub.title}`);
          }
        }
      }
    }
    return found;
  }, [headerConfig, pageHref]);

  const handleAddToHeader = async () => {
    const label = (menuLabel || root.title || "New Page").trim();
    if (!label) return;
    setAddingLink(true);
    try {
      const latestRes = await fetch("/api/admin/header", {
        cache: "no-store",
      }).catch(() => null);
      const latestJson = latestRes?.ok
        ? await latestRes.json().catch(() => null)
        : null;
      const base = normalizeHeaderConfig(
        latestJson?.header || headerConfig || DEFAULT_HEADER_DATA
      );

      let nextNavLinks = [...base.navLinks];
      if (targetMenu === "top-level") {
        nextNavLinks.push({
          id: `nav-${Date.now().toString(36)}`,
          name: label,
          href: pageHref,
          type: "link",
          position: "right",
          columns: [],
        });
      } else if (targetMenu.startsWith("trigger:")) {
        const trigId = targetMenu.slice("trigger:".length);
        nextNavLinks = nextNavLinks.map((item) => {
          if (item.id !== trigId) return item;
          const cols =
            Array.isArray(item.columns) && item.columns.length > 0
              ? [...item.columns]
              : [
                  {
                    id: `${item.id}-col-1`,
                    title: item.name,
                    type: "category-links" as const,
                    links: [],
                  },
                ];
          if (!cols[0].links.some((l) => l.href === pageHref)) {
            cols[0] = {
              ...cols[0],
              links: [
                ...cols[0].links,
                {
                  id: `sub-${Date.now().toString(36)}`,
                  title: label,
                  href: pageHref,
                },
              ],
            };
          }
          return {
            ...item,
            type: item.type === "link" ? "dropdown" : item.type || "dropdown",
            columns: cols,
          };
        });
      }

      const updated = normalizeHeaderConfig({
        ...base,
        navLinks: nextNavLinks,
      });

      const res = await fetch("/api/admin/header", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) {
        toast.error("Failed to update Header navigation");
        return;
      }
      setHeaderConfig(updated);
      window.dispatchEvent(
        new CustomEvent("smc:header-updated", { detail: updated })
      );
      broadcastCmsUpdate("header");
      toast.success(`Added "${label}" to Header navigation`);
    } catch {
      toast.error("Network error updating Header navigation");
    } finally {
      setAddingLink(false);
    }
  };

  return (
    <div className="p-4 space-y-5 overflow-y-auto">
      <div className="rounded-[4px] border border-slate-200 bg-slate-50 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-[#003359] flex items-center gap-1.5">
            <PanelTop className="w-3.5 h-3.5 text-[#115eff]" />
            Header Menu Link
          </span>
          {currentPlacements.length > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Linked
            </span>
          )}
        </div>

        {currentPlacements.length > 0 ? (
          <div className="space-y-1">
            {currentPlacements.map((pl) => (
              <div
                key={pl}
                className="text-xs font-medium text-[#003359] bg-white border border-slate-200 rounded-[4px] px-2.5 py-1.5"
              >
                {pl}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-600">
            This page is not linked in the website Header yet.
          </p>
        )}

        <div className="space-y-2 pt-1">
          <Input
            value={menuLabel}
            onChange={(e) => setMenuLabel(e.target.value)}
            placeholder="Menu label"
            className="h-8 text-xs bg-white border-slate-200"
          />
          <select
            value={targetMenu}
            onChange={(e) => setTargetMenu(e.target.value)}
            className="w-full h-8 rounded-[4px] border border-slate-200 bg-white px-2.5 text-xs text-[#003359]"
          >
            <option value="top-level">Top-Level Header Bar</option>
            {(headerConfig?.navLinks || DEFAULT_HEADER_DATA.navLinks).map(
              (trig) => (
                <option key={trig.id} value={`trigger:${trig.id}`}>
                  Dropdown: {trig.name}
                </option>
              )
            )}
          </select>
          <Button
            type="button"
            size="sm"
            disabled={addingLink}
            onClick={handleAddToHeader}
            className="w-full h-8 text-xs font-semibold bg-[#115eff] hover:bg-[#0b4be0] text-white"
          >
            {addingLink ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
            ) : null}
            Add to Header Menu
          </Button>
        </div>
      </div>

      <PageParentPicker />

      <div className="space-y-1.5">
        <Label
          htmlFor="page-title-setting"
          className="text-sm font-bold text-slate-900"
        >
          Page Title
        </Label>
        <Input
          id="page-title-setting"
          value={root.title || ""}
          onChange={(e) => updatePageMeta({ title: e.target.value })}
          placeholder="e.g. Call for Papers"
          className="text-sm font-medium h-10 border-slate-200/85 rounded-lg px-3 bg-white"
        />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="page-slug-setting"
          className="text-sm font-bold text-slate-900"
        >
          URL Slug
        </Label>
        <div className="flex items-center h-10 rounded-lg border border-slate-200/85 bg-white px-3 text-sm">
          <span className="text-slate-400 select-none mr-1">/</span>
          <input
            id="page-slug-setting"
            value={root.slug || ""}
            onChange={(e) => updatePageMeta({ slug: e.target.value })}
            placeholder="call-for-papers"
            className="w-full bg-transparent outline-none text-slate-900 font-medium text-sm"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="page-meta-title"
          className="text-sm font-bold text-slate-900"
        >
          SEO Meta Title
        </Label>
        <Input
          id="page-meta-title"
          value={root.metaTitle || ""}
          onChange={(e) => updatePageMeta({ metaTitle: e.target.value })}
          placeholder="IEEE SMC 2027"
          className="text-sm font-medium h-10 border-slate-200/85 rounded-lg px-3 bg-white"
        />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="page-meta-desc"
          className="text-sm font-bold text-slate-900"
        >
          SEO Meta Description
        </Label>
        <Textarea
          id="page-meta-desc"
          value={root.metaDescription || ""}
          onChange={(e) => updatePageMeta({ metaDescription: e.target.value })}
          placeholder="Meta description for search engines and social previews"
          className="text-sm font-medium min-h-[90px] border-slate-200/85 rounded-lg p-3 bg-white resize-y"
        />
      </div>
    </div>
  );
}
