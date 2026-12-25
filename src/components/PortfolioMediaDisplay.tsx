import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Film, Images, Play, X } from 'lucide-react';
import { PortfolioItem } from '../types/portal';
import {
  getAlbumPhotos,
  getPortfolioMediaType,
  getPortfolioThumbnailUrl,
  isGenericPortfolioTitle,
  parseFilmSource,
  resolvePortfolioAssetUrl,
} from '../utils/portfolioMedia';

interface PortfolioMediaTileProps {
  item: PortfolioItem;
  imgClassName?: string;
  compactPlay?: boolean;
  centerPlay?: boolean;
  onImageError?: () => void;
}

export function PortfolioMediaTile({
  item,
  imgClassName = 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]',
  compactPlay = false,
  centerPlay = false,
  onImageError,
}: PortfolioMediaTileProps) {
  const isFilm = getPortfolioMediaType(item) === 'film';
  const initialThumb = getPortfolioThumbnailUrl(item);
  const parsedFilm = isFilm ? parseFilmSource(item.videoUrl) : null;
  const albumCount = isFilm ? 0 : getAlbumPhotos(item).length;

  const [activeThumb, setActiveThumb] = useState<string>(initialThumb);
  const [hasFailed, setHasFailed] = useState<boolean>(false);

  useEffect(() => {
    setActiveThumb(initialThumb);
    setHasFailed(false);
  }, [initialThumb, item.id]);

  const handleImageError = () => {
    // If the active thumb was an /uploads/ URL, try resolving to /assets/
    if (activeThumb && activeThumb.includes('/uploads/portfolio/')) {
      const fallback = activeThumb.replace('/uploads/portfolio/', '/assets/portfolio/');
      if (fallback !== activeThumb) {
        setActiveThumb(fallback);
        return;
      }
    }
    // If film and YouTube preview available and different, try that
    if (isFilm && parsedFilm?.previewThumb && activeThumb !== parsedFilm.previewThumb) {
      setActiveThumb(parsedFilm.previewThumb);
      return;
    }
    setHasFailed(true);
    onImageError?.();
  };

  return (
    <>
      {activeThumb && !hasFailed ? (
        <img
          src={activeThumb}
          alt={item.title || (isFilm ? 'M Studios film' : 'M Studios photograph')}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={handleImageError}
          className={imgClassName}
        />
      ) : isFilm && parsedFilm?.kind === 'video' ? (
        <video
          src={`${parsedFilm.src}#t=0.5`}
          muted
          playsInline
          preload="metadata"
          className={imgClassName}
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#1c1c1f] via-[#141416] to-[#0e0e10] flex flex-col items-center justify-center text-white/80 gap-1.5 p-3 text-center border border-white/10 select-none">
          {isFilm ? (
            <Film className={`${compactPlay ? 'w-5 h-5' : 'w-7 h-7'} text-[#D4AF37]`} />
          ) : (
            <Images className={`${compactPlay ? 'w-5 h-5' : 'w-7 h-7'} text-[#D4AF37]`} />
          )}
          <span className="text-[11px] font-medium tracking-wide text-white/80 line-clamp-1 max-w-[90%]">
            {item.title || (isFilm ? 'M Studios Film' : 'M Studios Album')}
          </span>
          {albumCount > 1 && !compactPlay && (
            <span className="text-[10px] text-white/50">{albumCount} photos</span>
          )}
        </div>
      )}

      {!isFilm && albumCount > 1 && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-2 right-2 rounded-full bg-black/65 backdrop-blur-sm border border-white/25 text-white inline-flex items-center gap-1 font-semibold shadow-sm ${
            compactPlay ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
          }`}
        >
          <Images className={compactPlay ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
          <span>{albumCount}</span>
        </span>
      )}

      {isFilm && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-full bg-black/65 backdrop-blur-sm border border-white/30 text-white flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110 ${
            centerPlay
              ? compactPlay
                ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10'
                : 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12'
              : compactPlay
                ? 'top-2 right-2 w-6 h-6'
                : 'top-2.5 right-2.5 w-8 h-8'
          }`}
        >
          <Play
            className={`${
              centerPlay ? (compactPlay ? 'w-4 h-4' : 'w-5 h-5') : compactPlay ? 'w-3 h-3' : 'w-3.5 h-3.5'
            } fill-current translate-x-[0.5px]`}
          />
        </span>
      )}
    </>
  );
}

interface PortfolioLightboxMediaProps {
  item: PortfolioItem;
  activePhotoUrl?: string;
}

export function PortfolioLightboxMedia({ item, activePhotoUrl }: PortfolioLightboxMediaProps) {
  const isFilm = getPortfolioMediaType(item) === 'film';
  const thumbUrl = getPortfolioThumbnailUrl(item);
  const parsedFilm = isFilm ? parseFilmSource(item.videoUrl) : null;
  const rawPhoto = activePhotoUrl || getAlbumPhotos(item)[0] || item.imageUrl;
  const initialPhoto = resolvePortfolioAssetUrl(rawPhoto);

  const [activePhoto, setActivePhoto] = useState<string>(initialPhoto);
  const [photoFailed, setPhotoFailed] = useState<boolean>(false);

  useEffect(() => {
    setActivePhoto(initialPhoto);
    setPhotoFailed(false);
  }, [initialPhoto, item.id]);

  const handlePhotoError = () => {
    if (activePhoto && activePhoto.includes('/uploads/portfolio/')) {
      const fallback = activePhoto.replace('/uploads/portfolio/', '/assets/portfolio/');
      if (fallback !== activePhoto) {
        setActivePhoto(fallback);
        return;
      }
    }
    setPhotoFailed(true);
  };

  if (!isFilm) {
    if (photoFailed || !activePhoto) {
      return (
        <div className="w-full max-w-lg aspect-[4/3] rounded-2xl bg-[#161618] border border-white/15 p-8 flex flex-col items-center justify-center text-white text-center space-y-3 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-[#D4AF37]">
            <Images className="w-7 h-7" />
          </div>
          <h4 className="font-medium text-base text-white/90">{item.title || 'M Studios Photograph'}</h4>
          <p className="text-xs text-white/50 max-w-xs">
            Photograph is safely cataloged in cloud storage.
          </p>
        </div>
      );
    }

    return (
      <img
        src={activePhoto}
        alt={item.title || 'M Studios photograph'}
        referrerPolicy="no-referrer"
        onError={handlePhotoError}
        onContextMenu={(e) => e.preventDefault()}
        draggable={false}
        className="max-h-[70vh] max-w-full object-contain rounded-2xl shadow-2xl select-none"
        style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
      />
    );
  }

  if (parsedFilm?.kind === 'video') {
    return (
      <video
        key={parsedFilm.src}
        src={parsedFilm.src}
        poster={thumbUrl || undefined}
        controls
        autoPlay
        playsInline
        controlsList="nodownload"
        className="max-h-[76vh] max-w-full w-auto rounded-2xl shadow-2xl bg-black"
      />
    );
  }

  if (parsedFilm?.kind === 'iframe') {
    const isVertical = parsedFilm.aspect === 'vertical';
    return (
      <div className="w-full flex flex-col items-center gap-2.5">
        <div
          className={`rounded-2xl overflow-hidden shadow-2xl bg-black border border-white/15 ${
            isVertical ? 'w-full max-w-[360px] aspect-[9/16] max-h-[74vh]' : 'w-full max-w-4xl aspect-video'
          }`}
        >
          <iframe
            key={parsedFilm.src}
            src={parsedFilm.src}
            title={item.title || 'M Studios film'}
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
        {parsedFilm.originalUrl && (
          <a
            href={parsedFilm.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[12px] text-white/65 hover:text-white transition-colors"
          >
            <span>Open on {parsedFilm.platform}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    );
  }

  if (parsedFilm?.kind === 'external') {
    return (
      <div className="w-full max-w-lg rounded-2xl bg-[#161618] border border-white/15 p-8 text-center text-white space-y-4 shadow-2xl">
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt={item.title || 'M Studios film'}
            referrerPolicy="no-referrer"
            className="w-full max-h-64 object-cover rounded-xl mx-auto"
          />
        ) : (
          <div className="w-16 h-16 rounded-2xl mx-auto bg-white/10 flex items-center justify-center">
            <Film className="w-7 h-7" />
          </div>
        )}
        <a
          href={parsedFilm.src}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#161618] font-semibold text-[15px] hover:bg-white/90 transition-colors"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Watch Video</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return thumbUrl ? (
    <img
      src={thumbUrl}
      alt={item.title || 'M Studios film'}
      referrerPolicy="no-referrer"
      className="max-h-[76vh] max-w-full object-contain rounded-2xl shadow-2xl"
    />
  ) : (
    <div className="w-full max-w-md aspect-video rounded-2xl bg-[#161618] border border-white/15 flex flex-col items-center justify-center text-white/75 gap-2">
      <Film className="w-8 h-8" />
      <span className="text-sm">Video link unavailable</span>
    </div>
  );
}

interface PortfolioItemLightboxProps {
  item: PortfolioItem;
  onClose: () => void;
  onPrevItem?: () => void;
  onNextItem?: () => void;
  zIndexClass?: string;
}

export function PortfolioItemLightbox({
  item,
  onClose,
  onPrevItem,
  onNextItem,
  zIndexClass = 'z-50',
}: PortfolioItemLightboxProps) {
  const isFilm = getPortfolioMediaType(item) === 'film';
  const albumPhotos = isFilm ? [] : getAlbumPhotos(item);
  const isMultiPhotoAlbum = albumPhotos.length > 1;
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    setPhotoIdx(0);
  }, [item.id]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'ArrowRight') {
        if (isMultiPhotoAlbum) {
          setPhotoIdx((prev) => (prev + 1) % albumPhotos.length);
        } else {
          onNextItem?.();
        }
      }
      if (e.key === 'ArrowLeft') {
        if (isMultiPhotoAlbum) {
          setPhotoIdx((prev) => (prev - 1 + albumPhotos.length) % albumPhotos.length);
        } else {
          onPrevItem?.();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [albumPhotos.length, isMultiPhotoAlbum, onClose, onNextItem, onPrevItem]);

  const showPrev = isMultiPhotoAlbum || Boolean(onPrevItem);
  const showNext = isMultiPhotoAlbum || Boolean(onNextItem);

  const handlePrev = () => {
    if (isMultiPhotoAlbum) {
      setPhotoIdx((prev) => (prev - 1 + albumPhotos.length) % albumPhotos.length);
    } else {
      onPrevItem?.();
    }
  };

  const handleNext = () => {
    if (isMultiPhotoAlbum) {
      setPhotoIdx((prev) => (prev + 1) % albumPhotos.length);
    } else {
      onNextItem?.();
    }
  };

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} bg-black/94 backdrop-blur-lg flex flex-col items-center justify-center p-4 sm:p-6`}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close viewer"
        className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30"
      >
        <X className="w-5 h-5" />
      </button>

      {isMultiPhotoAlbum && (
        <div className="mb-2 px-3 py-1 rounded-full bg-white/15 text-white text-[12px] font-medium tabular-nums">
          Photo {photoIdx + 1} of {albumPhotos.length}
        </div>
      )}

      <div
        className="relative max-w-5xl w-full flex-1 min-h-0 flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {showPrev && (
          <button
            type="button"
            aria-label={isMultiPhotoAlbum ? 'Previous album photo' : 'Previous work'}
            onClick={handlePrev}
            className="absolute left-2 sm:left-4 z-10 w-11 h-11 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <PortfolioLightboxMedia
          item={item}
          activePhotoUrl={albumPhotos[photoIdx]}
        />

        {showNext && (
          <button
            type="button"
            aria-label={isMultiPhotoAlbum ? 'Next album photo' : 'Next work'}
            onClick={handleNext}
            className="absolute right-2 sm:right-4 z-10 w-11 h-11 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {isMultiPhotoAlbum && (
        <div
          className="mt-3 max-w-2xl w-full flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto ms-no-scrollbar py-1 px-2"
          onClick={(e) => e.stopPropagation()}
        >
          {albumPhotos.map((photoUrl, idx) => (
            <button
              key={`${photoUrl}-${idx}`}
              type="button"
              onClick={() => setPhotoIdx(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                idx === photoIdx
                  ? 'border-white scale-105 opacity-100'
                  : 'border-transparent opacity-55 hover:opacity-90'
              }`}
            >
              <img
                src={resolvePortfolioAssetUrl(photoUrl)}
                alt={`Album photo ${idx + 1}`}
                referrerPolicy="no-referrer"
                onContextMenu={(e) => e.preventDefault()}
                draggable={false}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.src.includes('/uploads/portfolio/')) {
                    target.src = target.src.replace('/uploads/portfolio/', '/assets/portfolio/');
                  }
                }}
                className="w-full h-full object-cover select-none pointer-events-none"
                style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
              />
            </button>
          ))}
        </div>
      )}

      {(item.caption || !isGenericPortfolioTitle(item.title)) && (
        <div className="mt-2.5 text-center text-white max-w-xl px-2">
          {!isGenericPortfolioTitle(item.title) && (
            <h3 className="font-brand-serif text-xl sm:text-2xl font-medium">{item.title}</h3>
          )}
          {item.caption && (
            <p className="text-[13px] text-white/80 mt-0.5">{item.caption}</p>
          )}
        </div>
      )}
    </div>
  );
}
