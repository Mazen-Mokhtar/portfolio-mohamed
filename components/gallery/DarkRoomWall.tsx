'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { photos, CATEGORIES, Photo, Category } from '@/data/photos';
import PhotoLightbox from './PhotoLightbox';

const CHUNK = 5; // photos per string row

export default function DarkRoomWall() {
  const [activeFilter, setActiveFilter] = useState<Category | 'all'>('all');
  const [lightbox, setLightbox]         = useState<Photo | null>(null);
  const pageRef    = useRef<HTMLDivElement>(null);
  const headerRef  = useRef<HTMLElement>(null);

  const filtered = activeFilter === 'all'
    ? photos
    : photos.filter(p => p.category === activeFilter);

  /* Chunk photos into rows */
  const rows: Photo[][] = [];
  for (let i = 0; i < filtered.length; i += CHUNK) {
    rows.push(filtered.slice(i, i + CHUNK));
  }

  /* Entrance animation + iris OPEN */
  useEffect(() => {
    const page   = pageRef.current;
    const header = headerRef.current;
    if (!page || !header) return;

    /* Iris open — dark circle expands out to reveal gallery */
    const iris = document.getElementById('iris-overlay');
    if (iris) {
      gsap.fromTo(iris,
        { clipPath: 'circle(150% at 50% 50%)' },
        {
          clipPath: 'circle(0% at 50% 50%)',
          duration: 0.65,
          ease: 'power2.out',
          onComplete: () => {
            iris.style.pointerEvents = 'none';
          },
        }
      );
    }

    /* Gallery content entrance (after iris opens) */
    gsap.fromTo(header, { y: -40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', delay: 0.4 });
    gsap.fromTo('.photo-card-wrap', { y: 60, opacity: 0, scale: 0.92 },
      { y: 0, opacity: 1, scale: 1, duration: 0.65, ease: 'power3.out', stagger: 0.05, delay: 0.55 });
  }, []);

  /* Re-animate on filter change */
  useEffect(() => {
    gsap.fromTo('.photo-card-wrap', { y: 40, opacity: 0, scale: 0.94 },
      { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out', stagger: 0.05 });
  }, [activeFilter]);

  const handlePhotoClick = useCallback((photo: Photo) => setLightbox(photo), []);
  const handleClose      = useCallback(() => setLightbox(null), []);
  const handleNav        = useCallback((photo: Photo) => setLightbox(photo), []);

  return (
    <div ref={pageRef} className="gallery-page">

      {/* Header */}
      <header ref={headerRef} className="gallery-header">
        <div className="gallery-logo">Mohamed Ayman · Photography</div>

        <nav className="filter-tabs">
          {CATEGORIES.map(cat => (
            <button
              key={cat.key}
              className={`filter-btn ${activeFilter === cat.key ? 'active' : ''}`}
              onClick={() => setActiveFilter(cat.key as Category | 'all')}
            >
              {cat.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Rows */}
      <div style={{ padding: '10px 0 80px', position: 'relative', zIndex: 1 }}>
        {rows.map((row, ri) => (
          <section key={ri} className="string-section">
            {/* The hanging string */}
            <div className="string-line" />

            <div className="photos-row">
              {row.map(photo => (
                <PhotoCard
                  key={photo.id}
                  photo={photo}
                  onClick={handlePhotoClick}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <PhotoLightbox
          photo={lightbox}
          photos={filtered}
          onClose={handleClose}
          onNav={handleNav}
        />
      )}
    </div>
  );
}

/* ── Individual Photo Card ── */
function PhotoCard({ photo, onClick }: { photo: Photo; onClick: (p: Photo) => void }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    const card = cardRef.current;
    if (!card) return;
    gsap.to(card, { rotation: 0, scale: 1.04, duration: 0.35, ease: 'power2.out' });
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    gsap.to(card, { rotation: photo.rotation, scale: 1, duration: 0.4, ease: 'elastic.out(1,0.5)' });
  };

  const swayStyle: React.CSSProperties = {
    '--rot': `${photo.rotation}deg`,
    '--dur': `${photo.swayDuration}s`,
    '--del': `${photo.swayDelay}s`,
    animationName: 'sway',
    animationDuration: `${photo.swayDuration}s`,
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
    animationDelay: `${photo.swayDelay}s`,
    transformOrigin: 'top center',
  } as React.CSSProperties;

  return (
    <div className="photo-card-wrap">
      {/* Clothespin */}
      <div className="clothespin">
        <div className="pin-head" />
        <div className="pin-slot" />
        <div className="string-drop" />
      </div>

      {/* Card */}
      <div
        ref={cardRef}
        className="photo-card"
        style={{ ...swayStyle, transform: `rotate(${photo.rotation}deg)` }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={() => onClick(photo)}
        data-cursor="true"
      >
        <div className="photo-img-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.src}
            alt={photo.alt}
            style={{ display: 'block', width: '220px', height: 'auto' }}
          />
        </div>
        <div className="photo-caption">{photo.category}</div>
      </div>
    </div>
  );
}
