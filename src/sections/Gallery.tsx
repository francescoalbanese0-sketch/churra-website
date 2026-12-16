import { useEffect, useRef } from "react";
import { gsap } from "../animations/gsap";
import { useReducedMotion } from "../lib/useReducedMotion";
import { useIsMobile } from "../lib/useMediaQuery";
import styles from "./Gallery.module.css";

// Echte Aufnahmen aus dem Churra: kurze Loops ohne Ton (9:16).
const ITEMS = [
  { video: "/video/churra-location.mp4", poster: "/video/churra-location-poster.jpg", title: "Die Location", note: "Brasilianisches Flair mitten in Chur." },
  { video: "/video/churra-buffet.mp4", poster: "/video/churra-buffet-poster.jpg", title: "Das Buffet", note: "Frisch, bunt und reichhaltig." },
  { video: "/video/churra-fleisch.mp4", poster: "/video/churra-fleisch-poster.jpg", title: "Das Fleisch", note: "Direkt vom Spiess an Ihren Tisch." },
];

/**
 * "Mehr als Fleisch" — a film strip of the table: on desktop the page pins
 * and the strip travels sideways as you scroll; on phones it is a native
 * swipe carousel.
 */
export function Gallery() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const pinned = !reducedMotion && !isMobile;

  useEffect(() => {
    if (!pinned || !rootRef.current || !trackRef.current) return;
    const track = trackRef.current;
    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: 0.5,
          pin: true,
          invalidateOnRefresh: true,
        },
      });
      // each photo drifts slightly inside its frame for depth
      track.querySelectorAll<HTMLElement>("[data-parallax]").forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -6 },
          {
            xPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: rootRef.current, start: "top top", end: () => `+=${distance()}`, scrub: 0.5 },
          },
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, [pinned]);

  // videos play only while the strip is on screen – saves data and battery on phones
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;
    const vids = Array.from(root.querySelectorAll("video"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      }),
      { threshold: 0.2 },
    );
    vids.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, [reducedMotion]);

  return (
    <section ref={rootRef} id="mehr" className={`${styles.section} ${pinned ? styles.pinned : styles.swipe}`}>
      <div ref={trackRef} className={styles.track}>
        <div className={styles.intro}>
          <p className="label">Am Tisch</p>
          <h2 className={styles.title}>Mehr als Fleisch.</h2>
          <p className={styles.lead}>
            Ein Abend im Churra: brasilianisches Ambiente, ein reichhaltiges Buffet mit Beilagen, Salaten und warmen
            Spezialitäten – und Fleisch direkt vom Spiess.
          </p>
          {pinned && <p className={styles.hint}>Weiter scrollen →</p>}
        </div>
        {ITEMS.map((it, i) => (
          <figure key={it.video} className={styles.card} style={{ marginTop: pinned ? `${(i % 3) * 4}vh` : undefined }}>
            <div className={styles.frame}>
              {reducedMotion ? (
                <img src={it.poster} alt={it.title} loading="lazy" />
              ) : (
                <video src={it.video} poster={it.poster} muted loop playsInline preload="none" aria-label={it.title} data-parallax />
              )}
            </div>
            <figcaption>
              <span className={styles.cardTitle}>{it.title}</span>
              <span className={styles.cardNote}>{it.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
