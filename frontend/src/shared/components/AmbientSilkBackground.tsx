import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../hooks/useTheme';

const CITY_VIDEO = '/media/enter-city.mp4';

// Fallback crisp architectural city skyline image if video fails to buffer
const CITY_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2000&q=80';

export function AmbientSilkBackground() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const videoRef = useRef<HTMLVideoElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const [videoReady, setVideoReady] = useState(false);

  // Seek city video to the final opened frame (~92%) to inherit EnterHero's ending
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const seekToEnd = () => {
      if (video.duration && Number.isFinite(video.duration)) {
        video.currentTime = video.duration * 0.92;
      }
    };

    const handleSeeked = () => {
      setVideoReady(true);
    };

    if (video.readyState >= 2) {
      seekToEnd();
      setVideoReady(true);
    }

    video.addEventListener('loadedmetadata', seekToEnd);
    video.addEventListener('loadeddata', seekToEnd);
    video.addEventListener('canplay', seekToEnd);
    video.addEventListener('seeked', handleSeeked);

    return () => {
      video.removeEventListener('loadedmetadata', seekToEnd);
      video.removeEventListener('loadeddata', seekToEnd);
      video.removeEventListener('canplay', seekToEnd);
      video.removeEventListener('seeked', handleSeeked);
    };
  }, []);

  // Subtle pointer-reactive parallax drift (lightweight, respects reduced motion)
  useEffect(() => {
    const el = parallaxRef.current;
    if (!el) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let raf = 0;

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      targetX = nx * -18;
      targetY = ny * -14;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      el.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div ref={parallaxRef} className="absolute -inset-6 will-change-transform">
        {/* Fallback architectural city image */}
        <img
          src={CITY_FALLBACK_IMAGE}
          alt=""
          className="city-bg-drift absolute inset-0 h-full w-full object-cover transition-[filter] duration-500"
          style={{
            filter: isDark
              ? 'brightness(0.42) contrast(1.12) saturate(0.85)'
              : 'brightness(1.06) contrast(0.92) saturate(0.75)',
          }}
        />

        {/* Inherited final frame from EnterHero city video */}
        <video
          ref={videoRef}
          src={CITY_VIDEO}
          muted
          playsInline
          preload="auto"
          className="city-bg-drift absolute inset-0 h-full w-full object-cover transition-[opacity,filter] duration-700"
          style={{
            opacity: videoReady ? 1 : 0,
            filter: isDark
              ? 'brightness(0.48) contrast(1.1) saturate(0.9)'
              : 'brightness(1.18) contrast(0.86) saturate(0.72)',
          }}
        />
      </div>

      {/* Theme-aware atmospheric veil (Light: #F8FAFC + Navy/Teal, Dark: #0B0F19 + Blue/Mint) */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: isDark
            ? 'linear-gradient(145deg, rgba(11, 15, 25, 0.62) 0%, rgba(30, 58, 138, 0.24) 55%, rgba(11, 15, 25, 0.72) 100%)'
            : 'linear-gradient(145deg, rgba(248, 250, 252, 0.62) 0%, rgba(13, 148, 136, 0.14) 55%, rgba(248, 250, 252, 0.68) 100%)',
        }}
      />
    </div>
  );
}
