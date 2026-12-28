"use client";

import React, { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  normalizeHeaderConfig,
  type HeaderConfig,
  type NavLinkItem,
  type NavSubItem,
} from "@/lib/header-config";
import { PageLinkPicker } from "./page-link-picker";
import { TemplateSelectionModal } from "../../pages/components/template-selection-modal";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ExternalLink,
  FilePlus2,
  LayoutGrid,
  Link2,
  ListTree,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface QuickMenuTreeProps {
  config: HeaderConfig;
  viewport?: "desktop" | "tablet" | "mobile";
  activeTriggerId: string;
  onSelectTrigger: (triggerId: string) => void;
  onUpdateConfig: (updater: (prev: HeaderConfig) => HeaderConfig) => void;
  onPersistConfig: (nextConfig: HeaderConfig) => Promise<void>;
  onSwitchToVisualCanvas: () => void;
}

function getFlatSubLinks(item: NavLinkItem): NavSubItem[] {
  if (Array.isArray(item.columns) && item.columns.length > 0) {
    return item.columns
      .filter((col) => col.type !== "promo-card")
      .flatMap((col) => col.links || []);
  }
  if (Array.isArray(item.children) && item.children.length > 0) {
    return item.children;
  }
  return [];
}

export function QuickMenuTree({
  config,
  viewport = "desktop",
  activeTriggerId,
  onSelectTrigger,
  onUpdateConfig,
  onPersistConfig,
  onSwitchToVisualCanvas,
}: QuickMenuTreeProps) {
  const [createModalTarget, setCreateModalTarget] = useState<
    null | { mode: "top-level" } | { mode: "dropdown"; triggerId: string }
  >(null);

  const selectedItem =
    config.navLinks.find((item) => item.id === activeTriggerId) ||
    config.navLinks[0];

  const updateNavItem = (
    triggerId: string,
    updater: (item: NavLinkItem) => NavLinkItem
  ) => {
    onUpdateConfig((prev) => ({
      ...prev,
      navLinks: prev.navLinks.map((item) =>
        item.id === triggerId ? updater(item) : item
      ),
    }));
  };

  const setItemSubLinks = (triggerId: string, nextLinks: NavSubItem[]) => {
    updateNavItem(triggerId, (item) => {
      if (
        item.type === "mega" &&
        Array.isArray(item.columns) &&
        item.columns.length > 1
      ) {
        if (nextLinks.length === 0) {
          return {
            ...item,
            columns: item.columns.map((col) =>
              col.type === "promo-card" ? col : { ...col, links: [] }
            ),
          };
        }
        const linkCols = item.columns.filter((c) => c.type !== "promo-card");
        const perCol = Math.ceil(nextLinks.length / Math.max(1, linkCols.length));
        let cursor = 0;
        return {
          ...item,
          children: undefined,
          columns: item.columns.map((col) => {
            if (col.type === "promo-card") return col;
            const slice = nextLinks.slice(cursor, cursor + perCol);
            cursor += perCol;
            return { ...col, links: slice };
          }),
        };
      }

      return {
        ...item,
        type:
          nextLinks.length > 0
            ? item.type === "mega"
              ? "mega"
              : "dropdown"
            : item.promoCard
              ? "mega"
              : "link",
        children: undefined,
        columns:
          nextLinks.length > 0
            ? [
                {
                  ...(item.columns?.[0] || {}),
                  id: item.columns?.[0]?.id || `col-${item.id}`,
                  title: item.columns?.[0]?.title || item.name,
                  type: "category-links",
                  links: nextLinks,
                },
              ]
            : [],
      };
    });
  };

  const handleAddTopLevelLink = () => {
    const id = `nav-${Date.now().toString(36)}`;
    const nextItem: NavLinkItem = {
      id,
      name: "New Link",
      href: "/",
      type: "link",
      position: "right",
      columns: [],
    };
    onUpdateConfig((prev) => ({
      ...prev,
      navLinks: [...prev.navLinks, nextItem],
    }));
    onSelectTrigger(id);
  };

  const handleMoveTopLevel = (index: number, delta: number) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= config.navLinks.length) return;
    onUpdateConfig((prev) => {
      const next = [...prev.navLinks];
      const [moved] = next.splice(index, 1);
      if (!moved) return prev;
      next.splice(targetIdx, 0, moved);
      const mid = Math.ceil(next.length / 2);
      return {
        ...prev,
        navLinks: next.map((n, idx) => ({
          ...n,
          position: idx < mid ? "left" : "right",
        })),
      };
    });
  };

  const handleDeleteTopLevel = (triggerId: string) => {
    if (config.navLinks.length <= 1) return;
    const remaining = config.navLinks.filter((n) => n.id !== triggerId);
    onUpdateConfig((prev) => ({
      ...prev,
      navLinks: remaining,
    }));
    if (activeTriggerId === triggerId && remaining[0]) {
      onSelectTrigger(remaining[0].id);
    }
  };

  const handleSetMenuMode = (
    item: NavLinkItem,
    nextType: "link" | "dropdown" | "mega"
  ) => {
    const existingSubLinks = getFlatSubLinks(item);
    if (nextType === "link") {
      updateNavItem(item.id, (curr) => ({
        ...curr,
        type: "link",
      }));
      return;
    }
    if (nextType === "dropdown") {
      const seededLinks: NavSubItem[] =
        existingSubLinks.length > 0
          ? existingSubLinks
          : [
              {
                id: `sub-${Date.now().toString(36)}`,
                title: `${item.name} Overview`,
                href: item.href || "/",
              },
            ];
      updateNavItem(item.id, (curr) => ({
        ...curr,
        type: "dropdown",
        promoCard: undefined,
        children: undefined,
        columns: [
          {
            id: curr.columns?.[0]?.id || `col-${curr.id}`,
            title: curr.name,
            type: "category-links",
            links: seededLinks,
          },
        ],
      }));
      return;
    }
    updateNavItem(item.id, (curr) => ({
      ...curr,
      type: "mega",
      columns:
        Array.isArray(curr.columns) && curr.columns.length > 0
          ? curr.columns
          : [
              {
                id: `col-${curr.id}`,
                title: curr.name,
                type: "category-links",
                links:
                  existingSubLinks.length > 0
                    ? existingSubLinks
                    : [
                        {
                          id: `sub-${Date.now().toString(36)}`,
                          title: `${curr.name} Overview`,
                          href: curr.href || "/",
                        },
                      ],
              },
            ],
    }));
  };

  const handleAddSubLink = (item: NavLinkItem) => {
    const current = getFlatSubLinks(item);
    const nextLinks: NavSubItem[] = [
      ...current,
      {
        id: `sub-${Date.now().toString(36)}`,
        title: "New Subpage Link",
        href: "/",
      },
    ];
    setItemSubLinks(item.id, nextLinks);
  };

  const handleUpdateSubLink = (
    item: NavLinkItem,
    subIndex: number,
    patch: Partial<NavSubItem>
  ) => {
    if (Array.isArray(item.columns) && item.columns.length > 0) {
      let flatCursor = 0;
      const nextCols = item.columns.map((col) => {
        if (col.type === "promo-card") return col;
        const nextColLinks = (col.links || []).map((sub) => {
          const isMatch = flatCursor === subIndex;
          flatCursor += 1;
          return isMatch ? { ...sub, ...patch } : sub;
        });
        return { ...col, links: nextColLinks };
      });
      updateNavItem(item.id, (curr) => ({ ...curr, columns: nextCols }));
      return;
    }
    const current = getFlatSubLinks(item);
    const nextLinks = current.map((sub, idx) =>
      idx === subIndex ? { ...sub, ...patch } : sub
    );
    setItemSubLinks(item.id, nextLinks);
  };

  const handleMoveSubLink = (
    item: NavLinkItem,
    subIndex: number,
    delta: number
  ) => {
    const current = getFlatSubLinks(item);
    const targetIdx = subIndex + delta;
    if (targetIdx < 0 || targetIdx >= current.length) return;
    const next = [...current];
    const [moved] = next.splice(subIndex, 1);
    if (!moved) return;
    next.splice(targetIdx, 0, moved);
    setItemSubLinks(item.id, next);
  };

  const handleDeleteSubLink = (item: NavLinkItem, subIndex: number) => {
    const current = getFlatSubLinks(item);
    const next = current.filter((_, idx) => idx !== subIndex);
    setItemSubLinks(item.id, next);
  };

  const handlePageCreatedFromModal = async (page: {
    id: string;
    title: string;
    slug: string;
  }) => {
    const target = createModalTarget;
    setCreateModalTarget(null);
    if (!target) return;

    const href = page.slug === "home" ? "/" : `/${page.slug.replace(/^\/+/, "")}`;

    let nextConfig: HeaderConfig;
    if (target.mode === "top-level") {
      const newId = `nav-${Date.now().toString(36)}`;
      nextConfig = normalizeHeaderConfig({
        ...config,
        navLinks: [
          ...config.navLinks,
          {
            id: newId,
            name: page.title,
            href,
            type: "link",
            position: "right",
            columns: [],
          },
        ],
      });
      onSelectTrigger(newId);
    } else {
      nextConfig = normalizeHeaderConfig({
        ...config,
        navLinks: config.navLinks.map((nav) => {
          if (nav.id !== target.triggerId) return nav;
          const existing = getFlatSubLinks(nav);
          const updatedLinks = existing.some((l) => l.href === href)
            ? existing
            : [
                ...existing,
                {
                  id: `sub-${Date.now().toString(36)}`,
                  title: page.title,
                  href,
                },
              ];
          return {
            ...nav,
            type: "dropdown",
            promoCard: undefined,
            children: undefined,
            columns: [
              {
                id: nav.columns?.[0]?.id || `col-${nav.id}`,
                title: nav.name,
                type: "category-links",
                links: updatedLinks,
              },
            ],
          };
        }),
      });
    }

    onUpdateConfig(() => nextConfig);
    await onPersistConfig(nextConfig);
  };

  const selectedSubLinks = selectedItem ? getFlatSubLinks(selectedItem) : [];
  const selectedMode: "link" | "dropdown" | "mega" =
    selectedItem?.type ||
    (selectedSubLinks.length > 0 ? "dropdown" : "link");

  return (
    <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 py-5 space-y-6">
      {/* 1. Live 1:1 Interactive Header Preview */}
      <section className="rounded-[4px] border border-slate-200 bg-white shadow-xs overflow-visible relative z-30">
        <div className="px-4 py-2 bg-[#003359] text-white flex items-center justify-between gap-3 rounded-t-[3px]">
          <span className="text-xs font-bold tracking-wide uppercase">
            Live Header Preview — Hover items below to test dropdown menus
          </span>
          <span className="text-[11px] text-white/80 font-medium hidden sm:inline">
            Matches public website 1:1
          </span>
        </div>
        <div className="bg-slate-100 border-t border-slate-200 relative overflow-visible">
          <div
            className={cn(
              "mx-auto bg-white transition-all duration-200 relative overflow-visible",
              viewport === "mobile"
                ? "max-w-[390px] border-x border-slate-300 shadow-sm"
                : viewport === "tablet"
                  ? "max-w-[768px] border-x border-slate-300 shadow-sm"
                  : "w-full"
            )}
          >
            <Header previewInBuilder configOverride={config} />
          </div>
        </div>
      </section>

      {/* 2. Two-Panel Navigation & Dropdown Tree */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start relative z-10">
        {/* Left: Top-Level Header Menu Items */}
        <div className="lg:col-span-5 rounded-[4px] border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 bg-[#003359] text-white flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">Top-Level Menu Bar</h2>
              <p className="text-[11px] text-white/75">
                {config.navLinks.length} items in navigation bar
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={handleAddTopLevelLink}
              className="h-7 px-2.5 text-xs font-semibold bg-[#115eff] hover:bg-[#0b4be0] text-white"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Item
            </Button>
          </div>

          <div className="divide-y divide-slate-200">
            {config.navLinks.map((item, idx) => {
              const isSelected = selectedItem?.id === item.id;
              const subCount = getFlatSubLinks(item).length;
              const modeLabel =
                item.type === "link" || subCount === 0
                  ? "Direct Link"
                  : item.type === "mega" && (item.columns?.length || 0) > 1
                    ? "Mega Menu"
                    : `Dropdown · ${subCount}`;

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectTrigger(item.id)}
                  className={cn(
                    "px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-colors",
                    isSelected
                      ? "bg-[#115eff] text-white"
                      : "bg-white text-[#003359] hover:bg-slate-50"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold truncate">
                        {item.name}
                      </span>
                      <span
                        className={cn(
                          "text-[10px] font-semibold px-1.5 py-0.5 rounded-[3px] shrink-0",
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-600"
                        )}
                      >
                        {modeLabel}
                      </span>
                    </div>
                    <div
                      className={cn(
                        "text-[11px] truncate mt-0.5 font-mono",
                        isSelected ? "text-white/80" : "text-slate-500"
                      )}
                    >
                      {item.href || "/"}
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveTopLevel(idx, -1)}
                      title="Move up"
                      className={cn(
                        "p-1 rounded-[3px] disabled:opacity-30 cursor-pointer",
                        isSelected
                          ? "hover:bg-white/20 text-white"
                          : "hover:bg-slate-200 text-slate-600"
                      )}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === config.navLinks.length - 1}
                      onClick={() => handleMoveTopLevel(idx, 1)}
                      title="Move down"
                      className={cn(
                        "p-1 rounded-[3px] disabled:opacity-30 cursor-pointer",
                        isSelected
                          ? "hover:bg-white/20 text-white"
                          : "hover:bg-slate-200 text-slate-600"
                      )}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={config.navLinks.length <= 1}
                      onClick={() => handleDeleteTopLevel(item.id)}
                      title="Remove item"
                      className={cn(
                        "p-1 rounded-[3px] disabled:opacity-30 cursor-pointer",
                        isSelected
                          ? "hover:bg-red-500 text-white"
                          : "hover:bg-red-50 hover:text-red-600 text-slate-500"
                      )}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCreateModalTarget({ mode: "top-level" })}
              className="w-full h-8 text-xs font-semibold border-slate-300 bg-white text-[#003359] hover:border-[#115eff] hover:text-[#115eff]"
            >
              <FilePlus2 className="w-3.5 h-3.5 mr-1.5 text-[#115eff]" />
              Create New Page &amp; Add to Top Bar
            </Button>
          </div>
        </div>

        {/* Right: Selected Menu Item & Dropdown Links */}
        <div className="lg:col-span-7 rounded-[4px] border border-slate-200 bg-white overflow-hidden">
          {selectedItem ? (
            <>
              <div className="px-4 py-3 bg-[#003359] text-white flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold">
                    Edit &ldquo;{selectedItem.name}&rdquo;
                  </h2>
                  <p className="text-[11px] text-white/75">
                    Configure label, target page, and dropdown sub-links
                  </p>
                </div>
                {selectedItem.href && (
                  <a
                    href={selectedItem.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-[3px] bg-white/15 hover:bg-white/25 text-white transition-colors"
                  >
                    Open Page
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="p-4 sm:p-5 space-y-5">
                {/* Basic Label + Destination */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-[#003359]">
                      Menu Label
                    </Label>
                    <Input
                      value={selectedItem.name}
                      onChange={(e) =>
                        updateNavItem(selectedItem.id, (curr) => ({
                          ...curr,
                          name: e.target.value,
                        }))
                      }
                      placeholder="e.g. Submissions"
                      className="h-9 text-sm border-slate-200"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-[#003359]">
                      Click Destination URL
                    </Label>
                    <div className="flex items-center gap-1.5">
                      <Input
                        value={selectedItem.href}
                        onChange={(e) =>
                          updateNavItem(selectedItem.id, (curr) => ({
                            ...curr,
                            href: e.target.value,
                          }))
                        }
                        placeholder="/submissions"
                        className="h-9 text-sm font-mono border-slate-200"
                      />
                      <PageLinkPicker
                        value={selectedItem.href}
                        isExternal={selectedItem.isExternal}
                        label="Pick"
                        buttonClassName="h-9"
                        onSelect={(sel) =>
                          updateNavItem(selectedItem.id, (curr) => ({
                            ...curr,
                            href: sel.href,
                            isExternal: sel.isExternal,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Menu Type Selector */}
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-[#003359]">
                    Hover Menu Style
                  </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSetMenuMode(selectedItem, "link")}
                      className={cn(
                        "px-3 py-2.5 rounded-[4px] border text-left transition-colors cursor-pointer flex items-center gap-2.5",
                        selectedMode === "link"
                          ? "border-[#115eff] bg-[#115eff] text-white"
                          : "border-slate-200 bg-white text-[#003359] hover:border-slate-300"
                      )}
                    >
                      <Link2 className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="text-xs font-bold">Direct Link</div>
                        <div
                          className={cn(
                            "text-[11px]",
                            selectedMode === "link"
                              ? "text-white/80"
                              : "text-slate-500"
                          )}
                        >
                          No hover menu
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleSetMenuMode(selectedItem, "dropdown")
                      }
                      className={cn(
                        "px-3 py-2.5 rounded-[4px] border text-left transition-colors cursor-pointer flex items-center gap-2.5",
                        selectedMode === "dropdown"
                          ? "border-[#115eff] bg-[#115eff] text-white"
                          : "border-slate-200 bg-white text-[#003359] hover:border-slate-300"
                      )}
                    >
                      <ChevronDown className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="text-xs font-bold">Solid Dropdown</div>
                        <div
                          className={cn(
                            "text-[11px]",
                            selectedMode === "dropdown"
                              ? "text-white/80"
                              : "text-slate-500"
                          )}
                        >
                          Clean vertical menu
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSetMenuMode(selectedItem, "mega")}
                      className={cn(
                        "px-3 py-2.5 rounded-[4px] border text-left transition-colors cursor-pointer flex items-center gap-2.5",
                        selectedMode === "mega"
                          ? "border-[#115eff] bg-[#115eff] text-white"
                          : "border-slate-200 bg-white text-[#003359] hover:border-slate-300"
                      )}
                    >
                      <LayoutGrid className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="text-xs font-bold">Multi-Column</div>
                        <div
                          className={cn(
                            "text-[11px]",
                            selectedMode === "mega"
                              ? "text-white/80"
                              : "text-slate-500"
                          )}
                        >
                          Grid mega-menu
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Dropdown Sub-Links Editor */}
                {selectedMode === "link" ? (
                  <div className="rounded-[4px] border border-dashed border-slate-300 bg-slate-50 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="text-xs text-slate-600">
                      This item goes directly to{" "}
                      <span className="font-mono font-semibold text-[#003359]">
                        {selectedItem.href}
                      </span>
                      . Add sub-links to turn it into a solid dropdown menu.
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleAddSubLink(selectedItem)}
                        className="h-8 text-xs font-semibold border-slate-300 bg-white text-[#003359]"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        Add Sub-Link
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setCreateModalTarget({
                            mode: "dropdown",
                            triggerId: selectedItem.id,
                          })
                        }
                        className="h-8 text-xs font-semibold bg-[#115eff] hover:bg-[#0b4be0] text-white"
                      >
                        <FilePlus2 className="w-3.5 h-3.5 mr-1" />
                        Create Subpage
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-[#003359] flex items-center gap-1.5">
                        <ListTree className="w-3.5 h-3.5 text-[#115eff]" />
                        Dropdown Links ({selectedSubLinks.length})
                      </span>
                      {selectedMode === "mega" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={onSwitchToVisualCanvas}
                          className="h-7 px-2.5 text-xs font-semibold border-slate-300 text-[#003359]"
                        >
                          Edit Multi-Column Layout
                        </Button>
                      )}
                    </div>

                    <div className="rounded-[4px] border border-slate-200 divide-y divide-slate-200 bg-slate-50/50">
                      {selectedSubLinks.map((sub, sIdx) => (
                        <div
                          key={sub.id || sIdx}
                          className="p-2.5 bg-white flex flex-col sm:flex-row sm:items-center gap-2"
                        >
                          <Input
                            value={sub.title}
                            onChange={(e) =>
                              handleUpdateSubLink(selectedItem, sIdx, {
                                title: e.target.value,
                              })
                            }
                            placeholder="Link label"
                            className="h-8 text-xs font-semibold text-[#003359] border-slate-200 sm:w-[42%]"
                          />
                          <div className="flex items-center gap-1.5 flex-1 min-w-0">
                            <Input
                              value={sub.href}
                              onChange={(e) =>
                                handleUpdateSubLink(selectedItem, sIdx, {
                                  href: e.target.value,
                                })
                              }
                              placeholder="/page-slug"
                              className="h-8 text-xs font-mono border-slate-200 flex-1"
                            />
                            <PageLinkPicker
                              value={sub.href}
                              isExternal={sub.isExternal}
                              label="Page"
                              buttonClassName="h-8 px-2"
                              onSelect={(sel) =>
                                handleUpdateSubLink(selectedItem, sIdx, {
                                  href: sel.href,
                                  title:
                                    sub.title === "New Subpage Link" &&
                                    sel.label
                                      ? sel.label
                                      : sub.title,
                                  isExternal: sel.isExternal,
                                })
                              }
                            />
                          </div>

                          <div className="flex items-center justify-end gap-0.5 shrink-0">
                            <button
                              type="button"
                              disabled={sIdx === 0}
                              onClick={() =>
                                handleMoveSubLink(selectedItem, sIdx, -1)
                              }
                              title="Move up"
                              className="p-1.5 rounded-[3px] text-slate-500 hover:bg-slate-100 hover:text-[#003359] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={sIdx === selectedSubLinks.length - 1}
                              onClick={() =>
                                handleMoveSubLink(selectedItem, sIdx, 1)
                              }
                              title="Move down"
                              className="p-1.5 rounded-[3px] text-slate-500 hover:bg-slate-100 hover:text-[#003359] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteSubLink(selectedItem, sIdx)
                              }
                              title="Remove link"
                              className="p-1.5 rounded-[3px] text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddSubLink(selectedItem)}
                        className="h-8 text-xs font-semibold border-slate-300 bg-white text-[#003359] hover:border-[#115eff] hover:text-[#115eff]"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        Add Existing Link
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setCreateModalTarget({
                            mode: "dropdown",
                            triggerId: selectedItem.id,
                          })
                        }
                        className="h-8 text-xs font-semibold bg-[#115eff] hover:bg-[#0b4be0] text-white"
                      >
                        <FilePlus2 className="w-3.5 h-3.5 mr-1.5" />
                        Create New Page &amp; Link Here
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>
      </section>

      {/* 3. Topbar Contact & Action Button Quick Settings */}
      <section className="rounded-[4px] border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#003359]">
              Topbar Contact &amp; Action Button
            </h3>
            <p className="text-xs text-slate-500">
              Secretariat contact bar and primary submission button
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSwitchToVisualCanvas}
            className="h-8 text-xs font-semibold border-slate-300 text-[#003359]"
          >
            Logo &amp; Advanced Layout
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-[#003359]">
                Secretariat Email
              </Label>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-500">Topbar</span>
                <Switch
                  checked={config.topbar?.enabled !== false}
                  onCheckedChange={(checked) =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      topbar: { ...prev.topbar, enabled: checked },
                    }))
                  }
                />
              </div>
            </div>
            <Input
              value={config.topbar?.email || ""}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  topbar: { ...prev.topbar, email: e.target.value },
                }))
              }
              placeholder="ieeesmc2027@hcmute.edu.vn"
              className="h-9 text-xs border-slate-200"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#003359]">
              Secretariat Hotline
            </Label>
            <Input
              value={config.topbar?.hotline || ""}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  topbar: {
                    ...prev.topbar,
                    hotline: e.target.value,
                    hotlineRaw: e.target.value.replace(/[^+\d]/g, ""),
                  },
                }))
              }
              placeholder="+84 981 479 507"
              className="h-9 text-xs border-slate-200"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-[#003359]">
                Primary Button Label
              </Label>
              <Switch
                checked={config.ctaButton?.enabled !== false}
                onCheckedChange={(checked) =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    ctaButton: { ...prev.ctaButton, enabled: checked },
                  }))
                }
              />
            </div>
            <Input
              value={config.ctaButton?.label || ""}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  ctaButton: { ...prev.ctaButton, label: e.target.value },
                }))
              }
              placeholder="Submit Paper"
              className="h-9 text-xs border-slate-200"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#003359]">
              Primary Button Link
            </Label>
            <div className="flex items-center gap-1.5">
              <Input
                value={config.ctaButton?.href || ""}
                onChange={(e) =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    ctaButton: { ...prev.ctaButton, href: e.target.value },
                  }))
                }
                placeholder="/submissions"
                className="h-9 text-xs font-mono border-slate-200"
              />
              <PageLinkPicker
                value={config.ctaButton?.href || "/submissions"}
                label="Pick"
                buttonClassName="h-9"
                onSelect={(sel) =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    ctaButton: { ...prev.ctaButton, href: sel.href },
                  }))
                }
              />
            </div>
          </div>
        </div>
      </section>

      <TemplateSelectionModal
        open={Boolean(createModalTarget)}
        onOpenChange={(open) => {
          if (!open) setCreateModalTarget(null);
        }}
        hideHeaderPlacement
        skipRedirect
        onPageCreated={(page) => {
          void handlePageCreatedFromModal(page);
        }}
      />
    </div>
  );
}
