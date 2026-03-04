'use client';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { photos } from '@/data/photos';

/* Persists across page navigations within the same session */
let audioUnlocked = false;

export default function CameraIntro() {
  const router   = useRouter();
  const active   = useRef(true);
  const moveT    = useRef<ReturnType<typeof setTimeout>>();
  const shootT   = useRef<ReturnType<typeof setTimeout>>();
  const shutterAudio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    /* React Strict Mode runs effects twice in dev — reset active flag */
    active.current = true;

    /* ── helpers ── */
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const vw  = () => window.innerWidth;
    const vh  = () => window.innerHeight;
    const camW = () => Math.min(270, Math.max(180, vw() * 0.22));
    const camH = () => camW() * (192 / 270);

    const bounds = () => {
      const hw = camW() / 2 + 55, hh = camH() / 2 + 55;
      return {
        x: [-(vw() / 2 - hw), vw() / 2 - hw],
        y: [-(vh() / 2 - hh), vh() / 2 - hh],
      };
    };

    /* ── elements ── */
    const camMover   = document.getElementById('cam-mover');
    const flash      = document.getElementById('intro-flash');
    const flashElem  = document.getElementById('flash-elem');
    const lightLeak  = document.getElementById('light-leak');
    const recEl      = document.getElementById('rec-indicator');
    const shotBox    = document.getElementById('shot-box');
    const shotNum    = document.getElementById('shot-num');
    const hudEl      = document.getElementById('hud-bar');
    const titleEl    = document.getElementById('intro-title');
    const enterBtn   = document.getElementById('enter-btn');
    const shutterDot = document.getElementById('shutter-dot');
    const apertureC  = document.getElementById('aperture-c');
    const corners    = document.querySelectorAll('.vf-corner');

    if (!camMover || !flash || !recEl || !shotBox || !hudEl || !titleEl || !enterBtn) return;

    /* ── GSAP owns the centering ── */
    gsap.set(camMover, { xPercent: -50, yPercent: -50 });

    /* ── SMOOTH MOTION: ticker + lerp ── */
    const setX = gsap.quickSetter(camMover, 'x', 'px') as (v: number) => void;
    const setY = gsap.quickSetter(camMover, 'y', 'px') as (v: number) => void;
    const setR = gsap.quickSetter(camMover, 'rotation', 'deg') as (v: number) => void;

    let targetX = 0, targetY = 0, targetR = 0;
    let curX    = 0, curY    = 0, curR    = 0;
    let recoilY = 0, recoilR = 0;

    const LERP = 0.03;

    function tickFn() {
      curX += (targetX          - curX) * LERP;
      curY += (targetY + recoilY - curY) * LERP;
      curR += (targetR + recoilR - curR) * (LERP * 0.65);
      setX(curX); setY(curY); setR(curR);
    }
    gsap.ticker.add(tickFn);

    function scheduleMove() {
      if (!active.current) return;
      const b = bounds();
      targetX = rnd(b.x[0], b.x[1]);
      targetY = rnd(b.y[0], b.y[1]);
      targetR = rnd(-18, 18);
      moveT.current = setTimeout(scheduleMove, rnd(1000, 2600));
    }

    /* ── SHUTTER SOUND ── */
    shutterAudio.current = new Audio('/sounds/shutter.mp3');
    shutterAudio.current.load();

    function playShutter() {
      const a = shutterAudio.current;
      if (!a) return;
      a.currentTime = 0;
      a.play().catch(() => {});
    }

    /* ── START INTRO: called inside a real click → unlocks browser audio ── */
    function startIntro() {
      const a = shutterAudio.current;
      if (a) a.play().then(() => { a.pause(); a.currentTime = 0; }).catch(() => {});

      setTimeout(() => scheduleMove(), 400);
      setTimeout(() => takePhoto(),     1100);
      setTimeout(() => gsap.to([recEl, shotBox], { opacity: 1, duration: 1.5 }), 1300);
      setTimeout(() => gsap.to(hudEl,   { opacity: 1, duration: 1.5 }),            2200);
      setTimeout(() => gsap.to(titleEl, { opacity: 1, duration: 2, ease: 'power2.out' }), 4800);
      setTimeout(() => gsap.to(enterBtn,{ opacity: 1, duration: 1.3 }),             7500);
    }

    const startOverlay = document.getElementById('start-overlay');
    const handleStart  = () => {
      audioUnlocked = true;
      if (startOverlay) {
        gsap.to(startOverlay, {
          opacity: 0, duration: 0.5,
          onComplete: () => { startOverlay.style.pointerEvents = 'none'; },
        });
      }
      startIntro();
    };

    if (audioUnlocked) {
      /* Already interacted before (e.g. came back from gallery) — skip overlay */
      if (startOverlay) startOverlay.style.display = 'none';
      startIntro();
    } else {
      if (startOverlay) startOverlay.addEventListener('click', handleStart, { once: true });
    }

    let shots = 0;

    /* ── focus bracket ── */
    function spawnFocusBracket() {
      const sz = rnd(32, 65);
      const el = document.createElement('div');
      el.className = 'focus-sq';
      Object.assign(el.style, {
        width: sz + 'px', height: sz + 'px',
        left: rnd(60, vw() - sz - 60) + 'px',
        top:  rnd(60, vh() - sz - 60) + 'px',
      });
      document.body.appendChild(el);
      gsap.fromTo(el, { opacity: 0, scale: 1.9 }, {
        opacity: 1, scale: 1, duration: 0.22, ease: 'power3.out',
        onComplete: () => { gsap.to(el, { opacity: 0, duration: 0.5, delay: 0.55, onComplete: () => el.remove() }); },
      });
    }

    /* ── polaroid ── */
    let polIdx = Math.floor(Math.random() * photos.length);
    function spawnPolaroid(rect: DOMRect) {
      /* Cycle through real project photos */
      const src = photos[polIdx % photos.length].src;
      polIdx++;

      const el  = document.createElement('div');
      el.className = 'polaroid-card';

      const photoWrap = document.createElement('div');
      photoWrap.className = 'pol-photo';

      const img = document.createElement('img');
      img.src = src;
      Object.assign(img.style, {
        width: '100%', height: '100%',
        objectFit: 'cover', display: 'block',
      });
      photoWrap.appendChild(img);
      el.appendChild(photoWrap);
      document.body.appendChild(el);

      const cx = rect.left + rect.width / 2;
      const cy = rect.top  + rect.height / 2;
      const initR = rnd(-22, 22);
      gsap.set(el, { left: cx - 51, top: cy - 48, rotation: initR, scale: 0, opacity: 0 });
      gsap.timeline()
        .to(el, { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(1.9)' })
        .to(el, {
          y: rnd(55, 200), x: rnd(-180, 180),
          rotation: initR + rnd(-40, 40),
          opacity: 0, duration: rnd(1.6, 2.8), ease: 'power1.in',
          delay: 0.12, onComplete: () => el.remove(),
        });
    }

    /* ── take photo ── */
    function takePhoto() {
      if (!active.current) return;
      shots++;
      if (shotNum) shotNum.textContent = String(shots).padStart(3, '0');

      const rect = camMover!.getBoundingClientRect();

      /* Recoil via lerp offsets */
      recoilY = -16; recoilR = 3.2;
      setTimeout(() => { recoilY = 0; recoilR = 0; }, 260);

      /* Sound */
      playShutter();

      /* Visuals */
      if (shutterDot) gsap.to(shutterDot, { scale: 0.55, duration: 0.09, yoyo: true, repeat: 1, ease: 'power2.in', transformOrigin: 'center' });
      if (flashElem)  gsap.fromTo(flashElem, { fill: '#ffff88' }, { fill: '#13132a', duration: 0.38 });
      if (apertureC)  gsap.to(apertureC, { attr: { r: 30 }, duration: 0.08, yoyo: true, repeat: 1 });
      gsap.fromTo(flash,  { opacity: 0.88 }, { opacity: 0, duration: 0.4, ease: 'power3.out' });
      if (lightLeak)  gsap.fromTo(lightLeak, { opacity: 0.7 }, { opacity: 0, duration: 1.1, ease: 'power2.out' });
      gsap.to(corners, { borderColor: 'rgba(201,168,76,0.7)', duration: 0.15, yoyo: true, repeat: 1 });

      spawnFocusBracket();
      setTimeout(() => spawnPolaroid(rect), 110);

      if (active.current) {
        shootT.current = setTimeout(takePhoto, rnd(1900, 3800));
      }
    }

    /* ── enter handler — zoom into lens ── */
    function handleEnter() {
      active.current = false;
      clearTimeout(moveT.current);
      clearTimeout(shootT.current);
      gsap.ticker.remove(tickFn);

      /* Phase 1: Fade UI + drift camera to center */
      gsap.to([titleEl, enterBtn, recEl, shotBox, hudEl], {
        opacity: 0, duration: 0.3, stagger: 0.03,
      });
      gsap.to(camMover, { x: 0, y: 0, rotation: 0, duration: 0.5, ease: 'power2.out' });
      if (apertureC) gsap.to(apertureC, { attr: { r: 46 }, duration: 1.0, ease: 'power1.in' });

      /* Phase 2: Zoom — power3.in gives better mid-acceleration than expo.in */
      gsap.to(camMover, { scale: 14, duration: 0.9, ease: 'power3.in', delay: 0.2 });

      const iris = document.getElementById('iris-overlay');
      if (!iris) return;

      setTimeout(() => {
        /* Recalculate lens center after camera has been moving */
        const r2    = camMover!.getBoundingClientRect();
        const lensX = r2.left + r2.width  * (105 / 270);
        const lensY = r2.top  + r2.height * (112 / 192);
        const lpx   = `${((lensX / window.innerWidth)  * 100).toFixed(2)}%`;
        const lpy   = `${((lensY / window.innerHeight) * 100).toFixed(2)}%`;

        /*
         * gsap.set is synchronous — sets state in the same frame with no flash.
         * Start at opacity:0 so even a 1-frame mis-position is invisible.
         */
        gsap.set(iris, {
          clipPath:     `circle(0% at ${lpx} ${lpy})`,
          opacity:      0,
          background:   'radial-gradient(circle at center, #061424 0%, #0a1e38 50%, #010a14 100%)',
          pointerEvents: 'all',
        });

        /* Expand clip-path + fade in together — perfectly smooth */
        gsap.to(iris, {
          clipPath: `circle(160% at ${lpx} ${lpy})`,
          opacity:  1,
          duration: 0.55,
          ease:     'power2.in',
          onComplete: () => {
            iris.style.background = '#050505';
            router.push('/gallery');
          },
        });
      }, 650);
    }

    enterBtn.addEventListener('click', handleEnter);
    /* animation starts when the user clicks the start-overlay */

    return () => {
      active.current = false;
      clearTimeout(moveT.current);
      clearTimeout(shootT.current);
      gsap.ticker.remove(tickFn);
      enterBtn.removeEventListener('click', handleEnter);
      if (startOverlay) startOverlay.removeEventListener('click', handleStart);
      shutterAudio.current = null;
    };
  }, [router]);

  return (
    <div className="intro-wrap">
      {/* Click-to-start overlay — click unlocks browser audio policy */}
      <div id="start-overlay" style={{
        position: 'fixed', inset: 0, zIndex: 9999, cursor: 'pointer',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end',
        paddingBottom: '10vh', gap: '0.5rem',
      }}>
        <div style={{ width: 28, height: 1, background: 'rgba(201,168,76,0.45)' }} />
        <span style={{
          color: 'rgba(201,168,76,0.7)', fontSize: '0.55rem',
          letterSpacing: '0.35em', fontFamily: 'Arial', userSelect: 'none',
        }}>CLICK ANYWHERE TO BEGIN</span>
        <div style={{ width: 28, height: 1, background: 'rgba(201,168,76,0.45)' }} />
      </div>

      {/* Flash */}
      <div id="intro-flash" style={{ position:'fixed', inset:0, background:'white', opacity:0, pointerEvents:'none', zIndex:900 }} />
      <div id="light-leak" style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:6, opacity:0,
        background:'radial-gradient(ellipse at 85% 15%, rgba(201,168,76,0.09) 0%, transparent 55%)' }} />

      {/* Vignette */}
      <div style={{ position:'fixed', inset:0, background:'radial-gradient(ellipse at center, transparent 38%, rgba(0,0,0,0.85) 100%)', pointerEvents:'none', zIndex:5 }} />

      {/* Viewfinder corners */}
      <div className="vf-corner vf-tl" />
      <div className="vf-corner vf-tr" />
      <div className="vf-corner vf-bl" />
      <div className="vf-corner vf-br" />
      <div id="crosshair" />

      {/* REC */}
      <div id="rec-indicator">
        <div className="rec-dot" />
        <span className="rec-label">REC</span>
      </div>

      {/* Shot counter */}
      <div id="shot-box">
        SHOT <span id="shot-num">000</span><br />
        <span style={{ color:'rgba(201,168,76,0.5)', fontSize:'0.48rem' }}>■ 36 EXP</span>
      </div>

      {/* HUD */}
      <div id="hud-bar">
        <div className="hud-item"><div className="hud-val">ƒ / 1.8</div><div className="hud-key">APERTURE</div></div>
        <div className="hud-sep" />
        <div className="hud-item"><div className="hud-val">1 / 250</div><div className="hud-key">SHUTTER</div></div>
        <div className="hud-sep" />
        <div className="hud-item"><div className="hud-val">ISO 1600</div><div className="hud-key">SENSITIVITY</div></div>
        <div className="hud-sep" />
        <div className="hud-item"><div className="hud-val">AWB</div><div className="hud-key">WHITE BAL</div></div>
      </div>

      {/* Camera SVG */}
      <div id="cam-mover">
        <div id="cam-wobble">
          <svg className="cam-svg" viewBox="0 0 270 192" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="bodyGrad" cx="50%" cy="28%" r="72%">
                <stop offset="0%"   stopColor="#2d2d2d" />
                <stop offset="100%" stopColor="#0e0e0e" />
              </radialGradient>
              <radialGradient id="lensGrad" cx="37%" cy="32%" r="65%">
                <stop offset="0%"   stopColor="#1b3d62" />
                <stop offset="45%"  stopColor="#0b1f38" />
                <stop offset="100%" stopColor="#03090f" />
              </radialGradient>
              <radialGradient id="lensCoat" cx="50%" cy="50%" r="50%">
                <stop offset="0%"   stopColor="rgba(55,110,220,0.14)" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
              <linearGradient id="gripGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%"   stopColor="#1e1e1e" />
                <stop offset="100%" stopColor="#090909" />
              </linearGradient>
            </defs>

            {/* Grip */}
            <rect x="208" y="46" width="52" height="130" rx="8" fill="url(#gripGrad)" stroke="#c9a84c" strokeWidth="0.8"/>
            <rect x="215" y="56" width="36" height="110" rx="5" fill="#0d0d0d"/>
            <line x1="224" y1="60" x2="224" y2="160" stroke="#070707" strokeWidth="4.5"/>
            <line x1="233" y1="60" x2="233" y2="160" stroke="#070707" strokeWidth="3"/>
            <line x1="240" y1="60" x2="240" y2="160" stroke="#070707" strokeWidth="2.5"/>
            <line x1="246" y1="60" x2="246" y2="160" stroke="#070707" strokeWidth="2"/>

            {/* Body */}
            <rect x="8" y="46" width="208" height="130" rx="9" fill="url(#bodyGrad)" stroke="#c9a84c" strokeWidth="1.3"/>

            {/* Top bar */}
            <rect x="54" y="20" width="112" height="38" rx="7" fill="url(#bodyGrad)" stroke="#c9a84c" strokeWidth="1.3"/>

            {/* Strap lug */}
            <rect x="2" y="68" width="9" height="22" rx="3.5" fill="#151515" stroke="#c9a84c" strokeWidth="0.8"/>
            <rect x="4" y="70" width="5" height="18" rx="2" fill="#080808"/>

            {/* Hot shoe */}
            <rect x="104" y="17" width="34" height="6" rx="1.2" fill="#1b1b1b" stroke="#555" strokeWidth="0.5"/>
            <line x1="111" y1="17" x2="111" y2="23" stroke="#444" strokeWidth="0.6"/>
            <line x1="118" y1="17" x2="118" y2="23" stroke="#444" strokeWidth="0.6"/>
            <line x1="125" y1="17" x2="125" y2="23" stroke="#444" strokeWidth="0.6"/>
            <line x1="131" y1="17" x2="131" y2="23" stroke="#444" strokeWidth="0.6"/>

            {/* Mode dial */}
            <circle cx="158" cy="32" r="15" fill="#1c1c1c" stroke="#c9a84c" strokeWidth="1.2"/>
            <circle cx="158" cy="32" r="10.5" fill="#121212"/>
            <line x1="158" y1="18" x2="158" y2="22.5" stroke="#c9a84c" strokeWidth="1.8"/>
            <line x1="172" y1="32" x2="168" y2="32" stroke="#555" strokeWidth="1"/>
            <line x1="144" y1="32" x2="148" y2="32" stroke="#555" strokeWidth="1"/>
            <text x="158" y="36.5" textAnchor="middle" fill="#c9a84c" fontSize="8.5" fontFamily="Arial" fontWeight="bold">A</text>

            {/* Shutter button */}
            <circle cx="186" cy="32" r="10.5" fill="#1c1c1c" stroke="#c9a84c" strokeWidth="1"/>
            <circle cx="186" cy="32" r="7.5" fill="#c9a84c"/>
            <circle id="shutter-dot" cx="186" cy="32" r="4.5" fill="#a07828"/>

            {/* Flash unit */}
            <rect x="57" y="24" width="34" height="19" rx="3.5" fill="#121212" stroke="#c9a84c" strokeWidth="0.9"/>
            <rect id="flash-elem" x="59" y="26" width="30" height="15" rx="2.5" fill="#13132a"/>
            <circle id="power-led" cx="82" cy="34" r="2.8" fill="#00e84c" opacity="0.5"/>

            {/* Eyepiece */}
            <rect x="11" y="24" width="30" height="19" rx="3.5" fill="#151515" stroke="#c9a84c" strokeWidth="0.9"/>
            <rect x="13" y="26" width="26" height="15" rx="2.5" fill="#0a1430"/>
            <rect x="13" y="26" width="26" height="5" rx="1" fill="#0d0d0d"/>

            {/* Lens barrel */}
            <circle cx="105" cy="112" r="68" fill="#0b0b0b" stroke="#c9a84c" strokeWidth="1.6"/>
            <circle cx="105" cy="112" r="59" fill="#090909" stroke="#3a3a3a" strokeWidth="1"/>
            <circle cx="105" cy="112" r="63" fill="none" stroke="#1d1d1d" strokeWidth="4.5" strokeDasharray="2 10"/>
            <circle cx="105" cy="112" r="50" fill="#080808" stroke="#2a2a2a" strokeWidth="0.9"/>
            <circle cx="105" cy="112" r="54.5" fill="none" stroke="#181818" strokeWidth="2" strokeDasharray="1.5 7"/>

            {/* Lens glass */}
            <circle cx="105" cy="112" r="43" fill="url(#lensGrad)"/>
            <circle cx="105" cy="112" r="37" fill="url(#lensCoat)" opacity="0.9"/>
            <circle cx="105" cy="112" r="30" fill="none" stroke="rgba(55,115,255,0.12)" strokeWidth="3.5"/>
            <circle cx="105" cy="112" r="22" fill="none" stroke="rgba(120,55,255,0.08)" strokeWidth="2.5"/>

            {/* Reflections */}
            <ellipse cx="90" cy="97" rx="15" ry="9.5" fill="rgba(255,255,255,0.055)" transform="rotate(-25,90,97)" className="lens-shimmer"/>
            <ellipse cx="84" cy="92" rx="6.5" ry="4" fill="rgba(255,255,255,0.13)" transform="rotate(-25,84,92)"/>
            <circle cx="120" cy="126" r="4.5" fill="rgba(255,255,255,0.025)"/>
            <circle id="aperture-c" cx="105" cy="112" r="16" fill="rgba(0,0,0,0.22)"/>

            {/* Label */}
            <text x="168" y="106" textAnchor="middle" fill="rgba(201,168,76,0.5)" fontSize="7.5" letterSpacing="2.2" fontFamily="Georgia" fontStyle="italic">PORTFOLIO</text>
            <text x="168" y="120" textAnchor="middle" fill="rgba(255,255,255,0.16)" fontSize="5.5" letterSpacing="1.3" fontFamily="Arial">35mm  f / 1.8G</text>

            {/* Screws */}
            <g fill="#141414" stroke="#4a4a4a" strokeWidth="0.8">
              <circle cx="46" cy="167" r="5.5"/>
              <line x1="43" y1="167" x2="49" y2="167" stroke="#2f2f2f" strokeWidth="1.1"/>
              <line x1="46" y1="164" x2="46" y2="170" stroke="#2f2f2f" strokeWidth="1.1"/>
              <circle cx="185" cy="167" r="5.5"/>
              <line x1="182" y1="167" x2="188" y2="167" stroke="#2f2f2f" strokeWidth="1.1"/>
              <line x1="185" y1="164" x2="185" y2="170" stroke="#2f2f2f" strokeWidth="1.1"/>
            </g>
          </svg>
        </div>
      </div>

      {/* Title */}
      <div id="intro-title">
        <h1>Mohamed Ayman</h1>
        <p>Photography &amp; Visual Arts</p>
      </div>

      {/* Enter button */}
      <button id="enter-btn">Enter Portfolio</button>
    </div>
  );
}
