'use client';
import { useEffect } from 'react';
import gsap from 'gsap';

export default function CustomCursor() {
  useEffect(() => {
    const dot  = document.getElementById('cursor');
    const ring = document.getElementById('cursor-ring');
    if (!dot || !ring) return;

    const move = (e: MouseEvent) => {
      gsap.to(dot,  { x: e.clientX, y: e.clientY, duration: 0.08 });
      gsap.to(ring, { x: e.clientX, y: e.clientY, duration: 0.18 });
    };

    const grow = () => gsap.to(ring, { width: 56, height: 56, opacity: 0.8, duration: 0.25 });
    const shrink = () => gsap.to(ring, { width: 36, height: 36, opacity: 1, duration: 0.25 });

    document.addEventListener('mousemove', move);
    document.querySelectorAll('button, a, [data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', grow);
      el.addEventListener('mouseleave', shrink);
    });

    // Re-apply on dynamic DOM changes
    const observer = new MutationObserver(() => {
      document.querySelectorAll('button, a, [data-cursor]').forEach(el => {
        el.removeEventListener('mouseenter', grow);
        el.removeEventListener('mouseleave', shrink);
        el.addEventListener('mouseenter', grow);
        el.addEventListener('mouseleave', shrink);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener('mousemove', move);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <div id="cursor" />
      <div id="cursor-ring" />
    </>
  );
}
