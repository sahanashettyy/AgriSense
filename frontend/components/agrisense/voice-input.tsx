'use client'

import { useState, useEffect } from 'react'
import { Mic, MicOff } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { cn } from '@/lib/utils'

// Web Speech API language code mapping
const LOCALE_SPEECH_MAP: Record<string, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  mr: 'mr-IN',
}

interface VoiceInputProps {
  onTranscript: (text: string) => void
  disabled?: boolean
  className?: string
}

export function VoiceInput({ onTranscript, disabled = false, className }: VoiceInputProps) {
  const { locale } = useLanguage()
  const [isListening, setIsListening] = useState(false)
  const [supported, setSupported] = useState(true)
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const SpeechRecognition =
      (window as Window & { SpeechRecognition?: typeof SpeechRecognition }).SpeechRecognition ||
      (window as Window & { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition

    if (!SpeechRecognition) {
      setSupported(false)
      return
    }

    const rec = new SpeechRecognition()
    rec.continuous = false
    rec.interimResults = false
    rec.lang = LOCALE_SPEECH_MAP[locale] || 'en-IN'

    rec.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0]?.[0]?.transcript
      if (transcript) {
        onTranscript(transcript)
      }
      setIsListening(false)
    }

    rec.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.warn('[VoiceInput] Speech recognition error:', event.error)
      setIsListening(false)
    }

    rec.onend = () => {
      setIsListening(false)
    }

    setRecognition(rec)
  }, [locale, onTranscript])

  const toggleListening = () => {
    if (!recognition || disabled) return

    if (isListening) {
      recognition.stop()
      setIsListening(false)
    } else {
      try {
        recognition.lang = LOCALE_SPEECH_MAP[locale] || 'en-IN'
        recognition.start()
        setIsListening(true)
      } catch (err) {
        console.warn('[VoiceInput] Start error:', err)
      }
    }
  }

  if (!supported) return null

  return (
    <button
      type="button"
      onClick={toggleListening}
      disabled={disabled}
      title={isListening ? 'Stop listening' : `Voice Input (${LOCALE_SPEECH_MAP[locale] || 'en-IN'})`}
      className={cn(
        'relative grid size-9 shrink-0 place-items-center rounded-full transition-all disabled:opacity-40',
        isListening
          ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-500/30'
          : 'bg-secondary/80 text-foreground hover:bg-secondary hover:text-primary',
        className,
      )}
    >
      {isListening ? <MicOff className="size-4 animate-bounce" /> : <Mic className="size-4" />}
    </button>
  )
}
