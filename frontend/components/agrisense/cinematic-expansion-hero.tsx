'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const DISEASE_BG =
  'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=2400&q=90'
const CROP_VIDEO = 'https://www.pexels.com/download/video/2881515/'

const DEFAULT_VIEWPORT = { w: 1440, h: 900 }

export function CinematicExpansionHero() {
  const [progress, setProgress] = useState(0)
  const [viewport, setViewport] = useState(DEFAULT_VIEWPORT)
  const [mounted, setMounted] = useState(false)
  const progressRef = useRef(0)
  const touchStartY = useRef<number | null>(null)
  const touchPrevY = useRef<number | null>(null)
  const touchCollapseAccum = useRef(0)

  useEffect(() => {
    setMounted(true)
    setViewport({ w: window.innerWidth, h: window.innerHeight })
  }, [])

  const isMobile = mounted ? viewport.w < 768 : DEFAULT_VIEWPORT.w < 768

  const brandName = 'AgriSense'
  const overlayStart = 0.42
  const overlayReduce = 0.26

  const mediaInitialW = 300
  const mediaInitialH = 400
  const desktopAddW = 1250
  const desktopAddH = 400
  const mobileAddW = 650
  const mobileAddH = 200
  const addW = isMobile ? mobileAddW : desktopAddW
  const addH = isMobile ? mobileAddH : desktopAddH

  const calcMediaW = Math.min(
    mediaInitialW + addW * progress,
    viewport.w * 0.95,
  )
  const calcMediaH = Math.min(
    mediaInitialH + addH * progress,
    viewport.h * 0.85,
  )
  const displayMediaH = Math.min(
    mediaInitialH + addH * progress,
    viewport.h * 0.85,
  )

  const indicatorTop = viewport.h / 2 + displayMediaH / 2 + 34

  const titleTravel = isMobile ? 180 : 150
  const bgScale = 1 + 0.05 * progress
  const bgOpacity = Math.max(0.28, 1 - progress)
  const overlayOpacity = Math.max(
    overlayStart - overlayReduce * progress,
    overlayStart - overlayReduce,
  )

  const ctaStartProgress = 0.18
  const ctaEndProgress = 0.55
  const ctaProgress = Math.max(
    0,
    Math.min(1, (progress - ctaStartProgress) / (ctaEndProgress - ctaStartProgress)),
  )
  const ctaVisible = true

  const setLockedProgress = useCallback((p: number) => {
    const clamped = Math.max(0, Math.min(1, p))
    progressRef.current = clamped
    setProgress(clamped)
    try {
      if (clamped < 1) {
        window.scrollTo(0, 0)
      }
    } catch {}
  }, [])

  useEffect(() => {
    if (!mounted) return
    const update = () =>
      setViewport({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [mounted])

  useEffect(() => {
    if (!mounted) return
    const onWheel = (e: WheelEvent) => {
      if (progressRef.current < 1) {
        e.preventDefault()
      }
      const sensitivity = 0.0009
      const next = progressRef.current + e.deltaY * sensitivity
      setLockedProgress(next)
    }
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0]?.clientY
      if (t != null) {
        touchStartY.current = t
        touchPrevY.current = t
        touchCollapseAccum.current = 0
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      const cur = e.touches[0]?.clientY
      const prev = touchPrevY.current
      if (cur == null || prev == null) return
      const deltaY = prev - cur
      const fullyExpanded = progressRef.current >= 0.999
      const atTop = window.scrollY <= 0

      if (fullyExpanded && !atTop) {
        touchPrevY.current = cur
        return
      }

      if (fullyExpanded && atTop && deltaY < 0) {
        touchCollapseAccum.current += -deltaY
        if (touchCollapseAccum.current > 20) {
          e.preventDefault()
          const sensitivity = 0.008
          setLockedProgress(progressRef.current + deltaY * sensitivity)
        }
        touchPrevY.current = cur
        return
      }

      if (progressRef.current < 1) {
        e.preventDefault()
        const sensitivity = deltaY > 0 ? 0.005 : 0.008
        setLockedProgress(progressRef.current + deltaY * sensitivity)
      }
      touchPrevY.current = cur
    }
    const onTouchEnd = () => {
      touchStartY.current = null
      touchPrevY.current = null
      touchCollapseAccum.current = 0
    }
    const onScroll = () => {
      if (progressRef.current < 1) {
        window.scrollTo(0, 0)
      }
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [mounted, setLockedProgress])

  useEffect(() => {
    if (!mounted) return
    const body = document.body
    const html = document.documentElement
    const originalBodyOverflow = body.style.overflow
    const originalBodyOverscroll = body.style.overscrollBehavior
    const originalHtmlOverflow = html.style.overflow
    body.style.overflow = 'hidden'
    body.style.overscrollBehavior = 'none'
    html.style.overflow = 'hidden'
    try {
      window.scrollTo(0, 0)
    } catch {}
    return () => {
      body.style.overflow = originalBodyOverflow
      body.style.overscrollBehavior = originalBodyOverscroll
      html.style.overflow = originalHtmlOverflow
    }
  }, [mounted])

  const indicatorHidden = progress > 0.16

  const loginBtnW = isMobile ? 220 : 170
  const registerBtnW = isMobile ? 220 : 190
  const ctaGap = isMobile ? 14 : 20
  const ctaPadX = isMobile ? 24 : 28
  const ctaPadY = isMobile ? 13 : 14
  const ctaFs = isMobile ? 15 : 16

  const ctaBaseTop = viewport.h / 2 + displayMediaH / 2 + 80
  const ctaCappedTop = Math.min(ctaBaseTop, viewport.h * 0.82)

  return (
    <div
      style={{
        fontFamily: 'Arial, Helvetica, sans-serif',
        background:
          'radial-gradient(ellipse at 30% 20%, #1c3b2a 0%, #0b1a12 45%, #050a07 100%)',
        width: '100%',
        minHeight: '100dvh',
        overflow: 'hidden',
      }}
    >
      <style>{`
        html, body {
          overflow: hidden !important;
          overscroll-behavior: none !important;
        }
        * { box-sizing: border-box; }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100dvh',
          overflow: 'hidden',
          background:
            'radial-gradient(ellipse 80% 60% at 25% 10%, rgba(74,140,90,0.22), transparent 58%), radial-gradient(ellipse 70% 50% at 80% 90%, rgba(45,90,60,0.22), transparent 52%), linear-gradient(165deg, #07130c 0%, #0a1a12 50%, #050a07 100%)',
        }}
      >
        <motion.img
          src={DISEASE_BG}
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            opacity: bgOpacity,
            scale: bgScale,
            transformOrigin: 'center center',
            display: 'block',
            pointerEvents: 'none',
          }}
          transition={{ duration: 0.1, ease: 'linear' }}
          onError={(e) => {
            ;(e.currentTarget as HTMLImageElement).style.display = 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.2) 45%, rgba(0,0,0,0.55) 100%)',
            pointerEvents: 'none',
          }}
        />

        {/* Brand heading — DEAD CENTER of viewport, sitting OVER the media card */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 25,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: isMobile ? 10 : 14,
              padding: '0 24px',
            }}
          >
            <div
              style={{
                fontSize: isMobile ? 10 : 11,
                fontWeight: 600,
                letterSpacing: '0.42em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.95)',
                textAlign: 'center',
                margin: 0,
                opacity: 1 - progress * 0.8,
                textShadow: '0 1px 8px rgba(0,0,0,0.6)',
                transition: 'opacity 0.1s linear',
              }}
            >
              AI-Native Farm Intelligence
            </div>
            <h1
              style={{
                fontWeight: 900,
                fontSize: isMobile
                  ? 'clamp(2.8rem, 13vw, 4.8rem)'
                  : 'clamp(3.5rem, 7.5vw, 7.75rem)',
                lineHeight: 0.9,
                letterSpacing: '-0.055em',
                color: '#ffffff',
                textAlign: 'center',
                margin: 0,
                whiteSpace: 'nowrap',
                transform: `translateY(-${progress * (isMobile ? 30 : 60)}px)`,
                opacity: 1 - progress * 0.7,
                willChange: 'transform, opacity',
                transition: 'opacity 0.1s linear',
                textShadow:
                  '0 2px 14px rgba(0,0,0,0.65), 0 16px 45px rgba(0,0,0,0.55), 0 0 80px rgba(0,0,0,0.35)',
              }}
            >
              {brandName}
            </h1>
          </div>
        </div>

        {/* Central media card — vertically & horizontally centered */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 15,
            pointerEvents: 'none',
          }}
        >
          <motion.div
            style={{
              width: calcMediaW,
              height: calcMediaH,
              maxWidth: '95vw',
              maxHeight: '85vh',
              borderRadius: 16,
              overflow: 'hidden',
              boxShadow:
                '0 30px 100px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.08)',
              position: 'relative',
              pointerEvents: 'none',
            }}
            transition={{ duration: 0.1, ease: 'linear' }}
          >
            <video
              key={CROP_VIDEO}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                background:
                  'radial-gradient(ellipse at center, #2a5238 0%, #0f2618 65%, #06110b 100%)',
                pointerEvents: 'none',
                display: 'block',
              }}
              poster={DISEASE_BG}
              src={CROP_VIDEO}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(0,0,0,1)',
                opacity: overlayOpacity,
                pointerEvents: 'none',
                transition: 'opacity 0.1s linear',
              }}
            />
          </motion.div>
        </div>

        {/* Scroll indicator — directly below media card */}
        <AnimatePresence>
          {!indicatorHidden && mounted && (
            <motion.div
              key="scroll-indicator"
              initial={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              style={{
                position: 'absolute',
                top: indicatorTop,
                left: 0,
                right: 0,
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                zIndex: 30,
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  color: '#fff',
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.32em',
                    textAlign: 'center',
                    color: '#fff',
                  }}
                >
                  SCROLL
                </div>
                <div
                  style={{
                    width: 28,
                    height: 44,
                    border: '1px solid rgba(255,255,255,0.5)',
                    borderRadius: 999,
                    padding: 6,
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <motion.div
                    animate={{ y: [0, 20, 0], opacity: [0.35, 1, 0.35] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: 999,
                      background: '#fff',
                    }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Login / Create account buttons — below SCROLL indicator, centered */}
        <AnimatePresence>
          {ctaVisible && (
            <motion.div
              key="auth-cta-centered"
              initial={{ opacity: 0, y: 30 }}
              animate={{
                opacity: ctaProgress,
                y: (1 - ctaProgress) * 30,
                pointerEvents: ctaProgress > 0.08 ? 'auto' : 'none',
              }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: ctaCappedTop,
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: `0 ${ctaPadX}px`,
                zIndex: 35,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: isMobile ? 'column' : 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: ctaGap,
                  width: '100%',
                  maxWidth: isMobile ? 320 : 420,
                }}
              >
                <Link
                  href="/login"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: `${ctaPadY}px ${ctaPadX}px`,
                    borderRadius: 14,
                    border: '1px solid rgba(255,255,255,0.45)',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    fontSize: ctaFs,
                    fontWeight: 700,
                    letterSpacing: '0.01em',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                    width: loginBtnW,
                    textAlign: 'center',
                    flexShrink: 0,
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  }}
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: `${ctaPadY}px ${ctaPadX}px`,
                    borderRadius: 14,
                    background:
                      'linear-gradient(135deg, #4a8c5a 0%, #2d5a3c 100%)',
                    color: '#fff',
                    fontSize: ctaFs,
                    fontWeight: 800,
                    letterSpacing: '0.01em',
                    boxShadow:
                      '0 14px 36px rgba(74,140,90,0.6), 0 4px 12px rgba(0,0,0,0.3)',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                    width: registerBtnW,
                    textAlign: 'center',
                    flexShrink: 0,
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  }}
                >
                  Create account
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
