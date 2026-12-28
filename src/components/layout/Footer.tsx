"use client";

import React, { useContext, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
  Globe,
  FileDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BuilderBlockContext,
  subItemAttr,
} from "@/modules/website-builder/utils/sub-item-path";
import {
  DEFAULT_FOOTER_CONFIG,
  isExternalOrFileHref,
  normalizeFooterConfig,
  normalizeFooterHref,
  type FooterConfigData,
  type FooterLinkItem,
  type FooterLinkGroup,
  type FooterSocialLink,
} from "@/lib/footer-config";

export {
  DEFAULT_FOOTER_CONFIG,
  type FooterLinkItem,
  type FooterLinkGroup,
  type FooterSocialLink,
};

const FLOWER_WHITE = "/assets/flower-ute-white.png";

export interface FooterProps {
  badgeText?: string;
  datesText?: string;
  heading?: string;
  description?: string;
  universityNote?: string;
  secondaryDescription?: string;
  cfpButtonLabel?: string;
  cfpPdfUrl?: string;
  portalButtonLabel?: string;
  websiteUrl?: string;
  venueName?: string;
  address?: string;
  hotline?: string;
  hotlineRaw?: string;
  contactEmail?: string;
  linkGroups?: FooterLinkGroup[];
  socialLinks?: FooterSocialLink[];
  copyrightText?: string;
  footerRightText?: string;
  previewInBuilder?: boolean;
  initialConfig?: Partial<FooterConfigData>;
}

function renderSocialIcon(social: FooterSocialLink) {
  const platform =
    social.platform ||
    (social.href?.includes("facebook")
      ? "facebook"
      : social.href?.includes("youtube")
        ? "youtube"
        : social.href?.includes("ieeesmc")
          ? "smc"
          : "globe");

  if (platform === "facebook") {
    return (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    );
  }

  if (platform === "youtube") {
    return (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    );
  }

  if (platform === "smc") {
    return (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
      </svg>
    );
  }

  return <Globe className="w-4 h-4" />;
}

export function Footer(props: FooterProps = {}) {
  const pathname = usePathname();
  const builderCtx = useContext(BuilderBlockContext);
  const isHiddenOnAdmin =
    Boolean(pathname?.startsWith("/admin")) &&
    !props.previewInBuilder &&
    !builderCtx;
  const [remoteConfig, setRemoteConfig] = useState<Partial<FooterProps> | null>(
    () =>
      props.initialConfig ? normalizeFooterConfig(props.initialConfig) : null
  );
  const [prevInitialJson, setPrevInitialJson] = useState<string>(() =>
    props.initialConfig ? JSON.stringify(props.initialConfig) : ""
  );
  const nextInitialJson = props.initialConfig
    ? JSON.stringify(props.initialConfig)
    : "";
  if (props.initialConfig && nextInitialJson !== prevInitialJson) {
    setPrevInitialJson(nextInitialJson);
    setRemoteConfig(normalizeFooterConfig(props.initialConfig));
  }

  const hasExplicitOverrides =
    props.linkGroups !== undefined ||
    props.heading !== undefined ||
    props.contactEmail !== undefined;

  useEffect(() => {
    if (hasExplicitOverrides || builderCtx || typeof window === "undefined") {
      return;
    }
    let cancelled = false;

    const loadFooter = () => {
      fetch("/api/footer", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!cancelled && data?.footer && typeof data.footer === "object") {
            setRemoteConfig(data.footer);
          }
        })
        .catch(() => {});
    };

    if (!isHiddenOnAdmin) {
      loadFooter();
    }

    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<Partial<FooterProps>>).detail;
      if (detail && !cancelled) setRemoteConfig(detail);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "smc_footer_sync_payload" && e.newValue && !cancelled) {
        try {
          setRemoteConfig(JSON.parse(e.newValue));
        } catch {}
      }
    };
    const onFocus = () => {
      if (!isHiddenOnAdmin && !cancelled) loadFooter();
    };
    const onVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        !isHiddenOnAdmin &&
        !cancelled
      ) {
        loadFooter();
      }
    };

    window.addEventListener("smc:footer-updated", onUpdated);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("smc_footer_sync");
      channel.onmessage = (ev) => {
        if (ev.data && !cancelled) setRemoteConfig(ev.data);
      };
    }

    return () => {
      cancelled = true;
      window.removeEventListener("smc:footer-updated", onUpdated);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      channel?.close();
    };
  }, [isHiddenOnAdmin, hasExplicitOverrides, builderCtx]);

  if (isHiddenOnAdmin) {
    return null;
  }

  const base = { ...DEFAULT_FOOTER_CONFIG, ...remoteConfig };
  const badgeText = props.badgeText ?? base.badgeText;
  const datesText = props.datesText ?? base.datesText;
  const heading = props.heading ?? base.heading;
  const description = props.description ?? base.description;
  const universityNote = props.universityNote ?? base.universityNote;
  const secondaryDescription =
    props.secondaryDescription ?? base.secondaryDescription;
  const cfpButtonLabel = props.cfpButtonLabel ?? base.cfpButtonLabel;
  const cfpPdfUrl = props.cfpPdfUrl ?? base.cfpPdfUrl;
  const portalButtonLabel = props.portalButtonLabel ?? base.portalButtonLabel;
  const websiteUrl = props.websiteUrl ?? base.websiteUrl;
  const venueName = props.venueName ?? base.venueName;
  const address = props.address ?? base.address;
  const hotline = props.hotline ?? base.hotline;
  const hotlineRaw = hotline
    ? hotline.replace(/[^+\d]/g, "") || props.hotlineRaw || base.hotlineRaw
    : "";
  const contactEmail = props.contactEmail ?? base.contactEmail;
  const rawLinkGroups =
    props.linkGroups !== undefined
      ? Array.isArray(props.linkGroups)
        ? props.linkGroups
        : []
      : base.linkGroups;
  const activeLinkGroups = rawLinkGroups.map((group) => ({
    ...group,
    links: Array.isArray(group.links)
      ? group.links.map((link) => {
          const isStaticCfpPdf =
            typeof link.href === "string" &&
            (link.href === "/cfp-ieee-smc-2027.pdf" ||
              link.href === "/CFP - IEEE SMC 2027.pdf");
          return isStaticCfpPdf &&
            cfpPdfUrl &&
            cfpPdfUrl.toLowerCase().endsWith(".pdf")
            ? { ...link, href: cfpPdfUrl }
            : link;
        })
      : [],
  }));
  const activeSocialLinks =
    props.socialLinks !== undefined
      ? Array.isArray(props.socialLinks)
        ? props.socialLinks
        : []
      : base.socialLinks;
  const copyrightText = props.copyrightText ?? base.copyrightText;
  const footerRightText = props.footerRightText ?? base.footerRightText;

  const isUtilityPortalRoute = Boolean(
    pathname?.startsWith("/login") || pathname?.startsWith("/portal")
  );

  return (
    <footer className="page-border-x-light relative z-40 bg-[#023051] text-white">
      <div className="relative overflow-hidden bg-[#023051]">
        {/* Giant HCM-UTE white flower watermark matching hcmute-website-frontend 1:1 */}
        <div className="absolute bottom-0 left-0 -translate-x-1/2 translate-y-1/2 w-[45rem] h-[45rem] sm:w-[60rem] sm:h-[60rem] opacity-[0.08] pointer-events-none rotate-[30deg]">
          <Image src={FLOWER_WHITE} alt="" fill className="object-contain" />
        </div>

        {/* Top CFP & Submission Action Band */}
        {!isUtilityPortalRoute &&
          (heading || cfpButtonLabel || portalButtonLabel) && (
            <div className="relative z-10 border-b border-white/20">
              <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] py-7 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8">
                  {(badgeText || datesText) && (
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/30 text-xs font-bold text-white mb-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      {badgeText && <span>{badgeText}</span>}
                      {badgeText && datesText && (
                        <span className="text-white/60">•</span>
                      )}
                      {datesText && <span>{datesText}</span>}
                    </div>
                  )}
                  {heading && (
                    <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                      {heading}
                    </h3>
                  )}
                  {description && (
                    <p className="mt-1.5 text-sm text-white/90 max-w-2xl leading-relaxed">
                      {description}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col xl:flex-row lg:justify-end gap-2.5">
                  {cfpButtonLabel &&
                    (isExternalOrFileHref(cfpPdfUrl) ? (
                      <a
                        href={cfpPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-white text-[#023051] hover:bg-[#E8EFF5] font-bold text-sm rounded-xl transition-all shadow-sm hover:shadow-md group whitespace-nowrap"
                      >
                        <span>{cfpButtonLabel}</span>
                        <ArrowUpRight className="w-4 h-4 text-[#023051] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    ) : (
                      <Link
                        href={cfpPdfUrl || "/submissions"}
                        className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-white text-[#023051] hover:bg-[#E8EFF5] font-bold text-sm rounded-xl transition-all shadow-sm hover:shadow-md group whitespace-nowrap"
                      >
                        <span>{cfpButtonLabel}</span>
                        <ArrowUpRight className="w-4 h-4 text-[#023051] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    ))}
                  {portalButtonLabel &&
                    (isExternalOrFileHref(websiteUrl) ? (
                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 h-11 px-4 bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
                      >
                        <FileDown className="w-4 h-4 text-white" />
                        <span>{portalButtonLabel}</span>
                      </a>
                    ) : (
                      <Link
                        href={websiteUrl || "/portal"}
                        className="inline-flex items-center justify-center gap-2 h-11 px-4 bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
                      >
                        <Globe className="w-4 h-4 text-white" />
                        <span>{portalButtonLabel}</span>
                      </Link>
                    ))}
                </div>
              </div>
            </div>
          )}

        {/* Main 12-Column Footer Grid matching hcmute-website-frontend 1:1 */}
        <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] py-10 lg:py-14 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Left: HCM-UTE & IEEE SMC 2027 Brand Identity & Contact (lg:col-span-4) */}
            <div className="lg:col-span-4">
              <div className="flex flex-col items-start gap-3 mb-5">
                <a
                  href="https://hcmute.edu.vn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center transition-opacity hover:opacity-90 max-w-full"
                  title="HCM-UTE • Ho Chi Minh City University of Technology and Engineering"
                >
                  <Image
                    src="/logo/rectangle-logo.png"
                    alt="HCM-UTE • Ho Chi Minh City University of Technology and Engineering"
                    width={240}
                    height={56}
                    className="h-12 sm:h-14 w-auto object-contain"
                  />
                </a>

                <a
                  href="https://www.ieeesmc.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/20 border border-white/25 px-3.5 py-2 text-xs font-semibold text-white leading-snug transition-colors max-w-full"
                  title="IEEE Systems, Man, and Cybernetics Society"
                >
                  <span className="w-2 h-2 rounded-full bg-white shrink-0" />
                  <span>
                    IEEE Systems, Man, and Cybernetics Society • Technical Sponsor
                  </span>
                </a>
              </div>

              {universityNote && (
                <p className="text-white font-semibold text-sm leading-snug mb-1.5">
                  {universityNote}
                </p>
              )}

              {secondaryDescription && (
                <p className="text-white/90 text-xs sm:text-sm leading-relaxed mb-5">
                  {secondaryDescription}
                </p>
              )}

              {!secondaryDescription && universityNote && (
                <div className="mb-4" />
              )}

                <div className="space-y-2.5 text-sm text-white/95">
                {(venueName || address) && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 mt-0.5 text-white shrink-0" />
                    <span className="whitespace-pre-line">
                      {venueName}
                      {venueName && address ? `, ${address}` : address}
                    </span>
                  </div>
                )}
                {hotline && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-white shrink-0" />
                    <a
                      href={`tel:${hotlineRaw}`}
                      className="hover:text-white hover:underline transition-colors"
                    >
                      {hotline}
                    </a>
                  </div>
                )}
                {contactEmail && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-white shrink-0" />
                    <a
                      href={`mailto:${contactEmail}`}
                      className="hover:text-white hover:underline transition-colors"
                    >
                      {contactEmail}
                    </a>
                  </div>
                )}
              </div>

              {activeSocialLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-5">
                  {activeSocialLinks.map((social, sIdx) => (
                    <a
                      key={`${social.name}-${sIdx}`}
                      href={social.href || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      {...subItemAttr(["socialLinks", sIdx])}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 border border-white/25 text-xs font-semibold text-white transition-all duration-200 backdrop-blur-sm hover:bg-white hover:text-[#023051]"
                      title={social.name}
                    >
                      {renderSocialIcon(social)}
                      <span>{social.name}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Right: 4-Column Quick Links (lg:col-span-8) */}
            <div className="lg:col-span-8">
              <div
                className={cn(
                  "grid gap-8",
                  activeLinkGroups.length === 1
                    ? "grid-cols-1"
                    : activeLinkGroups.length === 2
                      ? "grid-cols-1 sm:grid-cols-2"
                      : activeLinkGroups.length === 3
                        ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3"
                        : activeLinkGroups.length >= 5
                          ? "grid-cols-2 md:grid-cols-5"
                          : "grid-cols-2 md:grid-cols-4"
                )}
              >
                {activeLinkGroups.map((group, gIdx) => (
                  <div
                    key={`${group.heading}-${gIdx}`}
                    {...subItemAttr(["linkGroups", gIdx])}
                  >
                    <h3 className="text-white font-bold text-xs sm:text-sm uppercase mb-4 tracking-wider">
                      {group.heading}
                    </h3>
                    <ul className="space-y-2.5">
                      {(group.links || []).map((link, lIdx) => {
                        const resolvedHref = normalizeFooterHref(link.href);
                        const isExternal = isExternalOrFileHref(resolvedHref);
                        return (
                          <li
                            key={`${link.label}-${lIdx}`}
                            {...subItemAttr([
                              "linkGroups",
                              gIdx,
                              "links",
                              lIdx,
                            ])}
                          >
                            {isExternal ? (
                              <a
                                href={resolvedHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-white/90 text-sm hover:text-white transition-colors duration-150 inline-flex items-center gap-1 group"
                              >
                                <span className="whitespace-pre-line">{link.label}</span>
                                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-y-0.5 translate-x-0.5 group-hover:opacity-100 transition-all duration-150 shrink-0 text-white" />
                              </a>
                            ) : (
                              <Link
                                href={resolvedHref}
                                prefetch={false}
                                className="text-white/90 text-sm hover:text-white transition-colors duration-150 inline-flex items-center gap-1 group"
                              >
                                <span className="whitespace-pre-line">{link.label}</span>
                                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-y-0.5 translate-x-0.5 group-hover:opacity-100 transition-all duration-150 shrink-0 text-white" />
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="relative border-t border-white/20 bg-[#01223A]">
        <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] py-5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
            {copyrightText ? (
              <p className="text-white/95 text-center md:text-left">
                {copyrightText}
              </p>
            ) : (
              <div />
            )}
            {footerRightText && (
              <p className="text-white/90 font-medium">{footerRightText}</p>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
