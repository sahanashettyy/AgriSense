'use client'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import Link from 'next/link'

const DISEASE_BG =
  'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=2400&q=90'

const DISEASE_VIDEO = 'https://www.pexels.com/download/video/2881515/'
const DISEASE_VIDEO_SRC =
  'https://videos.pexels.com/video-files/2881515/2881515-hd_1280_720_25fps.mp4'
const DISEASE_VIDEO_FALLBACK =
  'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-a-lush-green-field-41536-large.mp4'

const PREMIUM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

function useIsMobile(breakpoint = 768) {
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`)
    const update = () => setMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [breakpoint])
  return mobile
}

export function AgriSenseCinematicHero() {
  const isMobile = useIsMobile()
  const [progress, setProgress] = useState(0)
  const [viewport, setViewport] = useState({ w: 1200, h: 800 })
  const progressRef = useRef(0)
  const touchYRef = useRef<number | null>(null)
  const progressMV = useMotionValue(0)
  const [videoSrc, setVideoSrc] = useState(DISEASE_VIDEO_SRC)

  const syncProgress = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(1, next))
      progressRef.current = clamped
      progressMV.set(clamped)
      setProgress(clamped)
      return clamped
    },
    [progressMV],
  )

  useLayoutEffect(() => {
    const measure = () => setViewport({ w: window.innerWidth, h: window.innerHeight })
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overscrollBehavior = 'none'
    document.documentElement.style.overscrollBehavior = 'none'
    window.scrollTo(0, 0)
    return () => {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
      document.body.style.overscrollBehavior = ''
      document.documentElement.style.overscrollBehavior = ''
    }
  }, [])

  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      window.scrollTo(0, 0)
      syncProgress(progressRef.current + event.deltaY * 0.0009)
    }

    const onTouchStart = (event: TouchEvent) => {
      touchYRef.current = event.touches[0]?.clientY ?? null
    }

    const onTouchMove = (event: TouchEvent) => {
      const currentY = event.touches[0]?.clientY
      if (currentY == null || touchYRef.current == null) return
      event.preventDefault()
      const deltaY = touchYRef.current - currentY
      const sens = deltaY > 0 ? 0.005 : 0.008
      syncProgress(progressRef.current + deltaY * sens)
      touchYRef.current = currentY
    }

    const onTouchEnd = () => {
      touchYRef.current = null
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd)

    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [syncProgress])

  const widthAdd = isMobile ? 650 : 1250
  const heightAdd = isMobile ? 200 : 400
  const titleTravel = isMobile ? 180 : 150

  const calculatedW = 300 + progress * widthAdd
  const calculatedH = 400 + progress * heightAdd
  const mediaW = Math.min(calculatedW, viewport.w * 0.95)
  const mediaH = Math.min(calculatedH, viewport.h * 0.85)
  const displayedMediaHeight = Math.min(calculatedH, viewport.h * 0.85)

  const bgOpacity = useTransform(progressMV, [0, 1], [1, 0])
  const bgScale = useTransform(progressMV, [0, 1], [1, 1.05])
  const videoOverlayOpacity = useTransform(progressMV, [0, 1], [0.42, 0.42 - 0.26])
  const titleLeftX = useTransform(progressMV, [0, 1], ['0vw', `-${titleTravel}vw`])
  const titleRightX = useTransform(progressMV, [0, 1], ['0vw', `${titleTravel}vw`])

  const showCta = progress >= 0.85
  const showIndicator = progress <= 0.16
  const indicatorTop = viewport.h / 2 + displayedMediaHeight / 2 + 34
  const linearSnap = { duration: 0.1, ease: 'linear' as const }

  return (
    <div
      className="w-full overflow-x-hidden overflow-y-hidden"
      style={{
        fontFamily: 'Arial, Helvetica, sans-serif',
        minHeight: '100dvh',
        height: '100dvh',
        background: '#000',
      }}
    >
      <section
        className="relative w-full overflow-hidden"
        style={{ minHeight: '100dvh', height: '100dvh' }}
      >
        <motion.div
          className="absolute inset-0 z-0 origin-center"
          style={{ opacity: bgOpacity, scale: bgScale }}
          transition={linearSnap}
        >
          <img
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
            }}
          />
          <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }} />
        </motion.div>

        <div
          className="pointer-events-none absolute inset-0 z-30 flex w-full flex-col items-center justify-center text-center"
          style={{
            gap: 8,
            paddingLeft: 16,
            paddingRight: 16,
            mixBlendMode: 'difference',
          }}
        >
          <motion.div
            className="w-full font-bold text-blue-100"
            style={{
              x: titleLeftX,
              fontSize: 'clamp(2.5rem, 6vw, 6rem)',
              lineHeight: 0.9,
              letterSpacing: '-0.06em',
              willChange: 'transform',
              textAlign: 'center',
            }}
            transition={linearSnap}
          >
            Smart
          </motion.div>
          <motion.div
            className="w-full font-bold text-blue-100"
            style={{
              x: titleRightX,
              fontSize: 'clamp(2.5rem, 6vw, 6rem)',
              lineHeight: 0.9,
              letterSpacing: '-0.06em',
              willChange: 'transform',
              textAlign: 'center',
            }}
            transition={linearSnap}
          >
            AgriTech
          </motion.div>
        </div>

        <div
          className="absolute z-20 overflow-hidden"
          style={{
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: mediaW,
            height: mediaH,
            maxWidth: '95vw',
            maxHeight: '85vh',
            borderRadius: 16,
            boxShadow: '0 30px 100px rgba(0, 0, 0, 0.42)',
            backgroundColor: 'transparent',
          }}
        >
          <video
            key={DISEASE_VIDEO}
            src={videoSrc}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            controls={false}
            disablePictureInPicture
            // @ts-expect-error React DOM attribute
            disableRemotePlayback
            onError={() => setVideoSrc(DISEASE_VIDEO_FALLBACK)}
            className="pointer-events-none h-full w-full object-cover"
            style={{ pointerEvents: 'none', objectFit: 'cover' }}
          />
          <motion.div
            className="pointer-events-none absolute inset-0 bg-black"
            style={{ opacity: videoOverlayOpacity }}
            transition={linearSnap}
          />
        </div>

        <motion.div
          className="absolute inset-0 z-50 flex items-center justify-center"
          style={{ pointerEvents: showCta ? 'auto' : 'none' }}
          initial={false}
          animate={showCta ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.7, ease: PREMIUM_EASE }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
            }}
          >
            <Link
              href="/login"
              className="transition-transform hover:scale-[1.03]"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: isMobile ? '16px 28px' : '18px 40px',
                borderRadius: 9999,
                background: '#ffffff',
                color: '#000000',
                fontSize: isMobile ? 15 : 17,
                fontWeight: 600,
                letterSpacing: '-0.01em',
                textDecoration: 'none',
                boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
              }}
            >
              Login
            </Link>
            <Link
              href="/register"
              className="transition-transform hover:scale-[1.03]"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: isMobile ? '16px 28px' : '18px 40px',
                borderRadius: 9999,
                background: 'transparent',
                color: '#ffffff',
                fontSize: isMobile ? 15 : 17,
                fontWeight: 600,
                letterSpacing: '-0.01em',
                textDecoration: 'none',
                border: '1.5px solid rgba(255,255,255,0.85)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
              }}
            >
              Register
            </Link>
          </div>
        </motion.div>

        <motion.div
          className="pointer-events-none absolute z-40"
          style={{ left: '50%', top: indicatorTop, x: '-50%' }}
          initial={false}
          animate={showIndicator ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <div className="flex flex-col items-center justify-center text-white" style={{ gap: 12 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.32em',
                textTransform: 'uppercase',
                textAlign: 'center',
                color: '#fff',
              }}
            >
              SCROLL
            </span>
            <div
              className="flex justify-center"
              style={{
                width: 28,
                height: 44,
                border: '1px solid rgba(255,255,255,0.5)',
                borderRadius: 9999,
                padding: 6,
              }}
            >
              <motion.div
                style={{ width: 6, height: 6, borderRadius: 9999, backgroundColor: '#fff' }}
                animate={{ y: [0, 20, 0], opacity: [0.35, 1, 0.35] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
