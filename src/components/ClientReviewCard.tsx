import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ClientReview } from '../types/portal';
import { formatMaskedReviewerName } from '../utils/urlSafety';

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
  const starGradId = useId();

  const quoteText = (review.quote || '').trim();
  const rating = Math.min(5, Math.max(1, Math.round(review.rating || 5)));
  const maskedAuthor = formatMaskedReviewerName(review.firstName, review.lastName);
  const metaText = [review.serviceType?.trim(), review.eventDate?.trim()]
    .filter(Boolean)
    .join(' · ');
  const initialLetter = ((review.firstName || 'C').trim()[0] || 'C').toUpperCase();
  const showAvatarImg = Boolean(review.avatarUrl && !imgFailed);

  useEffect(() => {
    setImgFailed(false);
  }, [review.avatarUrl]);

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
              src={review.avatarUrl}
              alt={maskedAuthor}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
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
        <svg className="w-0 h-0 overflow-hidden absolute pointer-events-none" aria-hidden="true">
          <defs>
            <linearGradient id={starGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF09E" />
              <stop offset="45%" stopColor="#F6BE18" />
              <stop offset="100%" stopColor="#C98A00" />
            </linearGradient>
          </defs>
        </svg>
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
                className={`${compact ? 'w-3.5 h-3.5' : 'w-[18px] h-[18px]'} ${
                  active ? 'ms-gold-star' : ''
                }`}
                style={active ? { animationDelay: `${(star - 1) * 110}ms` } : undefined}
              >
                <path
                  d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"
                  fill={active ? `url(#${starGradId})` : 'transparent'}
                  stroke={active ? '#D49500' : 'var(--theme-border-strong)'}
                  strokeWidth="1.4"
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
