import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export interface EnterHeroProps {
  videoSrc?: string;
  title?: string;
  scrollHint?: string;
  tagline?: string;
  scrubDistance?: number;
  ctaHref?: string;
  ctaLabel?: string;
}

const DEFAULT_VIDEO = '/media/enter-city.mp4';
const COL_BG = '#05070d';
const COL_TEXT = '#f2f4f8';

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export function EnterHero({
  videoSrc = DEFAULT_VIDEO,
  title = 'KANTONGKU',
  scrollHint = 'SCROLL UNTUK MELANJUTKAN',
  tagline = 'Setiap pintu ketenangan finansial kini terbuka.',
  scrubDistance = 1200,
  ctaHref = '/dashboard',
  ctaLabel = 'Masuk ke Dashboard',
}: EnterHeroProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let duration = 0;
    let rafId = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let hasStartedScrolling = false;
    let isSeeking = false;
    let pendingTime: number | null = null;
    let touchStartY = 0;

    if (reduceMotion) {
      setCompleted(true);
    }

    const markReady = () => {
      if (video.duration && Number.isFinite(video.duration)) {
        duration = video.duration;
      }
      setReady(true);
      if (reduceMotion && duration > 0) {
        video.currentTime = duration * 0.92;
      }
    };

    if (video.readyState >= 2) {
      markReady();
    }

    video.addEventListener('loadedmetadata', markReady);
    video.addEventListener('loadeddata', markReady);
    video.addEventListener('canplay', markReady);

    const p = video.play();
    if (p && typeof p.then === 'function') {
      p.then(() => video.pause()).catch(() => {});
    } else {
      video.pause();
    }

    const onSeeked = () => {
      isSeeking = false;
      if (pendingTime !== null) {
        const t = pendingTime;
        pendingTime = null;
        isSeeking = true;
        video.currentTime = t;
      }
    };
    video.addEventListener('seeked', onSeeked);

    function seekTo(t: number) {
      if (isSeeking) {
        pendingTime = t;
        return;
      }
      isSeeking = true;
      video!.currentTime = t;
    }

    const b = document.body.style;
    const prevPosition = b.position;
    const prevOverflow = b.overflow;
    b.position = 'fixed';
    b.inset = '0';
    b.overflow = 'hidden';

    function addDelta(deltaY: number) {
      const next = clamp(targetProgress + deltaY / scrubDistance, 0, 1);
      targetProgress = next;
      if (targetProgress > 0.001) hasStartedScrolling = true;
      if (targetProgress >= 0.78) setCompleted(true);
    }

    const onWheel = (e: WheelEvent) => {
      addDelta(e.deltaY);
      e.preventDefault();
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? touchStartY;
      const deltaY = touchStartY - y;
      touchStartY = y;
      addDelta(deltaY);
      e.preventDefault();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });

    function frame() {
      currentProgress += (targetProgress - currentProgress) * 0.18;

      if (duration > 0) {
        seekTo(currentProgress * duration);
      }

      if (videoRef.current) {
        const scale = 1 + currentProgress * 0.06;
        videoRef.current.style.transform = `scale(${scale})`;
      }
      if (titleRef.current) {
        const t = 1 - clamp(currentProgress / 0.38, 0, 1);
        titleRef.current.style.opacity = String(t);
        titleRef.current.style.transform = `translateY(${(1 - t) * -24}px) scale(${0.96 + t * 0.04})`;
        titleRef.current.style.filter = `blur(${(1 - t) * 10}px)`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = hasStartedScrolling ? '0' : '1';
      }
      if (taglineRef.current) {
        const t = clamp((currentProgress - 0.55) / 0.28, 0, 1);
        taglineRef.current.style.opacity = String(t);
        taglineRef.current.style.transform = `translateY(${(1 - t) * 20}px) scale(${0.97 + t * 0.03})`;
        taglineRef.current.style.filter = `blur(${(1 - t) * 8}px)`;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${currentProgress})`;
      }

      rafId = requestAnimationFrame(frame);
    }

    if (!reduceMotion) {
      rafId = requestAnimationFrame(frame);
    }

    return () => {
      video.removeEventListener('loadedmetadata', markReady);
      video.removeEventListener('loadeddata', markReady);
      video.removeEventListener('canplay', markReady);
      video.removeEventListener('seeked', onSeeked);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      cancelAnimationFrame(rafId);
      b.position = prevPosition;
      b.inset = '';
      b.overflow = prevOverflow;
    };
  }, [scrubDistance]);

  return (
    <div
      ref={sectionRef}
      style={{
        position: 'relative',
        height: '100dvh',
        width: '100%',
        overflow: 'hidden',
        background: COL_BG,
        touchAction: 'none',
      }}
    >
      {/* Subtle dark atmospheric gradient behind video */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(59, 130, 246, 0.22), rgba(5, 7, 13, 0.95) 70%)',
        }}
      />

      <video
        ref={videoRef}
        src={videoSrc}
        muted
        playsInline
        preload="auto"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: ready ? 1 : 0,
          transformOrigin: 'center center',
          willChange: 'transform',
          transition: 'opacity 0.6s ease',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(5,7,13,0.42), rgba(5,7,13,0.12) 35%, rgba(5,7,13,0.25) 70%, rgba(5,7,13,0.7))',
          pointerEvents: 'none',
        }}
      />

      {/* Top-right Skip / Enter Button */}
      <div className="absolute top-6 right-6 z-20">
        <Link
          to={ctaHref}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-md transition-colors hover:bg-white/20"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Opening Title */}
      <div
        ref={titleRef}
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center"
      >
        <span
          style={{
            fontWeight: 800,
            fontSize: 'clamp(34px, 7vw, 88px)',
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            color: COL_TEXT,
            textShadow: '0 4px 30px rgba(0,0,0,0.55)',
          }}
        >
          {title}
        </span>
        <span className="text-sm font-medium text-slate-300 sm:text-base">
          Scroll ke bawah untuk membuka ruang kerja Anda
        </span>
      </div>

      {/* Tagline & CTA Payoff */}
      <div
        ref={taglineRef}
        className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center"
        style={{ opacity: completed ? 1 : 0 }}
      >
        <span
          className="max-w-2xl"
          style={{
            fontWeight: 700,
            fontSize: 'clamp(22px, 3.4vw, 42px)',
            lineHeight: 1.2,
            letterSpacing: '-0.01em',
            color: COL_TEXT,
            textShadow: '0 4px 24px rgba(0,0,0,0.55)',
          }}
        >
          {tagline}
        </span>

        <Link
          to={ctaHref}
          className="inline-flex items-center gap-2 rounded-full bg-[#3B82F6] px-6 py-3 text-sm font-bold text-white shadow-xl shadow-[#3B82F6]/30 transition-all hover:bg-[#2563EB] active:scale-[0.98]"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Scroll Hint */}
      <div
        ref={hintRef}
        className="pointer-events-none absolute bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs font-semibold tracking-[0.25em] text-slate-200/80 transition-opacity duration-300"
      >
        <span>{scrollHint}</span>
        <svg width="14" height="18" viewBox="0 0 14 18" className="animate-bounce">
          <path
            d="M7 1 L7 17 M2 12 L7 17 L12 12"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Thin Progress Line */}
      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-white/15">
        <div
          ref={progressBarRef}
          className="h-full w-full bg-gradient-to-r from-[#3B82F6] to-[#2DD4BF]"
          style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
        />
      </div>
    </div>
  );
}
