import clsx from "clsx";
import { useContext, useEffect, useRef, useState } from "react";
import { ConfigContext } from "../../../../utils/configContext";
import { useUi } from "../../../../i18n/useUi";
import { withBase } from "../../../../utils/basePath";
import SectionHeading from "../../../../components/sectionHeading";

/**
 * Short clips of the real app (built from its screenshots, public/videos/).
 * Muted and inline; they play while the section is on screen, advance to the
 * next clip when one ends, and start paused for people who ask for reduced
 * motion. A pause button keeps the motion under the visitor's control.
 */
function VideoDemo() {
  const {
    home: { demo },
  } = useContext(ConfigContext)!;
  const ui = useUi();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
    }
    const el = sectionRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing && inView) {
      video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  }, [playing, inView, current]);

  if (!demo || demo.videos.length === 0) return null;
  const video = demo.videos[current]!;

  return (
    <section
      ref={sectionRef}
      id={demo.id}
      className="mx-auto max-w-screen-lg overflow-hidden px-4 py-20 md:py-28"
    >
      <div className="grid items-center gap-12 md:grid-cols-[1fr_minmax(0,340px)] md:gap-16">
        <div>
          <SectionHeading
            label={ui.home.demoLabel}
            title={demo.title}
            subtitle={demo.subtitle}
          />
          <ol className="mt-10 list-none space-y-2 pl-0" role="list">
            {demo.videos.map((v, index) => (
              <li key={v.src}>
                <button
                  type="button"
                  onClick={() => {
                    setCurrent(index);
                    setPlaying(true);
                  }}
                  aria-current={index === current ? "true" : undefined}
                  className={clsx(
                    "flex w-full items-center gap-4 rounded-box px-4 py-3 text-left transition-colors",
                    index === current
                      ? "bg-base-200 text-base-content"
                      : "text-base-content/70 hover:bg-base-200/60 hover:text-base-content",
                  )}
                >
                  <span className="font-mono text-xs tracking-widest text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-lg font-semibold">{v.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative mx-auto w-full max-w-[340px]">
          <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-base-200 shadow-2xl ring-1 ring-base-content/10">
            <video
              key={video.src}
              ref={videoRef}
              src={withBase(video.src)}
              poster={withBase(video.poster)}
              className="absolute inset-0 h-full w-full object-cover"
              muted
              playsInline
              preload={inView ? "auto" : "none"}
              aria-label={video.label}
              onEnded={() => setCurrent((i) => (i + 1) % demo.videos.length)}
              width={1080}
              height={1920}
            />
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? ui.home.demoPause : ui.home.demoPlay}
            className="btn btn-circle btn-sm absolute bottom-3 right-3 border-0 bg-neutral/70 text-neutral-content hover:bg-neutral"
          >
            {playing ? (
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
                <rect x="3" y="2" width="3.5" height="12" rx="1" />
                <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
                <path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5Z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

export default VideoDemo;
