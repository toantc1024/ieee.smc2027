"use client";

import React, { useEffect, useRef, useState } from "react";
import type {
  HeaderConfig,
  HeaderVariant,
  NavColumnItem,
  NavLinkItem,
  NavPromoCard,
  NavSubItem,
  TopbarQuickLink,
} from "@/lib/header-config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { IconPicker } from "./icon-picker";
import { PageLinkPicker } from "./page-link-picker";
import { MediaLibraryModal } from "@/components/media/MediaLibraryModal";
import type { SelectedInspectorTarget } from "./visual-header-canvas";
import {
  X,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  CornerDownLeft,
  FolderOpen,
  Columns3,
  Image as ImageIcon,
  SlidersHorizontal,
  Link2,
  PanelTop,
  ArrowUpRight,
  GripVertical,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface HeaderInspectorProps {
  config: HeaderConfig;
  target: SelectedInspectorTarget;
  onClose: () => void;
  onUpdateConfig: (updater: (prev: HeaderConfig) => HeaderConfig) => void;
  onDeleteColumn: (triggerId: string, columnId: string) => void;
  onDeleteTrigger: (triggerId: string) => void;
}

const DEFAULT_PROMO_CARD: NavPromoCard = {
  title: "IEEE SMC 2027 · Ho Chi Minh City",
  description: "Explore Call for Papers, Special Sessions, and submission guidelines.",
  image: "/assets/cta-background.webp",
  href: "/submissions",
  badge: "Featured",
  ctaText: "Learn More",
};

const LOGO_PRESETS = [
  { label: "HCM-UTE Tagline", url: "/logo/tagline.png" },
  { label: "Conference Lockup", url: "/logo/ieee-smc-2027-conference-lockup-transparent.png" },
  { label: "Full Logo Group", url: "/logo/ieee-smc-2027-logo-group-transparent.png" },
  { label: "Square Emblem", url: "/logo/square-logo.png" },
];

const DOC_ACCEPT = ".pdf,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx,application/pdf,application/zip";

/* ── Promo Card Inspector ─────────────────────────────────────────────────── */
function PromoCardInspector({
  promoCard,
  onChange,
  onRemove,
  title = "Featured Promo Card",
}: {
  promoCard: NavPromoCard;
  onChange: (next: NavPromoCard) => void;
  onRemove?: () => void;
  title?: string;
}) {
  const [mediaModal, setMediaModal] = useState<"image" | "file" | null>(null);

  return (
    <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-[#115eff]" />
          <span className="text-xs font-bold text-[#004776]">{title}</span>
        </div>
        {onRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="h-7 px-2 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            Remove
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-2 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-[11px] text-slate-600 mb-1 block">Title</Label>
              <Textarea
                value={promoCard.title}
                onChange={(e) => onChange({ ...promoCard, title: e.target.value })}
                rows={Math.min(4, Math.max(1, (promoCard.title || "").split("\n").length))}
                placeholder="Call for Papers Open"
                className="min-h-[34px] py-1.5 text-xs bg-white resize-y"
              />
            </div>
            <div>
              <Label className="text-[11px] text-slate-600 mb-1 block">Badge Label</Label>
              <Textarea
                value={promoCard.badge || ""}
                onChange={(e) => onChange({ ...promoCard, badge: e.target.value })}
                rows={1}
                placeholder="CFP 2027"
                className="min-h-[34px] py-1.5 text-xs bg-white resize-y"
              />
            </div>
          </div>

          <div>
            <Label className="text-[11px] text-slate-600 mb-1 block">Description</Label>
            <Textarea
              value={promoCard.description}
              onChange={(e) => onChange({ ...promoCard, description: e.target.value })}
              rows={2}
              className="text-xs bg-white min-h-[56px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-[11px] text-slate-600 mb-1 block">Button Text</Label>
              <Textarea
                value={promoCard.ctaText || ""}
                onChange={(e) => onChange({ ...promoCard, ctaText: e.target.value })}
                rows={1}
                placeholder="Explore Track"
                className="min-h-[34px] py-1.5 text-xs bg-white resize-y"
              />
            </div>
            <div>
              <Label className="text-[11px] text-slate-600 mb-1 block">Target URL</Label>
              <div className="flex items-center gap-1.5">
                <Input
                  value={promoCard.href}
                  onChange={(e) => onChange({ ...promoCard, href: e.target.value })}
                  placeholder="/submissions"
                  className="h-8 text-xs bg-white font-mono"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setMediaModal("file")}
                  title="Select from File Manager"
                  className="h-8 w-8 p-0 bg-white border-slate-200 hover:bg-blue-50 hover:border-blue-300 text-slate-600 hover:text-[#115eff] shrink-0"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                </Button>
                <PageLinkPicker
                  value={promoCard.href}
                  onSelect={(sel) =>
                    onChange({
                      ...promoCard,
                      href: sel.href,
                      title: promoCard.title || sel.label || "",
                    })
                  }
                  label="Pick"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Promo Image Picker */}
        <div className="space-y-2">
          <Label className="text-[11px] text-slate-600 block">Cover Image</Label>
          <div className="relative aspect-[16/9] rounded-md border border-slate-200 bg-white overflow-hidden flex items-center justify-center">
            {promoCard.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={promoCard.image}
                alt={promoCard.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon className="w-6 h-6 text-slate-300" />
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <Input
              value={promoCard.image}
              onChange={(e) => onChange({ ...promoCard, image: e.target.value })}
              placeholder="/assets/cta-background.webp"
              className="h-7 text-[11px] font-mono bg-white"
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setMediaModal("image")}
              title="Select image from File Manager"
              className="h-7 px-2 text-xs bg-white shrink-0 hover:bg-blue-50 hover:border-blue-300 hover:text-[#115eff]"
            >
              <FolderOpen className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <MediaLibraryModal
        open={mediaModal !== null}
        onClose={() => setMediaModal(null)}
        onSelect={(url, file) => {
          if (mediaModal === "image") {
            onChange({ ...promoCard, image: url });
            toast.success(`Selected ${file?.filename || "image"}`);
          } else if (mediaModal === "file") {
            onChange({ ...promoCard, href: url });
            toast.success(`Selected ${file?.filename || "file"}`);
          }
        }}
        accept={mediaModal === "image" ? "image/*" : DOC_ACCEPT}
        title={mediaModal === "image" ? "Select Cover Image" : "Select File"}
        allowDelete
      />
    </div>
  );
}

/* ── Links List Editor ────────────────────────────────────────────────────── */
function LinksListEditor({
  links,
  activeLinkId,
  onChange,
}: {
  links: NavSubItem[];
  activeLinkId?: string;
  onChange: (next: NavSubItem[]) => void;
}) {
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [filePickerLinkId, setFilePickerLinkId] = useState<string | null>(null);

  useEffect(() => {
    if (activeLinkId && itemRefs.current[activeLinkId]) {
      itemRefs.current[activeLinkId]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [activeLinkId]);

  const updateLink = (id: string, patch: Partial<NavSubItem>) => {
    onChange(links.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const moveLink = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= links.length) return;
    const copy = [...links];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    onChange(copy);
  };

  const addLink = () => {
    const newItem: NavSubItem = {
      id: `sub-${Date.now()}`,
      title: "New Navigation Link",
      href: "/",
      icon: "Globe",
    };
    onChange([...links, newItem]);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold capitalize text-slate-500">
          Column Links ({links.length})
        </span>
        <Button
          type="button"
          size="sm"
          onClick={addLink}
          className="h-7 px-2.5 text-xs bg-[#115eff] hover:bg-blue-700 text-white"
        >
          <Plus className="w-3.5 h-3.5 mr-1" />
          Add Link
        </Button>
      </div>

      <div className="space-y-2">
        {links.map((link, idx) => {
          const isHighlighted = activeLinkId === link.id;
          const titleLines = (link.title || "").split("\n");

          return (
            <div
              key={link.id}
              ref={(el) => {
                itemRefs.current[link.id] = el;
              }}
              className={cn(
                "p-3 rounded-lg border transition-all bg-white space-y-2.5",
                isHighlighted
                  ? "border-[#115eff] ring-2 ring-[#115eff]/20 bg-blue-50/20"
                  : "border-slate-200 hover:border-blue-200"
              )}
            >
              {/* Top Row: Icon + Multiline Title + Reorder + Delete */}
              <div className="flex items-start gap-2">
                <div className="pt-0.5">
                  <IconPicker
                    value={link.icon}
                    onChange={(icon) => updateLink(link.id, { icon })}
                  />
                </div>

                {/* Visual Line-Break Title Editor */}
                <div className="flex-1 space-y-1">
                  {titleLines.map((lineText, lineIdx) => (
                    <div key={lineIdx} className="flex items-center gap-1">
                      <Input
                        value={lineText}
                        onChange={(e) => {
                          const nextLines = [...titleLines];
                          nextLines[lineIdx] = e.target.value;
                          updateLink(link.id, { title: nextLines.join("\n") });
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            const nextLines = [...titleLines];
                            nextLines.splice(lineIdx + 1, 0, "");
                            updateLink(link.id, { title: nextLines.join("\n") });
                          }
                        }}
                        placeholder={lineIdx === 0 ? "Link title (press Enter for new line)" : "Line continuation"}
                        className="h-8 text-xs font-semibold bg-white"
                      />
                      {titleLines.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          title="Remove line"
                          onClick={() => {
                            const nextLines = titleLines.filter((_, i) => i !== lineIdx);
                            updateLink(link.id, { title: nextLines.join("\n") });
                          }}
                          className="h-8 w-7 p-0 text-slate-400 hover:text-red-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      updateLink(link.id, { title: `${link.title || ""}\n` })
                    }
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#115eff] hover:underline cursor-pointer"
                  >
                    <CornerDownLeft className="w-3 h-3" />
                    Line Break
                  </button>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-0.5 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={idx === 0}
                    onClick={() => moveLink(idx, -1)}
                    className="h-7 w-7 p-0 text-slate-400 hover:text-slate-700"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={idx === links.length - 1}
                    onClick={() => moveLink(idx, 1)}
                    className="h-7 w-7 p-0 text-slate-400 hover:text-slate-700"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      onChange(links.filter((item) => item.id !== link.id))
                    }
                    className="h-7 w-7 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* URL, Page Picker, Badge, New Tab */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                <div className="md:col-span-5 flex items-center gap-1.5">
                  <Input
                    value={link.href}
                    onChange={(e) => updateLink(link.id, { href: e.target.value })}
                    placeholder="/submissions"
                    className="h-8 text-xs font-mono bg-slate-50"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setFilePickerLinkId(link.id)}
                    title="Select from File Manager"
                    className="h-8 w-8 p-0 bg-white border-slate-200 hover:bg-blue-50 hover:border-blue-300 text-slate-600 hover:text-[#115eff] shrink-0"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                  </Button>
                  <PageLinkPicker
                    value={link.href}
                    isExternal={link.isExternal}
                    onSelect={(sel) =>
                      updateLink(link.id, {
                        href: sel.href,
                        title: sel.label || link.title,
                        isExternal: sel.isExternal,
                      })
                    }
                    label="Page"
                  />
                </div>

                <div className="md:col-span-3">
                  <Input
                    value={link.badge || ""}
                    onChange={(e) => updateLink(link.id, { badge: e.target.value })}
                    placeholder="Badge text"
                    className="h-8 text-xs bg-slate-50"
                  />
                </div>

                <div className="md:col-span-2 flex items-center gap-1.5">
                  <Switch
                    checked={Boolean(link.isExternal)}
                    onCheckedChange={(val) =>
                      updateLink(link.id, { isExternal: val })
                    }
                    className="scale-90"
                  />
                  <span className="text-[11px] text-slate-600">New Tab</span>
                </div>

                <div className="md:col-span-2 flex items-center gap-1.5">
                  <Switch
                    checked={Boolean(link.featured)}
                    onCheckedChange={(val) =>
                      updateLink(link.id, { featured: val })
                    }
                    className="scale-90"
                  />
                  <span className="text-[11px] text-slate-600">Featured</span>
                </div>
              </div>
            </div>
          );
        })}

        {links.length === 0 && (
          <div className="py-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
            No links in this column yet. Click Add Link above.
          </div>
        )}
      </div>

      <MediaLibraryModal
        open={filePickerLinkId !== null}
        onClose={() => setFilePickerLinkId(null)}
        onSelect={(url, file) => {
          if (filePickerLinkId) {
            updateLink(filePickerLinkId, { href: url, isExternal: true });
            toast.success(`Selected ${file?.filename || "file"}`);
          }
        }}
        accept={DOC_ACCEPT}
        title="Select File"
        allowDelete
      />
    </div>
  );
}

/* ── Column Inspector ─────────────────────────────────────────────────────── */
function ColumnInspector({
  trigger,
  column,
  activeLinkId,
  onUpdateColumn,
  onDeleteColumn,
}: {
  trigger: NavLinkItem;
  column: NavColumnItem;
  activeLinkId?: string;
  onUpdateColumn: (patch: Partial<NavColumnItem>) => void;
  onDeleteColumn: () => void;
}) {
  const hasPromo = Boolean(column.promoCard);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-5">
          <Label className="text-xs font-semibold text-slate-700 mb-1 block">
            Column Heading
          </Label>
          <Textarea
            value={column.title}
            onChange={(e) => onUpdateColumn({ title: e.target.value })}
            rows={1}
            placeholder="SECTION HEADING"
            className="min-h-[34px] h-9 text-xs font-bold capitalize"
          />
        </div>

        <div className="md:col-span-3">
          <Label className="text-xs font-semibold text-slate-700 mb-1 block">
            Column Type
          </Label>
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => onUpdateColumn({ type: "category-links" })}
              className={cn(
                "py-1.5 rounded text-xs font-semibold transition-all cursor-pointer",
                column.type !== "promo-card"
                  ? "bg-white text-[#004776] shadow-2xs"
                  : "text-slate-600"
              )}
            >
              Links
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateColumn({
                  type: "promo-card",
                  promoCard: column.promoCard || { ...DEFAULT_PROMO_CARD },
                })
              }
              className={cn(
                "py-1.5 rounded text-xs font-semibold transition-all cursor-pointer",
                column.type === "promo-card"
                  ? "bg-white text-[#004776] shadow-2xs"
                  : "text-slate-600"
              )}
            >
              Promo Only
            </button>
          </div>
        </div>

        <div className="md:col-span-4 flex items-center justify-end gap-2">
          {!hasPromo && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                onUpdateColumn({
                  promoCard: { ...DEFAULT_PROMO_CARD },
                  promoPosition: "bottom",
                })
              }
              className="h-8 text-xs border-blue-200 text-[#004776]"
            >
              <ImageIcon className="w-3.5 h-3.5 mr-1 text-[#115eff]" />
              Attach Promo Card
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onDeleteColumn}
            className="h-8 text-xs border-red-200 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            Delete Column
          </Button>
        </div>
      </div>

      {hasPromo && column.promoCard && (
        <div className="space-y-2">
          {column.type !== "promo-card" && (
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Promo Position:</span>
              <button
                type="button"
                onClick={() => onUpdateColumn({ promoPosition: "top" })}
                className={cn(
                  "px-2.5 py-1 rounded border text-xs font-semibold cursor-pointer",
                  column.promoPosition === "top"
                    ? "bg-[#115eff] text-white border-[#115eff]"
                    : "bg-white text-slate-600 border-slate-200"
                )}
              >
                Top of Column
              </button>
              <button
                type="button"
                onClick={() => onUpdateColumn({ promoPosition: "bottom" })}
                className={cn(
                  "px-2.5 py-1 rounded border text-xs font-semibold cursor-pointer",
                  column.promoPosition !== "top"
                    ? "bg-[#115eff] text-white border-[#115eff]"
                    : "bg-white text-slate-600 border-slate-200"
                )}
              >
                Bottom of Column
              </button>
            </div>
          )}
          <PromoCardInspector
            promoCard={column.promoCard}
            onChange={(nextPromo) => onUpdateColumn({ promoCard: nextPromo })}
            onRemove={
              column.type === "promo-card"
                ? undefined
                : () => onUpdateColumn({ promoCard: undefined })
            }
            title={`Column Promo Card · ${trigger.name}`}
          />
        </div>
      )}

      {column.type !== "promo-card" && (
        <LinksListEditor
          links={column.links || []}
          activeLinkId={activeLinkId}
          onChange={(nextLinks) => onUpdateColumn({ links: nextLinks })}
        />
      )}
    </div>
  );
}

/* ── Trigger Inspector ────────────────────────────────────────────────────── */
function TriggerInspector({
  trigger,
  variant,
  canDelete,
  onUpdateTrigger,
  onSetCenteredSide,
  onDeleteTrigger,
}: {
  trigger: NavLinkItem;
  variant: HeaderVariant;
  canDelete: boolean;
  onUpdateTrigger: (patch: Partial<NavLinkItem>) => void;
  onSetCenteredSide: (side: "left" | "right") => void;
  onDeleteTrigger: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-3">
          <Label className="text-xs font-semibold text-slate-700 mb-1 block">
            Trigger Label
          </Label>
          <Textarea
            value={trigger.name}
            onChange={(e) => onUpdateTrigger({ name: e.target.value })}
            rows={Math.min(3, Math.max(1, (trigger.name || "").split("\n").length))}
            placeholder="Conference"
            className="min-h-[36px] py-1.5 text-xs font-semibold resize-y"
          />
        </div>

        <div className="md:col-span-3">
          <Label className="text-xs font-semibold text-slate-700 mb-1 block">
            Trigger Mode
          </Label>
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => onUpdateTrigger({ type: "link" })}
              className={cn(
                "py-1.5 rounded text-xs font-semibold transition-all cursor-pointer",
                trigger.type !== "mega"
                  ? "bg-white text-[#004776] shadow-2xs"
                  : "text-slate-600"
              )}
            >
              Direct Link
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateTrigger({
                  type: "mega",
                  columns:
                    trigger.columns && trigger.columns.length > 0
                      ? trigger.columns
                      : [
                          {
                            id: `col-${Date.now()}`,
                            title: "OVERVIEW",
                            type: "category-links",
                            links: [
                              {
                                id: `sub-${Date.now()}`,
                                title: trigger.name || "Explore Section",
                                href: trigger.href || "/",
                                description: "Conference section overview",
                                icon: "Globe",
                              },
                            ],
                          },
                        ],
                })
              }
              className={cn(
                "py-1.5 rounded text-xs font-semibold transition-all cursor-pointer",
                trigger.type === "mega"
                  ? "bg-white text-[#004776] shadow-2xs"
                  : "text-slate-600"
              )}
            >
              Mega Menu
            </button>
          </div>
        </div>

        <div className="md:col-span-4">
          <Label className="text-xs font-semibold text-slate-700 mb-1 block">
            Fallback / Direct URL
          </Label>
          <div className="flex items-center gap-1.5">
            <Input
              value={trigger.href}
              onChange={(e) => onUpdateTrigger({ href: e.target.value })}
              placeholder="/committees"
              className="h-9 text-xs font-mono"
            />
            <PageLinkPicker
              value={trigger.href}
              isExternal={trigger.isExternal}
              onSelect={(sel) =>
                onUpdateTrigger({
                  href: sel.href,
                  name: trigger.name || sel.label || "Link",
                  isExternal: sel.isExternal,
                })
              }
              label="Page"
            />
          </div>
        </div>

        <div className="md:col-span-2 flex items-center justify-between gap-2 pb-1">
          <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
            <Switch
              checked={Boolean(trigger.isExternal)}
              onCheckedChange={(val) => onUpdateTrigger({ isExternal: val })}
              className="scale-90"
            />
            <span>New Tab</span>
          </label>

          {canDelete && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onDeleteTrigger}
              className="h-8 px-2 text-red-600 hover:bg-red-50"
              title="Delete menu trigger"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>

      {variant === "centered" && (
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600">Centered Logo Side:</span>
          <button
            type="button"
            onClick={() => onSetCenteredSide("left")}
            className={cn(
              "px-2.5 py-1 rounded border text-xs font-semibold cursor-pointer",
              trigger.position !== "right"
                ? "bg-[#115eff] text-white border-[#115eff]"
                : "bg-white text-slate-600 border-slate-200"
            )}
          >
            Left of Logo
          </button>
          <button
            type="button"
            onClick={() => onSetCenteredSide("right")}
            className={cn(
              "px-2.5 py-1 rounded border text-xs font-semibold cursor-pointer",
              trigger.position === "right"
                ? "bg-[#115eff] text-white border-[#115eff]"
                : "bg-white text-slate-600 border-slate-200"
            )}
          >
            Right of Logo
          </button>
        </div>
      )}

      {/* Featured Sidebar Promo Card for Mega Menu */}
      {trigger.type === "mega" && (
        <div className="space-y-2">
          {trigger.promoCard ? (
            <>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-600">
                  Featured Card Position:
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateTrigger({ promoCardPosition: "left" })}
                  className={cn(
                    "px-2.5 py-1 rounded border text-xs font-semibold cursor-pointer",
                    trigger.promoCardPosition === "left"
                      ? "bg-[#115eff] text-white border-[#115eff]"
                      : "bg-white text-slate-600 border-slate-200"
                  )}
                >
                  Left Edge
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateTrigger({ promoCardPosition: "right" })}
                  className={cn(
                    "px-2.5 py-1 rounded border text-xs font-semibold cursor-pointer",
                    trigger.promoCardPosition !== "left"
                      ? "bg-[#115eff] text-white border-[#115eff]"
                      : "bg-white text-slate-600 border-slate-200"
                  )}
                >
                  Right Edge
                </button>
              </div>
              <PromoCardInspector
                promoCard={trigger.promoCard}
                onChange={(nextPromo) => onUpdateTrigger({ promoCard: nextPromo })}
                onRemove={() => onUpdateTrigger({ promoCard: undefined })}
                title={
                  trigger.promoCardPosition === "left"
                    ? "Left Sidebar Featured Promo Card"
                    : "Right Sidebar Featured Promo Card"
                }
              />
            </>
          ) : (
            <div className="p-3.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-[#004776]">
                  Sidebar Featured Promo Card
                </div>
                <div className="text-[11px] text-slate-500">
                  Add a featured spotlight card on the side of this mega menu.
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  onUpdateTrigger({ promoCard: { ...DEFAULT_PROMO_CARD } })
                }
                className="h-8 text-xs border-blue-200 text-[#004776] bg-white"
              >
                <Plus className="w-3.5 h-3.5 mr-1 text-[#115eff]" />
                Add Featured Card
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── General & Top Bar Inspector ──────────────────────────────────────────── */
function GeneralInspector({
  config,
  onUpdateConfig,
}: {
  config: HeaderConfig;
  onUpdateConfig: (updater: (prev: HeaderConfig) => HeaderConfig) => void;
}) {
  const [mediaTarget, setMediaTarget] = useState<
    | { kind: "desktop-logo" }
    | { kind: "mobile-logo" }
    | { kind: "quicklink"; id: string }
    | { kind: "cta" }
    | null
  >(null);

  const variant: HeaderVariant = config.variant || "left-aligned";
  const topbar = config.topbar || {
    enabled: true,
    hotline: "",
    email: "",
    showSearch: true,
    searchPlaceholder: "Search IEEE SMC 2027...",
    quickLinks: [],
  };
  const cta = config.ctaButton || {
    label: "Submit Paper",
    href: "/submissions",
    enabled: true,
  };

  const quickLinks: TopbarQuickLink[] = topbar.quickLinks || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Column 1: Layout Variant & Logos */}
      <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#004776]">Layout & Branding</span>
          <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
            <Switch
              checked={config.sticky !== false}
              onCheckedChange={(val) =>
                onUpdateConfig((prev) => ({ ...prev, sticky: val }))
              }
              className="scale-90"
            />
            <span>Sticky Header</span>
          </label>
        </div>

        <div>
          <Label className="text-[11px] text-slate-600 mb-1.5 block">
            Desktop Layout Variant
          </Label>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: "left-aligned", label: "Left Aligned" },
                { id: "centered", label: "Centered Nav" },
                { id: "stacked", label: "Stacked" },
                { id: "minimal", label: "Minimal" },
              ] as { id: HeaderVariant; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onUpdateConfig((prev) => ({ ...prev, variant: opt.id }))
                }
                className={cn(
                  "px-2.5 py-1.5 rounded border text-xs font-semibold text-left transition-all cursor-pointer",
                  variant === opt.id
                    ? "bg-[#115eff] text-white border-[#115eff]"
                    : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Logo */}
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 rounded-md border border-slate-200 bg-slate-50/70">
            <div>
              <Label className="text-[11px] font-semibold text-slate-700 block">
                Show Left Brand Logo
              </Label>
              <span className="text-[10px] text-slate-400">
                Display logo on the left side of the navigation bar
              </span>
            </div>
            <Switch
              checked={config.showLogo !== false}
              onCheckedChange={(checked) =>
                onUpdateConfig((prev) => ({ ...prev, showLogo: checked }))
              }
            />
          </div>

          <Label className="text-[11px] text-slate-600 block">Desktop Brand Logo</Label>
          <div className="flex items-center gap-1.5">
            <Input
              value={config.logoUrl || "/logo/tagline.png"}
              onChange={(e) =>
                onUpdateConfig((prev) => ({ ...prev, logoUrl: e.target.value }))
              }
              className="h-8 text-xs font-mono bg-white"
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setMediaTarget({ kind: "desktop-logo" })}
              title="Select logo from File Manager"
              className="h-8 px-2.5 bg-white shrink-0 hover:bg-blue-50 hover:border-blue-300 hover:text-[#115eff]"
            >
              <FolderOpen className="w-3.5 h-3.5" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-1 pt-0.5">
            {LOGO_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() =>
                  onUpdateConfig((prev) => ({ ...prev, logoUrl: preset.url }))
                }
                className={cn(
                  "px-2 py-0.5 rounded text-[10px] font-medium border cursor-pointer",
                  config.logoUrl === preset.url
                    ? "bg-blue-50 text-[#115eff] border-blue-300"
                    : "bg-white text-slate-500 border-slate-200 hover:border-blue-200"
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div>
            <Label className="text-[11px] text-slate-600 mb-1 block">Logo Link URL</Label>
            <Input
              value={config.logoHref || "/"}
              onChange={(e) =>
                onUpdateConfig((prev) => ({ ...prev, logoHref: e.target.value }))
              }
              placeholder="/"
              className="h-8 text-xs font-mono bg-white"
            />
          </div>
        </div>

        {/* Mobile Logo & Header Title */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-[11px] text-slate-600 mb-1 block">Mobile Logo</Label>
            <div className="flex items-center gap-1">
              <Input
                value={config.mobileLogoUrl || "/logo/square-logo.png"}
                onChange={(e) =>
                  onUpdateConfig((prev) => ({ ...prev, mobileLogoUrl: e.target.value }))
                }
                className="h-8 text-[11px] font-mono bg-white"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setMediaTarget({ kind: "mobile-logo" })}
                title="Select mobile logo from File Manager"
                className="h-8 px-2 bg-white shrink-0 hover:bg-blue-50 hover:border-blue-300 hover:text-[#115eff]"
              >
                <FolderOpen className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
          <div>
            <Label className="text-[11px] text-slate-600 mb-1 block">
              Brand Fallback Title
            </Label>
            <Input
              value={config.brand?.conferenceTitle ?? "IEEE SMC 2027"}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  brand: {
                    ...prev.brand,
                    conferenceTitle: e.target.value,
                  },
                }))
              }
              placeholder="IEEE SMC 2027"
              className="h-8 text-xs bg-white font-semibold"
            />
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="space-y-1.5 pt-1 border-t border-slate-200/70">
          <div className="flex items-center justify-between">
            <Label className="text-[11px] text-slate-600">Mobile Search Input</Label>
            <Switch
              checked={config.mobileHeader?.showSearch !== false}
              onCheckedChange={(val) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  mobileHeader: { ...prev.mobileHeader, showSearch: val },
                }))
              }
              className="scale-90"
            />
          </div>
          {config.mobileHeader?.showSearch !== false && (
            <Input
              value={config.mobileHeader?.searchPlaceholder ?? "Search..."}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  mobileHeader: {
                    ...prev.mobileHeader,
                    searchPlaceholder: e.target.value,
                  },
                }))
              }
              placeholder="Search..."
              className="h-8 text-xs bg-white"
            />
          )}
        </div>
      </div>

      {/* Column 2: Top Utility Bar Settings */}
      <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#004776]">Top Utility Bar</span>
          <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
            <Switch
              checked={topbar.enabled !== false}
              onCheckedChange={(val) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  topbar: { ...prev.topbar, enabled: val },
                }))
              }
              className="scale-90"
            />
            <span>Visible</span>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-[11px] text-slate-600 mb-1 block">Hotline</Label>
            <Input
              value={topbar.hotline || ""}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  topbar: { ...prev.topbar, hotline: e.target.value },
                }))
              }
              className="h-8 text-xs bg-white"
            />
          </div>
          <div>
            <Label className="text-[11px] text-slate-600 mb-1 block">
              Contact Email
            </Label>
            <Input
              value={topbar.email || ""}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  topbar: { ...prev.topbar, email: e.target.value },
                }))
              }
              className="h-8 text-xs bg-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-[11px] text-slate-600">Topbar Search Input</Label>
            <Switch
              checked={topbar.showSearch !== false}
              onCheckedChange={(val) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  topbar: { ...prev.topbar, showSearch: val },
                }))
              }
              className="scale-90"
            />
          </div>
          {topbar.showSearch !== false && (
            <Input
              value={topbar.searchPlaceholder || ""}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  topbar: { ...prev.topbar, searchPlaceholder: e.target.value },
                }))
              }
              placeholder="Search IEEE SMC 2027..."
              className="h-8 text-xs bg-white"
            />
          )}
        </div>

        {/* Topbar Quick Links */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-[11px] text-slate-600">
              Utility Quick Links ({quickLinks.length})
            </Label>
            <button
              type="button"
              onClick={() =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  topbar: {
                    ...prev.topbar,
                    quickLinks: [
                      ...(prev.topbar?.quickLinks || []),
                      {
                        id: `ql-${Date.now()}`,
                        label: "New Link",
                        href: "/news",
                      },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#115eff] hover:underline cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Add Link
            </button>
          </div>

          <div className="space-y-1.5 max-h-28 overflow-y-auto pr-0.5">
            {quickLinks.map((ql) => (
              <div key={ql.id} className="flex items-center gap-1">
                <GripVertical className="w-3 h-3 text-slate-300 shrink-0" />
                <Input
                  value={ql.label}
                  onChange={(e) =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      topbar: {
                        ...prev.topbar,
                        quickLinks: (prev.topbar?.quickLinks || []).map((item) =>
                          item.id === ql.id ? { ...item, label: e.target.value } : item
                        ),
                      },
                    }))
                  }
                  placeholder="Label"
                  className="h-7 text-[11px] bg-white w-28"
                />
                <Input
                  value={ql.href}
                  onChange={(e) =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      topbar: {
                        ...prev.topbar,
                        quickLinks: (prev.topbar?.quickLinks || []).map((item) =>
                          item.id === ql.id ? { ...item, href: e.target.value } : item
                        ),
                      },
                    }))
                  }
                  placeholder="/news"
                  className="h-7 text-[11px] font-mono bg-white flex-1"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setMediaTarget({ kind: "quicklink", id: ql.id })}
                  title="Select from File Manager"
                  className="h-7 w-7 p-0 bg-white border-slate-200 hover:bg-blue-50 hover:border-blue-300 text-slate-600 hover:text-[#115eff] shrink-0"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                </Button>
                <PageLinkPicker
                  value={ql.href}
                  isExternal={ql.isExternal}
                  onSelect={(sel) =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      topbar: {
                        ...prev.topbar,
                        quickLinks: (prev.topbar?.quickLinks || []).map((item) =>
                          item.id === ql.id
                            ? {
                                ...item,
                                href: sel.href,
                                label: sel.label || item.label,
                                isExternal: sel.isExternal,
                              }
                            : item
                        ),
                      },
                    }))
                  }
                  label=""
                  buttonClassName="h-7 w-7 p-0 justify-center"
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      topbar: {
                        ...prev.topbar,
                        quickLinks: (prev.topbar?.quickLinks || []).filter(
                          (item) => item.id !== ql.id
                        ),
                      },
                    }))
                  }
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Column 3: Primary CTA Button */}
      <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#004776]">Primary CTA Button</span>
            <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
              <Switch
                checked={cta.enabled !== false}
                onCheckedChange={(val) =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    ctaButton: { ...prev.ctaButton, enabled: val },
                  }))
                }
                className="scale-90"
              />
              <span>Enabled</span>
            </label>
          </div>

          <div>
            <Label className="text-[11px] text-slate-600 mb-1 block">Button Label</Label>
            <Textarea
              value={cta.label || ""}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  ctaButton: { ...prev.ctaButton, label: e.target.value },
                }))
              }
              rows={Math.min(3, Math.max(1, (cta.label || "").split("\n").length))}
              placeholder="Submit Paper"
              className="min-h-[34px] py-1.5 text-xs bg-white font-semibold resize-y"
            />
          </div>

          <div>
            <Label className="text-[11px] text-slate-600 mb-1 block">
              Destination URL
            </Label>
            <div className="flex items-center gap-1.5">
              <Input
                value={cta.href || ""}
                onChange={(e) =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    ctaButton: { ...prev.ctaButton, href: e.target.value },
                  }))
                }
                placeholder="/submissions"
                className="h-8 text-xs font-mono bg-white"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setMediaTarget({ kind: "cta" })}
                title="Select from File Manager"
                className="h-8 w-8 p-0 bg-white border-slate-200 hover:bg-blue-50 hover:border-blue-300 text-slate-600 hover:text-[#115eff] shrink-0"
              >
                <FolderOpen className="w-3.5 h-3.5" />
              </Button>
              <PageLinkPicker
                value={cta.href || ""}
                onSelect={(sel) =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    ctaButton: {
                      ...prev.ctaButton,
                      href: sel.href,
                      label: prev.ctaButton?.label || sel.label || "Submit Paper",
                    },
                  }))
                }
                label="Pick"
              />
            </div>
          </div>
        </div>

        {/* Live Button Preview */}
        <div className="p-3 rounded-md bg-white border border-slate-200 flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-500">Live Preview</span>
          {cta.enabled !== false ? (
            <div className="px-3.5 py-1.5 rounded-lg bg-[#115eff] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs">
              <span>{cta.label || "Submit Paper"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </div>
          ) : (
            <Badge variant="secondary" size="sm">
              Hidden
            </Badge>
          )}
        </div>
      </div>

      <MediaLibraryModal
        open={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        onSelect={(url, file) => {
          if (!mediaTarget) return;
          if (mediaTarget.kind === "desktop-logo") {
            onUpdateConfig((prev) => ({ ...prev, logoUrl: url }));
            toast.success(`Selected ${file?.filename || "logo"}`);
          } else if (mediaTarget.kind === "mobile-logo") {
            onUpdateConfig((prev) => ({ ...prev, mobileLogoUrl: url }));
            toast.success(`Selected ${file?.filename || "logo"}`);
          } else if (mediaTarget.kind === "quicklink") {
            onUpdateConfig((prev) => ({
              ...prev,
              topbar: {
                ...prev.topbar,
                quickLinks: (prev.topbar?.quickLinks || []).map((item) =>
                  item.id === mediaTarget.id
                    ? { ...item, href: url, isExternal: true }
                    : item
                ),
              },
            }));
            toast.success(`Selected ${file?.filename || "file"}`);
          } else if (mediaTarget.kind === "cta") {
            onUpdateConfig((prev) => ({
              ...prev,
              ctaButton: { ...prev.ctaButton, href: url },
            }));
            toast.success(`Selected ${file?.filename || "file"}`);
          }
        }}
        accept={
          mediaTarget?.kind === "desktop-logo" || mediaTarget?.kind === "mobile-logo"
            ? "image/*"
            : DOC_ACCEPT
        }
        title={
          mediaTarget?.kind === "desktop-logo" || mediaTarget?.kind === "mobile-logo"
            ? "Select Logo Image"
            : "Select File"
        }
        allowDelete
      />
    </div>
  );
}

/* ── Main Docked Bottom Inspector Drawer ──────────────────────────────────── */
export function HeaderInspector({
  config,
  target,
  onClose,
  onUpdateConfig,
  onDeleteColumn,
  onDeleteTrigger,
}: HeaderInspectorProps) {
  const [panelHeight, setPanelHeight] = useState<number | null>(null);
  const draggingRef = useRef<{ startY: number; startHeight: number } | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current) return;
      const delta = draggingRef.current.startY - e.clientY;
      const maxH = Math.max(260, Math.round(window.innerHeight * 0.72));
      const next = Math.min(maxH, Math.max(180, draggingRef.current.startHeight + delta));
      setPanelHeight(next);
    };
    const onUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = null;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  if (!target) return null;

  let headerTitle = "Inspector";
  let HeaderIcon = SlidersHorizontal;
  let body: React.ReactNode = null;

  if (target.type === "general") {
    headerTitle = "General Settings & Top Utility Bar";
    HeaderIcon = PanelTop;
    body = <GeneralInspector config={config} onUpdateConfig={onUpdateConfig} />;
  } else if (target.type === "trigger") {
    const trigger = config.navLinks.find((n) => n.id === target.triggerId);
    if (!trigger) return null;
    headerTitle = `Menu Trigger · ${trigger.name}`;
    HeaderIcon = Link2;
    body = (
      <TriggerInspector
        trigger={trigger}
        variant={config.variant || "left-aligned"}
        canDelete={config.navLinks.length > 1}
        onUpdateTrigger={(patch) =>
          onUpdateConfig((prev) => ({
            ...prev,
            navLinks: prev.navLinks.map((n) =>
              n.id === trigger.id ? { ...n, ...patch } : n
            ),
          }))
        }
        onSetCenteredSide={(side) =>
          onUpdateConfig((prev) => {
            const updated = prev.navLinks.map((n) =>
              n.id === trigger.id ? { ...n, position: side } : n
            );
            const leftGroup = updated.filter((n) => n.position !== "right");
            const rightGroup = updated.filter((n) => n.position === "right");
            return {
              ...prev,
              navLinks: [...leftGroup, ...rightGroup],
            };
          })
        }
        onDeleteTrigger={() => onDeleteTrigger(trigger.id)}
      />
    );
  } else if (target.type === "column") {
    const trigger = config.navLinks.find((n) => n.id === target.triggerId);
    const column = trigger?.columns?.find((c) => c.id === target.columnId);
    if (!trigger || !column) return null;
    headerTitle = `Column · ${column.title || "Untitled Column"}`;
    HeaderIcon = Columns3;
    body = (
      <ColumnInspector
        trigger={trigger}
        column={column}
        activeLinkId={target.linkId}
        onUpdateColumn={(patch) =>
          onUpdateConfig((prev) => ({
            ...prev,
            navLinks: prev.navLinks.map((n) =>
              n.id !== trigger.id
                ? n
                : {
                    ...n,
                    columns: (n.columns || []).map((c) =>
                      c.id === column.id ? { ...c, ...patch } : c
                    ),
                  }
            ),
          }))
        }
        onDeleteColumn={() => onDeleteColumn(trigger.id, column.id)}
      />
    );
  }

  return (
    <section
      ref={sectionRef}
      style={panelHeight ? { height: `${panelHeight}px` } : undefined}
      className={cn(
        "w-full shrink-0 bg-white border-t border-slate-200 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] flex flex-col z-20 min-h-0",
        !panelHeight && "max-h-[48%]"
      )}
    >
      {/* Fluid Resize Handle (VS Code style) */}
      <div
        onMouseDown={(e) => {
          e.preventDefault();
          const rect = sectionRef.current?.getBoundingClientRect();
          draggingRef.current = {
            startY: e.clientY,
            startHeight: rect?.height || 320,
          };
          document.body.style.cursor = "row-resize";
          document.body.style.userSelect = "none";
        }}
        title="Drag to resize panel"
        className="h-1.5 w-full cursor-row-resize bg-transparent hover:bg-[#115eff]/25 active:bg-[#115eff]/40 transition-colors shrink-0 flex items-center justify-center group"
      >
        <span className="w-10 h-0.5 rounded-full bg-slate-300 group-hover:bg-[#115eff] transition-colors" />
      </div>
      <div className="h-9 px-4 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <HeaderIcon className="w-4 h-4 text-[#115eff] shrink-0" />
          <h3 className="text-xs font-extrabold capitalize text-[#004776] truncate">
            {headerTitle}
          </h3>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="h-7 w-7 p-0 text-slate-400 hover:text-slate-700"
          title="Close Inspector"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto p-4">{body}</div>
    </section>
  );
}
