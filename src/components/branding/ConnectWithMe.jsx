import React, { useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  Copy,
  Globe,
  Mail,
  Monitor,
  Phone,
} from 'lucide-react';
import { cn } from '../../lib/utils';

/** Official GitHub Octocat mark (SVG) */
export function GitHubIcon({ className = 'h-[18px] w-[18px]' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

/** Official LinkedIn brand mark (SVG) */
export function LinkedInIcon({ className = 'h-[18px] w-[18px]' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

const PROFILE_INFO = {
  name: 'Bhavin Shankur',
  rollNumber: 'SCFU425014',
  role: 'Team Leader · Project Lead',
};

const SOCIAL_LINKS = [
  {
    id: 'github',
    label: 'GitHub',
    subtitle: '@exobhavinss-sketch',
    href: 'https://github.com/exobhavinss-sketch',
    icon: GitHubIcon,
    ariaLabel: 'Visit Bhavin Shankur on GitHub (opens in a new tab)',
    title: 'GitHub — github.com/exobhavinss-sketch',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    subtitle: 'bhavin-shankur',
    href: 'https://www.linkedin.com/in/bhavin-shankur-8421a0371/',
    icon: LinkedInIcon,
    ariaLabel: 'Connect with Bhavin Shankur on LinkedIn (opens in a new tab)',
    title: 'LinkedIn — linkedin.com/in/bhavin-shankur-8421a0371',
  },
  {
    id: 'personal-portfolio',
    label: 'Personal Portfolio',
    subtitle: 'personal-portfolio-wvio.vercel.app',
    href: 'https://personal-portfolio-wvio.vercel.app/',
    icon: Globe,
    ariaLabel: 'Open Bhavin Shankur Personal Portfolio (opens in a new tab)',
    title: 'Personal Portfolio — personal-portfolio-wvio.vercel.app',
  },
  {
    id: 'developer-portfolio',
    label: 'Developer Portfolio',
    subtitle: 'developerportfolio-theta.vercel.app',
    href: 'https://developerportfolio-theta.vercel.app/',
    icon: Monitor,
    ariaLabel: 'Open Bhavin Shankur Developer Portfolio (opens in a new tab)',
    title: 'Developer Portfolio — developerportfolio-theta.vercel.app',
  },
];

const CONTACT_ITEMS = [
  {
    id: 'email',
    label: 'Email',
    value: 'bhavinshankur.tech@yahoo.com',
    href: 'mailto:bhavinshankur.tech@yahoo.com',
    icon: Mail,
    ariaLabel: 'Send email to bhavinshankur.tech@yahoo.com',
    copyLabel: 'Copy email address',
  },
  {
    id: 'phone',
    label: 'Phone',
    value: '+91 9579111964',
    href: 'tel:+919579111964',
    icon: Phone,
    ariaLabel: 'Call +91 9579111964',
    copyLabel: 'Copy phone number',
  },
];

/**
 * Compact icon-only link strip for the footer.
 */
export function ConnectIconStrip({ className = '' }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)} aria-label="Bhavin Shankur social and contact links">
      {SOCIAL_LINKS.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.ariaLabel}
            title={item.title}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] bg-white/80 text-[#1d1d1f] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0071e3]/40 hover:text-[#0071e3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] dark:border-white/[0.1] dark:bg-[#22252b] dark:text-[#f5f5f7] dark:hover:border-[#2997ff]/50 dark:hover:text-[#2997ff]"
          >
            <Icon className="h-[15px] w-[15px]" />
          </a>
        );
      })}
      {CONTACT_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.id}
            href={item.href}
            aria-label={item.ariaLabel}
            title={`${item.label}: ${item.value}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] bg-white/80 text-[#1d1d1f] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0071e3]/40 hover:text-[#0071e3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] dark:border-white/[0.1] dark:bg-[#22252b] dark:text-[#f5f5f7] dark:hover:border-[#2997ff]/50 dark:hover:text-[#2997ff]"
          >
            <Icon className="h-[15px] w-[15px]" />
          </a>
        );
      })}
    </div>
  );
}

/**
 * Connect With Me — Minimalist personal identity, social links, and direct contact section.
 */
export default function ConnectWithMe({ className = '' }) {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = async (id, value) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        setCopiedId(id);
        window.setTimeout(() => {
          setCopiedId((prev) => (prev === id ? null : prev));
        }, 1800);
      }
    } catch {
      // Clipboard API unavailable; mailto/tel links remain directly usable
    }
  };

  return (
    <section
      aria-labelledby="connect-with-me-heading"
      className={cn(
        'rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)] transition-colors dark:border-white/[0.08] dark:bg-[#191b20] dark:shadow-[0_2px_16px_rgba(0,0,0,0.3)] sm:p-8 md:p-10',
        className
      )}
    >
      {/* Header & Identity */}
      <div className="flex flex-col justify-between gap-4 border-b border-black/[0.06] pb-6 dark:border-white/[0.08] sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0071e3] dark:text-[#2997ff]">
            Direct Channels
          </span>
          <h2
            id="connect-with-me-heading"
            className="text-[24px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7] sm:text-[28px]"
          >
            Connect With Me
          </h2>
          <p className="text-[14px] leading-relaxed text-[#6e6e73] dark:text-[#a5a9b4]">
            Let&apos;s connect, collaborate, and build something meaningful.
          </p>
        </div>

        {/* Profile & Student Roll Number */}
        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <span className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
            {PROFILE_INFO.name}
          </span>
          <span
            title="Student Roll Number / PRN"
            className="inline-flex items-center gap-1.5 rounded-[980px] border border-black/[0.06] bg-[#f5f5f7] px-3 py-1 font-mono text-[11.5px] font-medium text-[#1d1d1f] dark:border-white/[0.08] dark:bg-[#22252b] dark:text-[#f5f5f7]"
          >
            <BadgeCheck
              size={14}
              aria-hidden="true"
              className="shrink-0 text-[#0071e3] dark:text-[#2997ff]"
            />
            <span>{PROFILE_INFO.rollNumber}</span>
          </span>
        </div>
      </div>

      {/* Social & Professional Links */}
      <div className="mt-6 space-y-3">
        <span className="block font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#86868b] dark:text-[#7a7f8d]">
          Profiles &amp; Portfolios
        </span>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SOCIAL_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.ariaLabel}
                title={item.title}
                className="group flex min-w-0 items-center justify-between gap-3 rounded-[16px] border border-black/[0.06] bg-[#fafafc] px-4 py-3.5 transition-all duration-200 hover:border-black/[0.16] hover:bg-[#f5f5f7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] dark:border-white/[0.08] dark:bg-[#22252b]/70 dark:hover:border-white/[0.18] dark:hover:bg-[#22252b] dark:focus-visible:ring-[#2997ff]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-black/[0.06] bg-white text-[#1d1d1f] transition-transform duration-200 motion-safe:group-hover:scale-105 dark:border-white/[0.08] dark:bg-[#191b20] dark:text-[#f5f5f7]">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[13.5px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {item.label}
                    </span>
                    <span className="block truncate font-mono text-[11.5px] text-[#6e6e73] dark:text-[#a5a9b4]">
                      {item.subtitle}
                    </span>
                  </div>
                </div>
                <ArrowUpRight
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 text-[#86868b] transition-transform duration-200 group-hover:text-[#1d1d1f] motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 dark:text-[#7a7f8d] dark:group-hover:text-[#f5f5f7]"
                />
              </a>
            );
          })}
        </div>
      </div>

      {/* Contact Information */}
      <div className="mt-6 space-y-3">
        <span className="block font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#86868b] dark:text-[#7a7f8d]">
          Direct Contact
        </span>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {CONTACT_ITEMS.map((item) => {
            const Icon = item.icon;
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className="flex min-w-0 items-center justify-between gap-2 rounded-[16px] border border-black/[0.06] bg-[#fafafc] p-1.5 transition-colors hover:border-black/[0.14] dark:border-white/[0.08] dark:bg-[#22252b]/70 dark:hover:border-white/[0.16]"
              >
                <a
                  href={item.href}
                  aria-label={item.ariaLabel}
                  title={`${item.label}: ${item.value}`}
                  className="group flex min-w-0 flex-1 items-center gap-3 rounded-[12px] px-2.5 py-2 transition-colors hover:bg-[#f5f5f7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] dark:hover:bg-[#22252b] dark:focus-visible:ring-[#2997ff]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-black/[0.06] bg-white text-[#0071e3] transition-transform duration-200 motion-safe:group-hover:scale-105 dark:border-white/[0.08] dark:bg-[#191b20] dark:text-[#2997ff]">
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#86868b] dark:text-[#a5a9b4]">
                      {item.label}
                    </span>
                    <span className="block truncate text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {item.value}
                    </span>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.value)}
                  aria-label={item.copyLabel}
                  title={isCopied ? 'Copied!' : item.copyLabel}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[10px] border border-black/[0.06] bg-white px-2.5 font-mono text-[11px] font-medium text-[#6e6e73] transition-colors hover:border-black/[0.14] hover:text-[#1d1d1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] dark:border-white/[0.08] dark:bg-[#191b20] dark:text-[#a5a9b4] dark:hover:border-white/[0.18] dark:hover:text-[#f5f5f7]"
                >
                  {isCopied ? (
                    <>
                      <Check size={13} aria-hidden="true" className="text-[#059669] dark:text-[#10b981]" />
                      <span className="text-[#059669] dark:text-[#10b981]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} aria-hidden="true" />
                      <span className="sr-only sm:not-sr-only">Copy</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
