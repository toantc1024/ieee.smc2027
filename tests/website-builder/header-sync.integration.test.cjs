/* eslint-disable @typescript-eslint/no-require-imports -- Integration test uses the shared CommonJS loader. */
const test = require("node:test");
const assert = require("node:assert/strict");
const Module = require("node:module");
const { JSDOM } = require("jsdom");
const React = require("react");
const { act } = React;

const {
  normalizeHeaderConfig,
  splitCenteredNavLinks,
  buildMobileNavItems,
  triggerHasMegaMenu,
} = require("../../src/lib/header-config.ts");

test("normalizeHeaderConfig preserves deleted Home, cleared topbar fields, and custom hotline dial string", () => {
  const edited = normalizeHeaderConfig({
    variant: "centered",
    showLogo: false,
    brand: {
      conferenceTitle: "HCM-UTE SMC 2027",
      conferenceSubtitle: "",
    },
    topbar: {
      enabled: true,
      hotline: "",
      hotlineRaw: "+84981479507",
      email: "",
      hostBadgeText: "",
      societyBadgeText: "",
      showSearch: false,
      searchPlaceholder: "",
      quickLinks: [],
    },
    ctaButton: {
      enabled: true,
      label: "Register Delegate",
      href: "/registration",
    },
    navLinks: [
      {
        id: "nav-tracks",
        name: "Technical Tracks",
        href: "/program/sessions",
        type: "mega",
        position: "left",
        promoCard: {
          title: "Sidebar Spotlight",
          description: "Featured sidebar promo card",
          image: "/assets/cta-background.webp",
          href: "/submissions",
          badge: "Spotlight",
          ctaText: "Submit",
        },
        columns: [
          {
            id: "col-1",
            title: "Main Pillars",
            type: "category-links",
            promoPosition: "bottom",
            promoCard: {
              title: "Column Spotlight",
              description: "Attached column promo card",
              image: "/assets/cta-background.webp",
              href: "/travel",
              badge: "Column",
              ctaText: "Explore",
            },
            links: [
              {
                id: "link-cyb",
                title: "Cybernetics Track",
                href: "/program/sessions?track=CYB",
                icon: "Bot",
                featured: true,
              },
            ],
          },
        ],
      },
      {
        id: "nav-venue",
        name: "Venue & Hotels",
        href: "/travel",
        type: "link",
        position: "right",
      },
    ],
  });

  assert.equal(edited.navLinks.length, 2, "must not re-inject deleted Home link");
  assert.equal(edited.navLinks.some((n) => n.name === "Home"), false);
  assert.equal(edited.topbar.hotline, "", "cleared hotline must stay empty");
  assert.equal(edited.topbar.hotlineRaw, "", "cleared hotline must clear hotlineRaw");
  assert.equal(edited.topbar.email, "", "cleared email must stay empty");
  assert.deepEqual(edited.topbar.quickLinks, [], "deleted quickLinks must stay empty");

  const withCustomPhone = normalizeHeaderConfig({
    topbar: {
      enabled: true,
      hotline: "+84 (28) 3896-8641",
      hotlineRaw: "+84981479507",
      email: "office@hcmute.edu.vn",
      hostBadgeText: "",
      societyBadgeText: "",
      quickLinks: [],
    },
  });
  assert.equal(withCustomPhone.topbar.hotlineRaw, "+842838968641");

  const { leftNavLinks, rightNavLinks } = splitCenteredNavLinks(edited.navLinks);
  assert.deepEqual(leftNavLinks.map((i) => i.id), ["nav-tracks"]);
  assert.deepEqual(rightNavLinks.map((i) => i.id), ["nav-venue"]);

  const mobileItems = buildMobileNavItems(edited);
  assert.deepEqual(
    mobileItems.map((i) => i.id),
    ["nav-tracks", "nav-venue"],
    "mobile nav must not inject hardcoded ghost links when quickLinks is empty"
  );

  const promoOnlyTrigger = {
    id: "nav-promo-only",
    name: "Highlights",
    href: "/",
    type: "mega",
    columns: [],
    promoCard: {
      title: "Promo Only",
      description: "Works without columns",
      image: "/assets/cta-background.webp",
      href: "/",
    },
  };
  assert.equal(triggerHasMegaMenu(promoOnlyTrigger), true);
});

test("Admin VisualHeaderCanvas and Public Header render 1:1 and sync live across /admin -> public navigation", async () => {
  const dom = new JSDOM('<!doctype html><html><body><div id="canvas"></div><div id="public"></div></body></html>', {
    pretendToBeVisual: true,
    url: "http://localhost:3000/admin/header",
  });

  let currentMockPathname = "/admin/header";
  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === "next/navigation") {
      return {
        usePathname: () => currentMockPathname,
        useRouter: () => ({
          push: () => {},
          replace: () => {},
          refresh: () => {},
          prefetch: () => {},
        }),
      };
    }
    if (request === "next/link") {
      return {
        __esModule: true,
        default: ({ href, children, ...rest }) =>
          React.createElement("a", { href, ...rest }, children),
      };
    }
    return originalLoad.call(this, request, parent, isMain);
  };

  class MockResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  const descriptors = new Map();
  const keys = [
    "window",
    "document",
    "navigator",
    "Node",
    "Element",
    "HTMLElement",
    "MutationObserver",
    "DOMParser",
    "getComputedStyle",
    "requestAnimationFrame",
    "cancelAnimationFrame",
    "CustomEvent",
    "MouseEvent",
    "StorageEvent",
    "localStorage",
    "ResizeObserver",
    "fetch",
    "IS_REACT_ACT_ENVIRONMENT",
  ];

  let serverStoredHeader = normalizeHeaderConfig({
    variant: "centered",
    showLogo: false,
    brand: {
      conferenceTitle: "HCM-UTE PORTAL",
      conferenceSubtitle: "",
    },
    topbar: {
      enabled: true,
      hotline: "",
      hotlineRaw: "",
      email: "custom-sync@hcmute.edu.vn",
      hostBadgeText: "",
      societyBadgeText: "",
      showSearch: false,
      quickLinks: [],
    },
    ctaButton: {
      enabled: true,
      label: "Join Symposium",
      href: "/registration",
    },
    navLinks: [
      {
        id: "nav-keynotes",
        name: "Keynote Speakers",
        href: "/program",
        type: "link",
        position: "left",
      },
      {
        id: "nav-mega-both",
        name: "Author Hub",
        href: "/submissions",
        type: "mega",
        position: "right",
        promoCard: {
          title: "Sidebar Promo Visible",
          description: "Must stay visible alongside column promo",
          image: "/assets/cta-background.webp",
          href: "/submissions",
          badge: "Sidebar",
          ctaText: "Open",
        },
        columns: [
          {
            id: "col-author",
            title: "Submission Links",
            type: "category-links",
            promoPosition: "bottom",
            promoCard: {
              title: "Column Promo Visible",
              description: "Inside column",
              image: "/assets/cta-background.webp",
              href: "/#cfp",
              badge: "Column",
              ctaText: "Read",
            },
            links: [
              {
                id: "sub-1",
                title: "Camera Ready Upload",
                href: "/submissions",
                icon: "FileText",
                featured: true,
              },
            ],
          },
        ],
      },
    ],
  });

  const mockFetch = async (url) => {
    if (String(url).includes("/api/auth/me")) {
      return { ok: false, json: async () => ({}) };
    }
    if (String(url).includes("/api/admin/header")) {
      return {
        ok: true,
        json: async () => ({ success: true, header: serverStoredHeader }),
      };
    }
    return { ok: false, json: async () => ({}) };
  };

  for (const key of keys) {
    descriptors.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    let value;
    if (key === "IS_REACT_ACT_ENVIRONMENT") value = true;
    else if (key === "ResizeObserver") value = MockResizeObserver;
    else if (key === "fetch") value = mockFetch;
    else if (key === "requestAnimationFrame" || key === "cancelAnimationFrame") {
      value = dom.window[key].bind(dom.window);
    } else {
      value = dom.window[key];
    }
    Object.defineProperty(globalThis, key, { value, configurable: true });
  }
  dom.window.ResizeObserver = MockResizeObserver;
  dom.window.fetch = mockFetch;

  let canvasRoot;
  let publicRoot;
  try {
    delete require.cache[require.resolve("../../src/components/layout/Header.tsx")];
    delete require.cache[
      require.resolve("../../src/app/admin/(dashboard)/header/components/visual-header-canvas.tsx")
    ];

    const { createRoot } = require("react-dom/client");
    const { Header } = require("../../src/components/layout/Header.tsx");
    const {
      VisualHeaderCanvas,
    } = require("../../src/app/admin/(dashboard)/header/components/visual-header-canvas.tsx");

    canvasRoot = createRoot(document.getElementById("canvas"));
    publicRoot = createRoot(document.getElementById("public"));

    // 1. Mount <Header /> while on /admin/header (hidden on admin), then dispatch smc:header-updated
    await act(async () => {
      publicRoot.render(React.createElement(Header));
    });
    assert.equal(
      document.getElementById("public").textContent,
      "",
      "Header stays hidden while on /admin/header"
    );

    const updatedFromStudio = normalizeHeaderConfig({
      ...serverStoredHeader,
      ctaButton: {
        enabled: true,
        label: "Submit Camera Ready",
        href: "/submissions",
      },
    });
    serverStoredHeader = updatedFromStudio;

    await act(async () => {
      window.dispatchEvent(
        new dom.window.CustomEvent("smc:header-updated", {
          detail: updatedFromStudio,
        })
      );
    });

    // 2. Navigate from /admin/header to public "/" and render VisualHeaderCanvas alongside Public Header
    currentMockPathname = "/";
    await act(async () => {
      canvasRoot.render(
        React.createElement(VisualHeaderCanvas, {
          config: updatedFromStudio,
          viewport: "desktop",
          activeTriggerId: "nav-mega-both",
          selectedTarget: null,
          onSelectTrigger: () => {},
          onSelectTarget: () => {},
          onAddColumn: () => {},
          onSetColumnCount: () => {},
          onDeleteColumn: () => {},
          onMoveColumn: () => {},
          onReorderTriggers: () => {},
          onReorderColumnLinks: () => {},
          onSetPromoPosition: () => {},
          onConvertTriggerToMega: () => {},
          onDropPaletteBlock: () => {},
        })
      );
      publicRoot.render(React.createElement(Header));
    });

    const canvasText = document.getElementById("canvas").textContent;
    const publicEl = document.getElementById("public");
    const publicText = publicEl.textContent;

    // Deleted Home & default quickLinks must NOT resurrect on Public Header
    assert.equal(publicText.includes("Home"), false, "deleted Home must not appear on public header");
    assert.equal(publicText.includes("+84 981 479 507"), false, "cleared hotline must not resurrect default");
    assert.equal(publicText.includes("Partnership & Exhibition"), false, "deleted quick links must not resurrect");

    // Edited fields match 1:1 between Admin Canvas and Public Header
    for (const expected of [
      "HCM-UTE PORTAL",
      "custom-sync@hcmute.edu.vn",
      "Keynote Speakers",
      "Author Hub",
      "Submit Camera Ready",
    ]) {
      assert.equal(canvasText.includes(expected), true, `Canvas missing "${expected}"`);
      assert.equal(publicText.includes(expected), true, `Public Header missing "${expected}"`);
    }

    // Open "Author Hub" mega menu on Public Header and verify BOTH Sidebar Promo and Column Promo render (1:1 with Canvas)
    const authorHubBtn = Array.from(publicEl.querySelectorAll("button")).find((b) =>
      b.textContent.includes("Author Hub")
    );
    assert.ok(authorHubBtn, "Author Hub mega-menu trigger button exists on public header");
    await act(async () => {
      authorHubBtn.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
    });

    const openPublicText = publicEl.textContent;
    assert.equal(canvasText.includes("Sidebar Promo Visible"), true);
    assert.equal(canvasText.includes("Column Promo Visible"), true);
    assert.equal(
      openPublicText.includes("Sidebar Promo Visible"),
      true,
      "Public Header must not hide Sidebar Featured Promo Card when column also has a promo card"
    );
    assert.equal(openPublicText.includes("Column Promo Visible"), true);
    assert.equal(openPublicText.includes("Camera Ready Upload"), true);
  } finally {
    if (canvasRoot) await act(async () => canvasRoot.unmount());
    if (publicRoot) await act(async () => publicRoot.unmount());
    Module._load = originalLoad;
    for (const [key, descriptor] of descriptors) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
    dom.window.close();
  }
});
