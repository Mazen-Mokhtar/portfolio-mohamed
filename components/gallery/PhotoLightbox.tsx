'use client';
import { useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { Photo } from '@/data/photos';

interface Props {
  photo: Photo;
  photos: Photo[];
  onClose: () => void;
  onNav: (photo: Photo) => void;
}

export default function PhotoLightbox({ photo, photos, onClose, onNav }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const imgRef     = useRef<HTMLDivElement>(null);
  const isFirst    = useRef(true);

  /* Hide image instantly before browser paints — prevents old-photo flash */
  useLayoutEffect(() => {
    const img = imgRef.current;
    if (img) gsap.set(img, { opacity: 0, scale: 0.88 });
  }, [photo.id]);

  /* Open / nav animation */
  useEffect(() => {
    const overlay = overlayRef.current;
    const img     = imgRef.current;
    if (!overlay || !img) return;

    const firstOpen = isFirst.current;
    if (firstOpen) {
      isFirst.current = false;
      /* Animate overlay only on first open, not on every navigation */
      gsap.fromTo(overlay, { opacity: 0, backgroundColor: 'rgba(0,0,0,0)' },
        { opacity: 1, backgroundColor: 'rgba(0,0,0,0.93)', duration: 0.35, ease: 'power2.out' });
    }

    /* Always animate image in */
    gsap.to(img, {
      scale: 1, opacity: 1,
      duration: 0.35,
      ease: 'power3.out',
      delay: firstOpen ? 0.05 : 0,
    });
  }, [photo.id]);

  /* Keyboard nav */
  useEffect(() => {
    const idx = photos.findIndex(p => p.id === photo.id);
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape')      onClose();
      if (e.key === 'ArrowRight')  onNav(photos[(idx + 1) % photos.length]);
      if (e.key === 'ArrowLeft')   onNav(photos[(idx - 1 + photos.length) % photos.length]);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [photo, photos, onClose, onNav]);

  const handleClose = useCallback(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    gsap.to(overlay, { opacity: 0, duration: 0.3, onComplete: onClose });
  }, [onClose]);

  const idx = photos.findIndex(p => p.id === photo.id);

  /* For picsum: request 4× size. For real URLs (Appwrite etc.): use as-is */
  const fullSrc = photo.src.includes('picsum.photos')
    ? photo.src.replace(`/${photo.width}/${photo.height}`, `/${photo.width * 4}/${photo.height * 4}`)
    : photo.src;

  return (
    <div ref={overlayRef} className="lightbox-overlay" onClick={handleClose}>
      {/* Image — plain img so sizing is straightforward */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div ref={imgRef} className="lightbox-img-wrap" onClick={e => e.stopPropagation()}>
        <img
          src={fullSrc}
          alt={photo.alt}
          className="lightbox-img"
        />
      </div>

      {/* Close */}
      <button className="lightbox-close" onClick={handleClose}>✕</button>

      {/* Prev */}
      <button className="lightbox-nav lightbox-prev"
        onClick={e => { e.stopPropagation(); onNav(photos[(idx - 1 + photos.length) % photos.length]); }}>
        ‹
      </button>

      {/* Next */}
      <button className="lightbox-nav lightbox-next"
        onClick={e => { e.stopPropagation(); onNav(photos[(idx + 1) % photos.length]); }}>
        ›
      </button>

      {/* Info */}
      <div className="lightbox-info">
        <div className="lightbox-category">{photo.category}</div>
        <div className="lightbox-counter">{idx + 1} / {photos.length}</div>
      </div>
    </div>
  );
}
