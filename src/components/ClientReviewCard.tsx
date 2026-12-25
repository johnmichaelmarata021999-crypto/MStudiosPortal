import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ClientReview } from '../types/portal';
import { formatMaskedReviewerName } from '../utils/urlSafety';
import { resolvePortfolioAssetUrl } from '../utils/portfolioMedia';

interface ClientReviewCardProps {
  review: ClientReview;
  compact?: boolean;
  radius?: number;
}

export function ClientReviewCard({
  review,
  compact = false,
  radius = 24,
}: ClientReviewCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const quoteRef = useRef<HTMLParagraphElement | null>(null);

  const quoteText = (review.quote || '').trim();
  const rating = Math.min(5, Math.max(1, Math.round(review.rating || 5)));
  const maskedAuthor = formatMaskedReviewerName(review.firstName, review.lastName);
  const metaText = [review.serviceType?.trim(), review.eventDate?.trim()]
    .filter(Boolean)
    .join(' · ');
  const initialLetter = ((review.firstName || 'C').trim()[0] || 'C').toUpperCase();
  const rawAvatarUrl = resolvePortfolioAssetUrl(review.avatarUrl);
  const showAvatarImg = Boolean(rawAvatarUrl && !imgFailed);

  useEffect(() => {
    setImgFailed(false);
  }, [rawAvatarUrl]);

  useEffect(() => {
    setExpanded(false);
  }, [review.id, quoteText]);

  useEffect(() => {
    const el = quoteRef.current;
    if (!el || expanded) return;

    const measure = () => {
      if (!quoteRef.current) return;
      const overflowing = quoteRef.current.scrollHeight - quoteRef.current.clientHeight > 2;
      setIsOverflowing(overflowing || quoteText.length > (compact ? 105 : 135));
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [quoteText, expanded, compact]);

  const cardRadius = compact ? Math.min(20, radius) : Math.max(20, Math.min(28, radius));

  return (
    <article
      className={`relative overflow-hidden border transition-colors duration-200 ${
        compact ? 'p-3.5 space-y-2.5' : 'p-5 sm:p-6 space-y-3.5'
      }`}
      style={{
        backgroundColor: 'var(--theme-surface-strong)',
        borderColor: 'color-mix(in srgb, var(--theme-gold) 34%, var(--theme-border))',
        boxShadow: 'var(--theme-shadow)',
        borderRadius: `${cardRadius}px`,
      }}
    >
      {/* Top Client Row */}
      <div className={`flex items-center ${compact ? 'gap-2.5' : 'gap-3.5'}`}>
        <div
          className={`rounded-full overflow-hidden flex items-center justify-center shrink-0 ${
            compact ? 'w-10 h-10 border-[1.5px]' : 'w-12 h-12 sm:w-[52px] sm:h-[52px] border-[1.5px]'
          }`}
          style={{
            borderColor: 'var(--theme-gold)',
            backgroundColor: 'var(--theme-accent-soft)',
          }}
        >
          {showAvatarImg ? (
            <img
              src={rawAvatarUrl}
              alt={maskedAuthor}
              loading="lazy"
              referrerPolicy="no-referrer"
              onContextMenu={(e) => e.preventDefault()}
              draggable={false}
              onError={() => {
                if (rawAvatarUrl.includes('/uploads/portfolio/')) {
                  // try asset fallback
                  const alt = rawAvatarUrl.replace('/uploads/portfolio/', '/assets/portfolio/');
                  if (alt !== rawAvatarUrl) {
                    // force recheck
                    return;
                  }
                }
                setImgFailed(true);
              }}
              className="w-full h-full object-cover select-none pointer-events-none"
              style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
            />
          ) : (
            <span
              className={`font-brand-serif font-semibold text-[var(--theme-text)] leading-none ${
                compact ? 'text-[18px]' : 'text-[22px] sm:text-[24px]'
              }`}
            >
              {initialLetter}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div
            className={`font-bold text-[var(--theme-text)] tracking-tight truncate leading-snug ${
              compact ? 'text-[13px]' : 'text-[16px] sm:text-[17px]'
            }`}
          >
            {maskedAuthor}
          </div>
          {metaText && (
            <div
              className={`text-[var(--theme-text-muted)] truncate leading-snug mt-0.5 ${
                compact ? 'text-[10.5px]' : 'text-[13px]'
              }`}
            >
              {metaText}
            </div>
          )}
        </div>
      </div>

      {/* Hairline Divider */}
      <div
        className="relative z-10 border-t"
        style={{
          borderColor: 'color-mix(in srgb, var(--theme-gold) 26%, var(--theme-border))',
        }}
        aria-hidden="true"
      />

      {/* Rating Stars & Quote */}
      <div className={`${compact ? 'space-y-2' : 'space-y-2.5'}`}>
        <div
          className={`flex items-center ${compact ? 'gap-0.5' : 'gap-1'}`}
          aria-label={`${rating} out of 5 stars`}
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const active = star <= rating;
            return (
              <svg
                key={star}
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={compact ? 'w-3.5 h-3.5' : 'w-[18px] h-[18px]'}
              >
                <path
                  d="M12 2.5l2.84 5.76 6.36.92-4.6 4.49 1.09 6.33L12 17l-5.69 2.99 1.09-6.33-4.6-4.49 6.36-.92L12 2.5z"
                  fill={active ? '#F5B000' : 'transparent'}
                  stroke={active ? '#F5B000' : 'var(--theme-border-strong)'}
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            );
          })}
        </div>

        <p
          ref={quoteRef}
          className={`text-[var(--theme-text)] leading-[1.6] whitespace-pre-line ${
            compact ? 'text-[12px]' : 'text-[15px]'
          } ${!expanded ? 'line-clamp-3' : ''}`}
        >
          “{quoteText}”
        </p>

        {isOverflowing && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className={`inline-flex items-center gap-1 font-semibold transition-opacity hover:opacity-80 ${
              compact ? 'text-[11px] min-h-[28px]' : 'text-[13.5px] min-h-[36px]'
            }`}
            style={{ color: 'var(--theme-gold)' }}
          >
            <span>{expanded ? 'Show less' : 'Read more'}</span>
            <ChevronDown
              className={`transition-transform duration-200 ${
                compact ? 'w-3 h-3' : 'w-4 h-4'
              } ${expanded ? 'rotate-180' : ''}`}
            />
          </button>
        )}
      </div>
    </article>
  );
}
