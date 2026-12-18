"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_HEADER_DATA,
  normalizeHeaderConfig,
  type HeaderConfig,
  type NavColumnItem,
  type NavLinkItem,
} from "@/lib/header-config";
import {
  DEFAULT_FOOTER_CONFIG,
  normalizeFooterConfig,
  type FooterConfigData,
} from "@/lib/footer-config";
import { useAutoMinimizeSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BuilderPalette,
  type PaletteDragBlockType,
} from "./components/builder-palette";
import {
  VisualHeaderCanvas,
  type SelectedInspectorTarget,
} from "./components/visual-header-canvas";
import { HeaderInspector } from "./components/header-inspector";
import { QuickMenuTree } from "./components/quick-menu-tree";
import {
  FooterPalette,
  VisualFooterCanvas,
  FooterInspector,
  type FooterInspectorTarget,
} from "./components/footer-studio-panel";
import { useDragAutoScroll } from "./components/use-drag-auto-scroll";
import { broadcastCmsUpdate } from "@/lib/cms-live-sync";
import {
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Monitor,
  Tablet,
  Smartphone,
  Download,
  Upload,
  RotateCcw,
  Save,
  ExternalLink,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type StudioMode = "header" | "footer";
type HeaderEditorView = "quick" | "canvas";

export default function HeaderStudioPage() {
  useAutoMinimizeSidebar();
  const router = useRouter();

  const [studioMode, setStudioMode] = useState<StudioMode>("header");
  const [headerEditorView, setHeaderEditorView] =
    useState<HeaderEditorView>("quick");

  const [config, setConfig] = useState<HeaderConfig>(() =>
    normalizeHeaderConfig(DEFAULT_HEADER_DATA)
  );
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(normalizeHeaderConfig(DEFAULT_HEADER_DATA))
  );

  const [footerConfig, setFooterConfig] = useState<FooterConfigData>(() =>
    normalizeFooterConfig(DEFAULT_FOOTER_CONFIG)
  );
  const [savedFooterSnapshot, setSavedFooterSnapshot] = useState<string>(() =>
    JSON.stringify(normalizeFooterConfig(DEFAULT_FOOTER_CONFIG))
  );
  const [footerTarget, setFooterTarget] = useState<FooterInspectorTarget>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [paletteOpen, setPaletteOpen] = useState(true);
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [autoScale, setAutoScale] = useState(1);

  const [activeTriggerId, setActiveTriggerId] = useState<string>(
    DEFAULT_HEADER_DATA.navLinks[1]?.id || DEFAULT_HEADER_DATA.navLinks[0]?.id || "nav-about"
  );
  const [selectedTarget, setSelectedTarget] = useState<SelectedInspectorTarget>(null);

  const canvasScrollRef = useRef<HTMLDivElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useDragAutoScroll(canvasScrollRef, { active: true });

  const loadLayoutSettings = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [headerRes, footerRes] = await Promise.all([
        fetch("/api/admin/header?strict=1", { cache: "no-store" })
          .then(async (res) => {
            const json = (await res.json().catch(() => ({}))) as {
              header?: Partial<HeaderConfig>;
              error?: string;
            };
            return { ok: res.ok, ...json };
          })
          .catch(() => ({
            ok: false,
            header: undefined as Partial<HeaderConfig> | undefined,
            error: "Network error loading Header settings.",
          })),
        fetch("/api/footer?strict=1", { cache: "no-store" })
          .then(async (res) => {
            const json = (await res.json().catch(() => ({}))) as {
              footer?: Partial<FooterConfigData>;
              error?: string;
            };
            return { ok: res.ok, ...json };
          })
          .catch(() => ({
            ok: false,
            footer: undefined as Partial<FooterConfigData> | undefined,
            error: "Network error loading Footer settings.",
          })),
      ]);

      if (!headerRes.ok || !footerRes.ok) {
        const errMsg =
          headerRes.error ||
          footerRes.error ||
          "Could not load saved layout settings from database.";
        setLoadError(errMsg);
        toast.error(errMsg);
      }

      const normalized = normalizeHeaderConfig(
        headerRes.header || DEFAULT_HEADER_DATA
      );
      setConfig(normalized);
      setSavedSnapshot(JSON.stringify(normalized));
      const firstDropdownOrMega =
        normalized.navLinks.find((l) => l.type !== "link") ||
        normalized.navLinks[0];
      if (firstDropdownOrMega) {
        setActiveTriggerId(firstDropdownOrMega.id);
      }

      const normalizedFooter = normalizeFooterConfig(
        footerRes.footer || DEFAULT_FOOTER_CONFIG
      );
      setFooterConfig(normalizedFooter);
      setSavedFooterSnapshot(JSON.stringify(normalizedFooter));
    } finally {
      setLoading(false);
    }
  }, []);

  // Load persisted header & footer configs on mount
  useEffect(() => {
    void loadLayoutSettings();
  }, [loadLayoutSettings]);

  // Auto-scale desktop 1260px artboard to fit center workspace cleanly
  useEffect(() => {
    const el = canvasScrollRef.current;
    if (!el) return;

    const computeScale = () => {
      const availableWidth = el.clientWidth - 48;
      if (availableWidth <= 0) return;
      const ratio = Math.min(1, Math.max(0.55, availableWidth / 1260));
      setAutoScale(Number(ratio.toFixed(3)));
    };

    computeScale();
    const observer = new ResizeObserver(computeScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [paletteOpen, viewport]);

  const effectiveScale = useMemo(() => {
    if (viewport !== "desktop") return 1;
    return autoScale;
  }, [viewport, autoScale]);

  const isHeaderDirty = useMemo(() => {
    return JSON.stringify(config) !== savedSnapshot;
  }, [config, savedSnapshot]);

  const isFooterDirty = useMemo(() => {
    return JSON.stringify(footerConfig) !== savedFooterSnapshot;
  }, [footerConfig, savedFooterSnapshot]);

  const isDirty = isHeaderDirty || isFooterDirty;

  // Guard against accidental tab close or refresh when unsaved changes exist
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Keyboard shortcut Cmd/Ctrl+S to save changes immediately
  const saveRef = useRef<() => void>(() => {});
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updateConfig = useCallback(
    (updater: (prev: HeaderConfig) => HeaderConfig) => {
      setConfig((prev) => updater(prev));
    },
    []
  );

  const updateFooterConfig = useCallback(
    (updater: (prev: FooterConfigData) => FooterConfigData) => {
      setFooterConfig((prev) => updater(prev));
    },
    []
  );

  // Footer Column Actions
  const handleAddFooterGroup = () => {
    const nextIndex = footerConfig.linkGroups.length;
    updateFooterConfig((prev) => ({
      ...prev,
      linkGroups: [
        ...prev.linkGroups,
        {
          heading: "New Column",
          links: [{ label: "New Link", href: "/" }],
        },
      ],
    }));
    setFooterTarget({ type: "group", groupIndex: nextIndex });
  };

  const handleSetFooterColumnCount = (count: number) => {
    const safeCount = Math.max(1, Math.min(5, count));
    updateFooterConfig((prev) => {
      const current = [...prev.linkGroups];
      if (current.length === safeCount) return prev;
      if (current.length > safeCount) {
        return { ...prev, linkGroups: current.slice(0, safeCount) };
      }
      while (current.length < safeCount) {
        current.push({
          heading: `Column ${current.length + 1}`,
          links: [{ label: "New Link", href: "/" }],
        });
      }
      return { ...prev, linkGroups: current };
    });
    if (footerTarget?.type === "group" && footerTarget.groupIndex >= safeCount) {
      setFooterTarget(null);
    }
  };

  const handleDeleteFooterGroup = (groupIndex: number) => {
    if (footerConfig.linkGroups.length <= 1) {
      toast.error("At least one footer link column is required.");
      return;
    }
    updateFooterConfig((prev) => ({
      ...prev,
      linkGroups: prev.linkGroups.filter((_, i) => i !== groupIndex),
    }));
    if (footerTarget?.type === "group") {
      setFooterTarget(null);
    }
  };

  const handleMoveFooterGroup = (fromIndex: number, toIndex: number) => {
    updateFooterConfig((prev) => {
      const next = [...prev.linkGroups];
      if (
        fromIndex < 0 ||
        fromIndex >= next.length ||
        toIndex < 0 ||
        toIndex >= next.length
      ) {
        return prev;
      }
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { ...prev, linkGroups: next };
    });
    if (footerTarget?.type === "group" && footerTarget.groupIndex === fromIndex) {
      setFooterTarget({ type: "group", groupIndex: toIndex });
    }
  };

  const handleReorderFooterGroupLinks = (
    groupIndex: number,
    fromIndex: number,
    toIndex: number
  ) => {
    updateFooterConfig((prev) => ({
      ...prev,
      linkGroups: prev.linkGroups.map((group, gIdx) => {
        if (gIdx !== groupIndex) return group;
        const nextLinks = [...group.links];
        if (
          fromIndex < 0 ||
          fromIndex >= nextLinks.length ||
          toIndex < 0 ||
          toIndex >= nextLinks.length
        ) {
          return group;
        }
        const [moved] = nextLinks.splice(fromIndex, 1);
        nextLinks.splice(toIndex, 0, moved);
        return { ...group, links: nextLinks };
      }),
    }));
  };

  const handleReorderFooterSocialLinks = (fromIndex: number, toIndex: number) => {
    updateFooterConfig((prev) => {
      const next = [...prev.socialLinks];
      if (
        fromIndex < 0 ||
        fromIndex >= next.length ||
        toIndex < 0 ||
        toIndex >= next.length
      ) {
        return prev;
      }
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { ...prev, socialLinks: next };
    });
  };

  // Trigger Actions
  const handleSelectTrigger = (triggerId: string) => {
    setActiveTriggerId(triggerId);
    setSelectedTarget({ type: "trigger", triggerId });
  };

  const handleAddTrigger = () => {
    const id = `nav-${Date.now()}`;
    const newTrigger: NavLinkItem = {
      id,
      name: "New Link",
      href: "/",
      type: "link",
      position: config.variant === "centered" ? "right" : "left",
      columns: [],
    };

    updateConfig((prev) => ({
      ...prev,
      navLinks: [...prev.navLinks, newTrigger],
    }));
    setActiveTriggerId(id);
    setSelectedTarget({ type: "trigger", triggerId: id });
    toast.success("Added new menu item.");
  };

  const handleRenameTrigger = (triggerId: string, name: string) => {
    updateConfig((prev) => ({
      ...prev,
      navLinks: prev.navLinks.map((n) =>
        n.id === triggerId ? { ...n, name } : n
      ),
    }));
  };

  const handleDeleteTrigger = (triggerId: string) => {
    if (config.navLinks.length <= 1) {
      toast.error("At least one menu trigger is required.");
      return;
    }

    const remaining = config.navLinks.filter((n) => n.id !== triggerId);
    updateConfig((prev) => ({
      ...prev,
      navLinks: remaining,
    }));

    if (activeTriggerId === triggerId && remaining[0]) {
      setActiveTriggerId(remaining[0].id);
    }
    if (
      selectedTarget &&
      "triggerId" in selectedTarget &&
      selectedTarget.triggerId === triggerId
    ) {
      setSelectedTarget(null);
    }
    toast.success("Menu trigger removed.");
  };

  const handleReorderTriggers = (fromIndex: number, toIndex: number) => {
    updateConfig((prev) => {
      const next = [...prev.navLinks];
      const [moved] = next.splice(fromIndex, 1);
      if (!moved) return prev;
      next.splice(toIndex, 0, moved);
      const mid = Math.ceil(next.length / 2);
      const synced = next.map((item, idx) => ({
        ...item,
        position: (idx < mid ? "left" : "right") as "left" | "right",
      }));
      return { ...prev, navLinks: synced };
    });
  };

  // Column Actions
  const handleAddColumn = (
    triggerId: string,
    columnType: "category-links" | "promo-card",
    insertIndex?: number
  ) => {
    const colId = `col-${Date.now()}`;
    const newCol: NavColumnItem =
      columnType === "promo-card"
        ? {
            id: colId,
            title: "HIGHLIGHT",
            type: "promo-card",
            links: [],
            promoPosition: "top",
            promoCard: {
              title: "IEEE SMC 2027 · Ho Chi Minh City",
              description: "Explore tracks, deadlines, and author submission details.",
              image: "/assets/cta-background.webp",
              href: "/submissions",
              badge: "Featured",
              ctaText: "Explore",
            },
          }
        : {
            id: colId,
            title: "NEW CATEGORY",
            type: "category-links",
            links: [
              {
                id: `sub-${Date.now()}`,
                title: "Conference Page",
                href: "/",
                description: "Brief description for this destination",
                icon: "Globe",
              },
            ],
          };

    updateConfig((prev) => ({
      ...prev,
      navLinks: prev.navLinks.map((nav) => {
        if (nav.id !== triggerId) return nav;
        const currentCols = [...(nav.columns || [])];
        if (typeof insertIndex === "number" && insertIndex >= 0) {
          currentCols.splice(insertIndex, 0, newCol);
        } else {
          currentCols.push(newCol);
        }
        return {
          ...nav,
          type: "mega",
          columns: currentCols,
        };
      }),
    }));

    setActiveTriggerId(triggerId);
    setSelectedTarget({ type: "column", triggerId, columnId: colId });
  };

  const handleSetColumnCount = (triggerId: string, count: number) => {
    const safeCount = Math.max(1, Math.min(4, count));
    updateConfig((prev) => ({
      ...prev,
      navLinks: prev.navLinks.map((nav) => {
        if (nav.id !== triggerId) return nav;
        const currentCols = [...(nav.columns || [])];
        if (currentCols.length === safeCount) return nav;
        if (currentCols.length > safeCount) {
          return { ...nav, type: "mega", columns: currentCols.slice(0, safeCount) };
        }
        while (currentCols.length < safeCount) {
          const idx = currentCols.length + 1;
          currentCols.push({
            id: `col-${Date.now()}-${idx}`,
            title: `Column ${idx}`,
            type: "category-links",
            links: [
              {
                id: `sub-${Date.now()}-${idx}`,
                title: "Conference Page",
                href: "/",
                description: "Brief description for this destination",
                icon: "Globe",
              },
            ],
          });
        }
        return { ...nav, type: "mega", columns: currentCols };
      }),
    }));
  };

  const handleDeleteColumn = (triggerId: string, columnId: string) => {
    updateConfig((prev) => ({
      ...prev,
      navLinks: prev.navLinks.map((nav) => {
        if (nav.id !== triggerId) return nav;
        return {
          ...nav,
          columns: (nav.columns || []).filter((c) => c.id !== columnId),
        };
      }),
    }));
    if (
      selectedTarget?.type === "column" &&
      selectedTarget.columnId === columnId
    ) {
      setSelectedTarget({ type: "trigger", triggerId });
    }
  };

  const handleMoveColumn = (
    triggerId: string,
    fromIndex: number,
    toIndex: number
  ) => {
    updateConfig((prev) => ({
      ...prev,
      navLinks: prev.navLinks.map((nav) => {
        if (nav.id !== triggerId || !nav.columns) return nav;
        const nextCols = [...nav.columns];
        if (
          fromIndex < 0 ||
          fromIndex >= nextCols.length ||
          toIndex < 0 ||
          toIndex >= nextCols.length
        ) {
          return nav;
        }
        const [moved] = nextCols.splice(fromIndex, 1);
        nextCols.splice(toIndex, 0, moved);
        return { ...nav, columns: nextCols };
      }),
    }));
  };

  const handleReorderColumnLinks = (
    triggerId: string,
    columnId: string,
    fromIndex: number,
    toIndex: number
  ) => {
    updateConfig((prev) => ({
      ...prev,
      navLinks: prev.navLinks.map((nav) => {
        if (nav.id !== triggerId) return nav;
        return {
          ...nav,
          columns: (nav.columns || []).map((col) => {
            if (col.id !== columnId) return col;
            const nextLinks = [...col.links];
            if (
              fromIndex < 0 ||
              fromIndex >= nextLinks.length ||
              toIndex < 0 ||
              toIndex >= nextLinks.length
            ) {
              return col;
            }
            const [moved] = nextLinks.splice(fromIndex, 1);
            nextLinks.splice(toIndex, 0, moved);
            return { ...col, links: nextLinks };
          }),
        };
      }),
    }));
  };

  const handleSetPromoPosition = (triggerId: string, position: "left" | "right") => {
    updateConfig((prev) => ({
      ...prev,
      navLinks: prev.navLinks.map((nav) =>
        nav.id === triggerId ? { ...nav, promoCardPosition: position } : nav
      ),
    }));
  };

  const handleConvertTriggerToMega = (triggerId: string) => {
    handleAddColumn(triggerId, "category-links");
  };

  const handleDropPaletteBlock = (
    blockType: PaletteDragBlockType,
    insertIndex?: number
  ) => {
    if (blockType === "category-links" || blockType === "promo-card") {
      const targetId =
        activeTriggerId || config.navLinks[0]?.id || "nav-about";
      handleAddColumn(targetId, blockType, insertIndex);
    } else if (blockType === "trigger") {
      handleAddTrigger();
    } else if (blockType === "general") {
      setSelectedTarget({ type: "general" });
    }
  };

  const persistHeaderPayload = async (nextConfig: HeaderConfig): Promise<boolean> => {
    const payload = normalizeHeaderConfig(nextConfig);
    const res = await fetch("/api/admin/header", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to save header settings.");
      return false;
    }
    const savedHeader = normalizeHeaderConfig(data.header || payload);
    setConfig(savedHeader);
    setSavedSnapshot(JSON.stringify(savedHeader));
    window.dispatchEvent(
      new CustomEvent("smc:header-updated", { detail: savedHeader })
    );
    try {
      window.localStorage.setItem(
        "smc_header_sync_payload",
        JSON.stringify({ ts: Date.now(), header: savedHeader })
      );
    } catch {}
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel("smc_header_sync");
      channel.postMessage(savedHeader);
      channel.close();
    }
    broadcastCmsUpdate("header");
    return true;
  };

  // Save, Export, Import, Reset
  const handleSave = async () => {
    setSaving(true);
    try {
      const saveHeader = isHeaderDirty || (!isFooterDirty && studioMode === "header");
      const saveFooter = isFooterDirty || (!isHeaderDirty && studioMode === "footer");

      if (saveHeader) {
        const ok = await persistHeaderPayload(config);
        if (!ok) return;
      }

      if (saveFooter) {
        const res = await fetch("/api/footer", {
          method: "PUT",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(footerConfig),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Failed to save footer settings.");
          return;
        }
        const savedFooter: FooterConfigData = normalizeFooterConfig(
          data.data?.footer || data.footer || footerConfig
        );
        setFooterConfig(savedFooter);
        setSavedFooterSnapshot(JSON.stringify(savedFooter));
        window.dispatchEvent(
          new CustomEvent("smc:footer-updated", { detail: savedFooter })
        );
        try {
          window.localStorage.setItem(
            "smc_footer_sync_payload",
            JSON.stringify(savedFooter)
          );
        } catch {}
        if (typeof BroadcastChannel !== "undefined") {
          const channel = new BroadcastChannel("smc_footer_sync");
          channel.postMessage(savedFooter);
          channel.close();
        }
        broadcastCmsUpdate("footer");
      }

      router.refresh();

      toast.success(
        saveHeader && saveFooter
          ? "Header & Footer published."
          : saveFooter
            ? "Footer configuration published."
            : "Header configuration published."
      );
    } catch {
      toast.error("Network error while saving configuration.");
    } finally {
      setSaving(false);
    }
  };
  useEffect(() => {
    saveRef.current = () => {
      if (!saving) void handleSave();
    };
  });

  const handleExportJson = () => {
    const data = studioMode === "footer" ? footerConfig : config;
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      studioMode === "footer"
        ? "ieee-smc-2027-footer-config.json"
        : "ieee-smc-2027-header-config.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(
      studioMode === "footer" ? "Exported footer JSON." : "Exported header JSON."
    );
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (studioMode === "footer") {
        const merged = normalizeFooterConfig(parsed);
        setFooterConfig(merged);
        setFooterTarget(null);
        toast.success("Imported footer JSON. Click Save Changes to publish.");
      } else {
        const normalized = normalizeHeaderConfig(parsed);
        setConfig(normalized);
        if (normalized.navLinks[0]) {
          setActiveTriggerId(normalized.navLinks[0].id);
        }
        setSelectedTarget(null);
        toast.success("Imported header JSON. Click Save Changes to publish.");
      }
    } catch {
      toast.error("Invalid JSON configuration file.");
    } finally {
      e.target.value = "";
    }
  };

  const handleResetDefaults = () => {
    if (studioMode === "footer") {
      const previousFooter = structuredClone(footerConfig);
      setFooterConfig(normalizeFooterConfig(DEFAULT_FOOTER_CONFIG));
      setFooterTarget(null);
      toast.info("Restored default IEEE SMC 2027 footer template.", {
        action: {
          label: "Undo",
          onClick: () => setFooterConfig(previousFooter),
        },
      });
      return;
    }
    const previousHeader = structuredClone(config);
    const fresh = normalizeHeaderConfig(DEFAULT_HEADER_DATA);
    setConfig(fresh);
    const firstMega =
      fresh.navLinks.find((l) => l.type === "mega") || fresh.navLinks[0];
    if (firstMega) setActiveTriggerId(firstMega.id);
    setSelectedTarget(null);
    toast.info("Restored default IEEE SMC 2027 header template.", {
      action: {
        label: "Undo",
        onClick: () => setConfig(previousHeader),
      },
    });
  };

  return (
    <div className="h-full w-full flex flex-col bg-slate-100 overflow-hidden">
      {/* Studio Top Toolbar */}
      <header className="h-12 min-h-[48px] shrink-0 bg-white border-b border-slate-200 px-3 sm:px-4 flex items-center justify-between gap-2 overflow-x-auto [scrollbar-width:none] z-30">
        {/* Left Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/admin/pages"
            onClick={(e) => {
              if (
                isDirty &&
                !window.confirm("Discard unsaved changes and leave Layout Studio?")
              ) {
                e.preventDefault();
              }
            }}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#115EFF]/40 hover:text-[#115EFF] transition-colors shrink-0"
            title="Back to Pages"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pages</span>
          </Link>

          <div className="hidden md:flex items-center pr-2.5 border-r border-slate-200">
            <span className="text-sm font-bold text-slate-900 tracking-tight">
              Layout Studio
            </span>
          </div>

          {/* Header vs Footer Mode Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200/90">
            <button
              type="button"
              onClick={() => setStudioMode("header")}
              className={cn(
                "px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                studioMode === "header"
                  ? "bg-[#115EFF] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              Header
            </button>
            <button
              type="button"
              onClick={() => setStudioMode("footer")}
              className={cn(
                "px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                studioMode === "footer"
                  ? "bg-[#115EFF] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              Footer
            </button>
          </div>

          {studioMode === "header" && (
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200/90">
              <button
                type="button"
                onClick={() => setHeaderEditorView("quick")}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                  headerEditorView === "quick"
                    ? "bg-white text-[#115EFF] ring-1 ring-[#115EFF]/25 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                Quick Menu
              </button>
              <button
                type="button"
                onClick={() => setHeaderEditorView("canvas")}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                  headerEditorView === "canvas"
                    ? "bg-white text-[#115EFF] ring-1 ring-[#115EFF]/25 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                Visual Canvas
              </button>
            </div>
          )}

          {(studioMode === "footer" || headerEditorView === "canvas") && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setPaletteOpen((prev) => !prev)}
              className={cn(
                "h-8 w-8 p-0 rounded-lg transition-colors",
                paletteOpen
                  ? "text-[#115EFF] bg-[#115EFF]/10 hover:bg-[#115EFF]/15"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              )}
              title={paletteOpen ? "Hide Sidebar Palette" : "Show Sidebar Palette"}
            >
              {paletteOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeftOpen className="w-4 h-4" />
              )}
            </Button>
          )}
        </div>

        {/* Center Viewport Controls */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200/90">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              title="Desktop Viewport"
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer",
                viewport === "desktop"
                  ? "bg-white text-[#115EFF] ring-1 ring-[#115EFF]/25 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport("tablet")}
              title="Tablet Viewport"
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer",
                viewport === "tablet"
                  ? "bg-white text-[#115EFF] ring-1 ring-[#115EFF]/25 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <Tablet className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Tablet</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              title="Mobile Viewport"
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer",
                viewport === "mobile"
                  ? "bg-white text-[#115EFF] ring-1 ring-[#115EFF]/25 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Mobile</span>
            </button>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />

          <div className="flex items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleExportJson}
              title="Export JSON"
              className="h-8 px-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              <Download className="w-3.5 h-3.5 sm:mr-1" />
              <span className="hidden lg:inline">Export</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => importInputRef.current?.click()}
              title="Import JSON"
              className="h-8 px-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              <Upload className="w-3.5 h-3.5 sm:mr-1" />
              <span className="hidden lg:inline">Import</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetDefaults}
              title="Reset defaults"
              className="h-8 px-2 text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:mr-1" />
              <span className="hidden lg:inline">Reset</span>
            </Button>
          </div>

          <span className="h-4 w-px bg-slate-200 mx-0.5" />

          {isDirty ? (
            <Badge
              variant="outline"
              size="sm"
              className="bg-amber-50 text-amber-800 border-amber-200 font-semibold"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Unsaved
            </Badge>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 px-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Synced
            </span>
          )}

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#115EFF]/40 hover:text-[#115EFF] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Live Site</span>
          </a>

          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={handleSave}
            className="h-8 px-3.5 rounded-lg text-xs font-semibold bg-[#115EFF] hover:bg-[#0a4de6] text-white shadow-2xs"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
            ) : (
              <Save className="w-3.5 h-3.5 mr-1.5" />
            )}
            Save Changes
          </Button>
        </div>
      </header>

      {loadError && (
        <div
          role="alert"
          className="shrink-0 bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center justify-between gap-3 text-xs text-amber-900"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="font-medium truncate">
              {loadError} Retry before saving to preserve live settings.
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void loadLayoutSettings()}
            className="h-7 px-2.5 text-xs font-semibold border-amber-300 bg-white hover:bg-amber-100 text-amber-900 shrink-0"
          >
            Retry
          </Button>
        </div>
      )}

      {/* Main Studio Body */}
      {studioMode === "header" && headerEditorView === "quick" ? (
        <div className="flex-1 min-h-0 overflow-auto bg-slate-50">
          {loading ? (
            <div className="h-full flex items-center justify-center gap-2.5 text-sm font-medium text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-[#115eff]" />
              Loading Layout Studio...
            </div>
          ) : (
            <QuickMenuTree
              config={config}
              viewport={viewport}
              activeTriggerId={activeTriggerId}
              onSelectTrigger={setActiveTriggerId}
              onUpdateConfig={updateConfig}
              onPersistConfig={async (nextConfig) => {
                setSaving(true);
                try {
                  const ok = await persistHeaderPayload(nextConfig);
                  if (ok) {
                    router.refresh();
                  }
                } finally {
                  setSaving(false);
                }
              }}
              onSwitchToVisualCanvas={() => setHeaderEditorView("canvas")}
            />
          )}
        </div>
      ) : (
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {paletteOpen &&
            (studioMode === "header" ? (
              <BuilderPalette
                navLinks={config.navLinks}
                activeTriggerId={activeTriggerId}
                onSelectTrigger={handleSelectTrigger}
                onAddTrigger={handleAddTrigger}
                onRenameTrigger={handleRenameTrigger}
                onDeleteTrigger={handleDeleteTrigger}
                onReorderTriggers={handleReorderTriggers}
                onAddColumnBlock={(blockType) =>
                  handleAddColumn(activeTriggerId, blockType)
                }
                onSelectGeneral={() => setSelectedTarget({ type: "general" })}
              />
            ) : (
              <FooterPalette
                config={footerConfig}
                selectedTarget={footerTarget}
                onSelectTarget={setFooterTarget}
                onAddLinkGroup={handleAddFooterGroup}
                onSetColumnCount={handleSetFooterColumnCount}
                onMoveLinkGroup={handleMoveFooterGroup}
                onDeleteLinkGroup={handleDeleteFooterGroup}
              />
            ))}

          {/* Right Workspace Column: Canvas + Docked Fluid Bottom Inspector */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
            {/* Center Dot-Grid Workspace */}
            <div
              ref={canvasScrollRef}
              className="flex-1 min-h-0 overflow-auto relative"
              style={{
                backgroundColor: "#f8fafc",
                backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            >
              {loading ? (
                <div className="h-full flex items-center justify-center gap-2.5 text-sm font-medium text-slate-500">
                  <Loader2 className="w-5 h-5 animate-spin text-[#115eff]" />
                  Loading Layout Studio...
                </div>
              ) : (
                <div
                  className="origin-top mx-auto transition-transform duration-150"
                  style={
                    viewport === "desktop" && effectiveScale !== 1
                      ? {
                          transform: `scale(${effectiveScale})`,
                          transformOrigin: "top center",
                          width: "1260px",
                        }
                      : undefined
                  }
                >
                  {studioMode === "header" ? (
                    <VisualHeaderCanvas
                      config={config}
                      viewport={viewport}
                      activeTriggerId={activeTriggerId}
                      selectedTarget={selectedTarget}
                      onSelectTrigger={setActiveTriggerId}
                      onSelectTarget={setSelectedTarget}
                      onAddColumn={handleAddColumn}
                      onSetColumnCount={handleSetColumnCount}
                      onDeleteColumn={handleDeleteColumn}
                      onMoveColumn={handleMoveColumn}
                      onReorderTriggers={handleReorderTriggers}
                      onReorderColumnLinks={handleReorderColumnLinks}
                      onSetPromoPosition={handleSetPromoPosition}
                      onConvertTriggerToMega={handleConvertTriggerToMega}
                      onDropPaletteBlock={handleDropPaletteBlock}
                    />
                  ) : (
                    <VisualFooterCanvas
                      config={footerConfig}
                      viewport={viewport}
                      selectedTarget={footerTarget}
                      onSelectTarget={setFooterTarget}
                      onMoveLinkGroup={handleMoveFooterGroup}
                      onReorderGroupLinks={handleReorderFooterGroupLinks}
                      onReorderSocialLinks={handleReorderFooterSocialLinks}
                      onDeleteLinkGroup={handleDeleteFooterGroup}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Fluid Bottom Inspector Drawer */}
            {studioMode === "header" ? (
              <HeaderInspector
                config={config}
                target={selectedTarget}
                onClose={() => setSelectedTarget(null)}
                onUpdateConfig={updateConfig}
                onDeleteColumn={handleDeleteColumn}
                onDeleteTrigger={handleDeleteTrigger}
              />
            ) : (
              <FooterInspector
                config={footerConfig}
                target={footerTarget}
                onClose={() => setFooterTarget(null)}
                onUpdateConfig={updateFooterConfig}
                onDeleteLinkGroup={handleDeleteFooterGroup}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
