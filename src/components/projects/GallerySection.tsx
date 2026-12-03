"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import Image from "next/image";
import { Share2, Check } from "lucide-react";

import { PhotographyGallery } from "./PhotographyGallery";
import { GraphicDesignGallery } from "./GraphicDesignGallery";
import { VideographyGallery } from "./VideographyGallery";
import { VideoEditingGallery } from "./VideoEditingGallery";
import { WebDevelopingGallery } from "./WebDevelopingGallery";

import { type PhotographyEvent, type VideoProject, type WebDevImage, type SiteDetails } from "../../lib/workdata";

const DIGITAL_WORK_TABS = [
  { label: "Web Development", value: "web-dev" },
  { label: "Graphic Design", value: "graphic-design" },
  { label: "Video Editing", value: "video-editing" },
];

const PRODUCTIONS_WORK_TABS = [
  { label: "Photography", value: "photography" },
  { label: "Videography", value: "videography" },
  { label: "Event Productions", value: "event-productions" },
];

const ALL_WORK_TABS = [
  { label: "Photography", value: "photography" },
  { label: "Videography", value: "videography" },
  { label: "Event Productions", value: "event-productions" },
  { label: "Web Development", value: "web-dev" },
  { label: "Graphic Design", value: "graphic-design" },
  { label: "Video Editing", value: "video-editing" },
];

const TAB_TITLES: Record<string, string> = {
  // Digital
  "web-dev": "Web Development Portfolio | Frametoque Digital",
  "graphic-design": "Graphic Design Portfolio | Frametoque Digital",
  "video-editing": "Video Editing & Motion Design Portfolio | Frametoque Digital",
  // Productions
  "photography": "Commercial & Event Photography Portfolio | Frametoque Productions",
  "videography": "Cinematic Videography Portfolio | Frametoque Productions",
  "event-productions": "Live Event Productions Portfolio | Frametoque Productions",
};

const TAB_DESCRIPTIONS: Record<string, string> = {
  // Digital
  "web-dev": "Explore production web architectures, responsive web apps, and modern high-converting websites by Frametoque Digital.",
  "graphic-design": "Explore creative brand identities, commercial posters, and visual communication designs crafted by Frametoque Digital.",
  "video-editing": "Explore cinematic video reels, motion graphics, and high-energy short visual edits produced by Frametoque Digital.",
  // Productions
  "photography": "Explore commercial, event, concert, and portrait photography captures by Frametoque Productions.",
  "videography": "Explore cinematic aftermovies, corporate commercials, and broadcast-grade videography by Frametoque Productions.",
  "event-productions": "Explore concert stage setups, live streaming, multi-camera broadcasting, and full-scale event productions by Frametoque Productions.",
};

function getHeroForTab(tab: string): string {
  switch (tab) {
    case "photography":      return "/projects/photography-cover.jpg";
    case "videography":      return "/projects/videography-cover.jpg";
    case "event-productions": return "/projects/videography-cover.jpg";
    case "graphic-design":   return "/projects/graphic-design-cover.jpg";
    case "video-editing":    return "/projects/vid-edit-cover.jpg";
    case "web-dev":          return "/projects/web-dev-cover.jpg";
    default:                 return "/projects/vid-edit-cover.jpg";
  }
}

function SingleHeroImage({
  tab, label, src, isActive,
}: {
  tab: string; label: string; src: string; isActive: boolean;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const isYoutube = tab === "videography" && src.includes("ytimg.com");

  useEffect(() => { setCurrentSrc(src); }, [src]);

  const handleError = () => {
    if (isYoutube && currentSrc.includes("maxresdefault")) {
      setCurrentSrc(currentSrc.replace("maxresdefault", "hqdefault"));
    }
  };

  return (
    <Image
      src={currentSrc}
      alt={`${label} hero`}
      fill
      priority={isActive}
      onError={handleError}
      className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
        isActive ? "opacity-100 scale-105 z-10" : "opacity-0 scale-100 z-0"
      }`}
      sizes="100vw"
    />
  );
}

function ProjectHero({ activeTab }: { activeTab: string }) {
  return (
    <section className="relative h-[40vh] md:h-[35vh] w-full bg-black overflow-hidden flex items-center justify-center">
      {ALL_WORK_TABS.map((t) => (
        <SingleHeroImage
          key={t.value}
          tab={t.value}
          label={t.label}
          src={getHeroForTab(t.value)}
          isActive={activeTab === t.value}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/40 to-black z-20 pointer-events-none" />
    </section>
  );
}

interface GallerySectionProps {
  initialTab?: string;
  arm?: "digital" | "productions";
  showHero?: boolean;
  photographyEvents?: PhotographyEvent[]; 
  graphicImages?: string[];
  videographyUrls?: VideoProject[];  
  videoEditingUrls?: VideoProject[];
  eventProductionUrls?: VideoProject[];
  webProjects?: WebDevImage[];      
  webDetailsMap?: Record<string, SiteDetails>; 
}

const GallerySection = ({
  initialTab,
  arm,
  showHero = !arm,
  photographyEvents = [],
  graphicImages = [],
  videographyUrls = [],
  videoEditingUrls = [],
  eventProductionUrls = [],
  webProjects = [],
  webDetailsMap = {},
}: GallerySectionProps) => {

  const defaultTab = arm === "digital" ? "web-dev" : "photography";
  const [activeTab, setActiveTab] = useState(initialTab || defaultTab);
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [copied, setCopied] = useState(false);

  const initialMetaRef = useRef<{
    title: string;
    description: string | null;
    ogTitle: string | null;
    ogDescription: string | null;
    twitterTitle: string | null;
    twitterDescription: string | null;
  } | null>(null);

  const isDigital = arm === "digital";
  const isProductions = arm === "productions";

  const availableTabs = isDigital
    ? DIGITAL_WORK_TABS
    : isProductions
    ? PRODUCTIONS_WORK_TABS
    : ALL_WORK_TABS;

  const basePath = isDigital
    ? "/digital"
    : isProductions
    ? "/productions"
    : "/projects";

  useEffect(() => {
    if (typeof document === "undefined" || initialMetaRef.current) return;
    initialMetaRef.current = {
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? null,
      ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute("content") ?? null,
      ogDescription: document.querySelector('meta[property="og:description"]')?.getAttribute("content") ?? null,
      twitterTitle: document.querySelector('meta[name="twitter:title"]')?.getAttribute("content") ?? null,
      twitterDescription: document.querySelector('meta[name="twitter:description"]')?.getAttribute("content") ?? null,
    };
  }, []);

  const applyTabMetadata = useCallback((tab: string | null) => {
    if (typeof document === "undefined") return;
    const setMeta = (selector: string, value: string | null) => {
      if (value === null) return;
      document.querySelector(selector)?.setAttribute("content", value);
    };

    if (!tab) {
      const initial = initialMetaRef.current;
      if (!initial) return;
      document.title = initial.title;
      setMeta('meta[name="description"]', initial.description);
      setMeta('meta[property="og:title"]', initial.ogTitle);
      setMeta('meta[property="og:description"]', initial.ogDescription);
      setMeta('meta[name="twitter:title"]', initial.twitterTitle);
      setMeta('meta[name="twitter:description"]', initial.twitterDescription);
      return;
    }

    const title = TAB_TITLES[tab] ?? null;
    const desc = TAB_DESCRIPTIONS[tab] ?? null;
    if (title) document.title = title;
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', desc);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', desc);
  }, []);

  useEffect(() => {
    setActiveTab(initialTab || defaultTab);
  }, [initialTab, defaultTab]);

  useEffect(() => {
    const handlePopState = () => {
      if (typeof window !== "undefined") {
        const pathname = window.location.pathname;
        if (pathname === basePath) {
          setActiveTab(initialTab || defaultTab);
          applyTabMetadata(null);
          return;
        }
        const pathSegments = pathname.split("/").filter(Boolean);
        const lastSegment = pathSegments[pathSegments.length - 1];
        if (availableTabs.some((t) => t.value === lastSegment)) {
          setActiveTab(lastSegment);
          applyTabMetadata(lastSegment);
        }
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [availableTabs, applyTabMetadata, basePath, defaultTab, initialTab]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setLightboxIndex(-1);
    if (typeof window !== "undefined") {
      const targetUrl = `${basePath}/${tab}`;
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({ tab }, "", targetUrl);
      }
      applyTabMetadata(tab);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const origin = typeof window !== "undefined" ? window.location.origin : "https://frametoque.com";
    const shareUrl = `${origin}${basePath}/${activeTab}`;
    const title = TAB_TITLES[activeTab] || "Frametoque Portfolio";
    const text = TAB_DESCRIPTIONS[activeTab] || `Explore our ${activeLabel} portfolio`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text,
          url: shareUrl,
        });
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") {
          return;
        }
      }
    }

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  const activeLabel = availableTabs.find((t) => t.value === activeTab)?.label ?? "";

  const lightboxSlides =
    activeTab === "photography"
      ? photographyEvents.flatMap(e => e.images.map(img => ({ src: img.src, width: img.width, height: img.height })))
      : activeTab === "graphic-design"
        ? graphicImages.map((src) => ({ src }))
        : [];

  return (
    <>
      {showHero && <ProjectHero activeTab={activeTab} />}

      <section id="work" className="py-24 px-4 sm:px-6 lg:px-8 bg-black text-white border-t border-white/5 relative">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-400 px-3.5 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 inline-block mb-4">
            Portfolio
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-4 tracking-tight">
            <span className="text-white">What We </span>
            <span className="bg-gradient-to-r from-brand-300 via-brand-400 to-brand-500 bg-clip-text text-transparent">
              Did
            </span>
          </h2>
          <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            {arm === "digital"
              ? "Explore live production web architectures, responsive corporate sites, and visual brand identity systems crafted by Frametoque Digital."
              : arm === "productions"
              ? "Explore our commercial photography, broadcast-grade videography, and post-production showreels crafted by Frametoque Productions."
              : `Explore our diverse portfolio of cinematic and beautiful ${activeLabel.toLowerCase()} captures.`}
          </p>
        </div>

        <div className="mb-12 sm:mb-16">
          <div className="flex justify-center">
            {/* Mobile: Wrapped */}
            <div className="flex sm:hidden flex-wrap gap-2 w-full pb-2 px-4">
              {availableTabs.map((tab) => (
                <button
                  type="button"
                  key={tab.value}
                  onClick={() => handleTabChange(tab.value)}
                  className={`
                    flex-1 min-w-[calc(50%-4px)] max-w-[calc(50%-4px)] px-3 py-2.5 rounded-full text-xs font-medium transition-all duration-300 text-center cursor-pointer
                    ${activeTab === tab.value
                      ? "bg-brand-500 text-white shadow-lg shadow-brand-500/30"
                      : "text-gray-400 bg-white/5 border border-white/10 hover:text-white hover:bg-white/10"
                    }
                  `}
                >
                  {tab.label}
                </button>
              ))}
              <button
                type="button"
                onClick={handleShare}
                className={`
                  flex-1 min-w-[calc(50%-4px)] max-w-[calc(50%-4px)] px-3 py-2.5 rounded-full text-xs font-medium transition-all duration-300 text-center cursor-pointer flex items-center justify-center gap-1.5
                  ${copied
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "text-gray-400 bg-white/5 border border-white/10 hover:text-white hover:bg-white/10"
                  }
                `}
                title="Share link to this tab"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>

            {/* Desktop: Centered pill row */}
            <div className="hidden sm:inline-flex items-center p-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              {availableTabs.map((tab) => (
                <button
                  type="button"
                  key={tab.value}
                  onClick={() => handleTabChange(tab.value)}
                  className={`
                    relative whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer
                    ${activeTab === tab.value ? "text-white" : "text-gray-400 hover:text-white"}
                  `}
                >
                  {activeTab === tab.value && (
                    <motion.div
                      layoutId={`activeTab-${arm || "all"}`}
                      className="absolute inset-0 bg-gradient-to-br from-brand-400 via-brand-500 to-brand-600 rounded-full shadow-lg shadow-brand-500/30"
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              ))}

              <div className="w-px h-5 bg-white/10 mx-1.5" />

              <div className="relative">
                <button
                  type="button"
                  onClick={handleShare}
                  className={`
                    relative flex items-center justify-center w-9 h-9 rounded-full transition-all duration-300 cursor-pointer group
                    ${copied
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      : "text-gray-400 hover:text-white hover:bg-white/10"
                    }
                  `}
                  title="Share direct link to this tab"
                  aria-label="Share direct link to this tab"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copied ? (
                      <motion.div
                        key="check"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Check className="w-4 h-4 text-emerald-400" />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="share"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Share2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>

                <AnimatePresence>
                  {copied && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: -42, scale: 1 }}
                      exit={{ opacity: 0, y: -32, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute left-1/2 -translate-x-1/2 pointer-events-none z-50 whitespace-nowrap px-2.5 py-1 rounded-md bg-neutral-900 border border-white/10 text-[11px] font-medium text-emerald-400 shadow-xl shadow-black/50"
                    >
                      Link copied!
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === "photography" && (
              <PhotographyGallery events={photographyEvents} onOpen={setLightboxIndex} />
            )}
            {activeTab === "graphic-design" && (
              <GraphicDesignGallery images={graphicImages} onOpen={setLightboxIndex} />
            )}
            {activeTab === "videography"   && <VideographyGallery urls={videographyUrls} />}
            {activeTab === "event-productions" && (
              <VideographyGallery urls={eventProductionUrls && eventProductionUrls.length > 0 ? eventProductionUrls : videographyUrls} />
            )}
            {activeTab === "video-editing" && <VideoEditingGallery urls={videoEditingUrls} arm={arm} />}
            {activeTab === "web-dev"       && <WebDevelopingGallery projects={webProjects} detailsMap={webDetailsMap} />}
          </motion.div>
        </AnimatePresence>

        <Lightbox
          open={lightboxIndex >= 0}
          index={lightboxIndex >= 0 ? lightboxIndex : 0}
          close={() => setLightboxIndex(-1)}
          slides={lightboxSlides}
          plugins={[Zoom]}
          controller={{ closeOnBackdropClick: true }}
          zoom={{ maxZoomPixelRatio: 3 }}
        />
      </section>
    </>
  );
};

export default GallerySection;