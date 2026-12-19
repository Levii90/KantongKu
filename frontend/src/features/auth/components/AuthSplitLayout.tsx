import { motion } from 'framer-motion';
import { Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { ThemeToggle } from '../../../shared/components/ThemeToggle';
import { Typewriter } from '../../../shared/components/Typewriter';

interface AuthSplitLayoutProps {
  title: string;
  subtitle: string;
  quoteText: string;
  quoteAuthor: string;
  children: ReactNode;
}

export function AuthSplitLayout({
  title,
  subtitle,
  quoteText,
  quoteAuthor,
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0B0F19]">
      {/* Single Unified Full-Screen Custom Video Background */}
      <video
        src="/media/auth-showcase.mp4"
        poster="/media/auth-showcase-poster.jpeg"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover"
      />

      {/* Balanced Radial + Bottom Scrim for Contrast & Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-r from-[#0B0F19]/75 via-[#0B0F19]/30 to-[#0B0F19]/45"
      />

      {/* Top Floating Header: Brand Left, ThemeToggle Right */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6 sm:px-10">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-[#0B0F19]/45 px-3.5 py-2 backdrop-blur-xl">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-[#1E3A8A] to-[#0D9488] text-white dark:from-[#3B82F6] dark:to-[#2DD4BF]">
            <Wallet className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-extrabold tracking-[0.16em] text-white">
            KANTONG<span className="text-[#2DD4BF]">KU</span>
          </span>
        </div>

        <ThemeToggle />
      </header>

      {/* Main Centered Composition */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-6 py-10 sm:px-10 lg:justify-between lg:gap-16">
        {/* Left: Editorial Philosophy Headline (Desktop) */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="hidden max-w-lg space-y-5 lg:block"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#2DD4BF] backdrop-blur-md">
            Personal Finance Tracker
          </span>

          <blockquote className="space-y-4">
            <p className="text-3xl font-extrabold leading-snug tracking-tight text-white drop-shadow-md">
              “<Typewriter text={quoteText} speed={36} />”
            </p>
            <cite className="block text-sm font-medium not-italic text-slate-300">
              — {quoteAuthor}
            </cite>
          </blockquote>
        </motion.div>

        {/* Right / Center: Airy Translucent Glassmorphism Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[380px] shrink-0 rounded-[26px] border border-white/35 bg-white/28 p-6 text-slate-900 shadow-[0_20px_50px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-xl transition-colors duration-200 dark:border-white/[0.14] dark:bg-[#0B0F19]/35 dark:text-slate-100 dark:shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] sm:p-7"
        >
          <div className="mb-5">
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 drop-shadow-xs dark:text-white sm:text-2xl">
              {title}
            </h1>
            <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-200/85 sm:text-sm">
              {subtitle}
            </p>
          </div>

          {children}
        </motion.div>
      </div>

      {/* Subtle Bottom Spacer for Visual Balance */}
      <footer className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-5 text-center text-[11px] font-medium text-slate-300/75 sm:px-10 lg:text-left">
        © {new Date().getFullYear()} KantongKu — Kelola keuangan dengan tenang.
      </footer>
    </div>
  );
}
