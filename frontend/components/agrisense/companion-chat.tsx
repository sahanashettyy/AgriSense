'use client'

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { Bot, Send, Sparkles, X, MessageCircle, Loader2 } from 'lucide-react'
import { type ChatMessage } from '@/lib/agrisense-data'
import { postChatbot } from '@/lib/api'
import { useFarm } from '@/lib/farm-context'
import { useLanguage } from '@/lib/language-context'
import { cn } from '@/lib/utils'
import { VoiceInput } from '@/components/agrisense/voice-input'

export function CompanionChat({ embedded = false }: { embedded?: boolean }) {
  const { t, getInitialMessage, getQuickPrompts } = useLanguage()
  const { cropId, regionLabel } = useFarm()
  const [open, setOpen] = useState(embedded)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMessages([{ id: 'm1', role: 'assistant', text: getInitialMessage() }])
  }, [getInitialMessage])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, open])

  async function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || sending) return
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setSending(true)

    try {
      // Prefer crop mentioned in the message; don't force unrelated default crop
      const data = await postChatbot(trimmed, {
        region: regionLabel,
        ...(cropId ? { crop: cropId } : {}),
      })
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: 'Could not reach AgriSense AI. Check that the backend is running on port 5000, then try again.',
        },
      ])
    } finally {
      setSending(false)
    }
  }

  const quickPrompts = getQuickPrompts()

  if (embedded) {
    return (
      <div className="glass-strong flex h-[calc(100vh-12rem)] flex-col overflow-hidden rounded-3xl">
        <ChatHeader onClose={undefined} />
        <ChatBody scrollRef={scrollRef} messages={messages} sending={sending} />
        <QuickPrompts prompts={quickPrompts} onSend={send} />
        <ChatInput
          input={input}
          setInput={setInput}
          onSend={send}
          placeholder={t('askPlaceholder')}
          disabled={sending}
        />
      </div>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'fixed bottom-5 right-5 z-50 flex h-14 items-center gap-2 rounded-full bg-primary px-5 text-primary-foreground shadow-xl shadow-primary/20 transition-transform hover:scale-105 sm:bottom-6 sm:right-6',
          open && 'scale-0 opacity-0',
        )}
        aria-label="Open AgriSense Companion"
      >
        <MessageCircle className="size-5" />
        <span className="font-heading text-sm font-semibold">{t('companion')}</span>
      </button>

      <div
        className={cn(
          'glass-strong fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm origin-bottom-right flex-col overflow-hidden rounded-3xl transition-all sm:bottom-6 sm:right-6',
          open ? 'h-[32rem] scale-100 opacity-100' : 'pointer-events-none h-0 scale-90 opacity-0',
        )}
      >
        <ChatHeader onClose={() => setOpen(false)} />
        <ChatBody scrollRef={scrollRef} messages={messages} sending={sending} />
        <QuickPrompts prompts={quickPrompts} onSend={send} />
        <ChatInput
          input={input}
          setInput={setInput}
          onSend={send}
          placeholder={t('askPlaceholder')}
          disabled={sending}
        />
      </div>
    </>
  )
}

function ChatHeader({ onClose }: { onClose?: () => void }) {
  const { t } = useLanguage()
  return (
    <div className="flex items-center justify-between border-b border-border bg-primary/10 px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-full bg-primary/20 ring-1 ring-primary/30">
          <Bot className="size-5 text-primary" />
        </span>
        <div className="leading-tight">
          <p className="flex items-center gap-1 font-heading text-sm font-bold">
            {t('companionTitle')}
            <Sparkles className="size-3.5 text-primary" />
          </p>
          <p className="text-[11px] text-muted-foreground">{t('companionOnline')}</p>
        </div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="grid size-8 place-items-center rounded-full hover:bg-background/40"
          aria-label="Close chat"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}

function ChatBody({
  scrollRef,
  messages,
  sending,
}: {
  scrollRef: React.RefObject<HTMLDivElement | null>
  messages: ChatMessage[]
  sending: boolean
}) {
  return (
    <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
      {messages.map((m) => (
        <div key={m.id} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
          <div
            className={cn(
              'max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed',
              m.role === 'user'
                ? 'rounded-br-sm bg-primary text-primary-foreground'
                : 'rounded-bl-sm bg-secondary/70 text-foreground',
            )}
          >
            {m.text}
          </div>
        </div>
      ))}
      {sending && (
        <div className="flex justify-start">
          <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-secondary/70 px-3.5 py-2 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" />
            Thinking…
          </div>
        </div>
      )}
    </div>
  )
}

function QuickPrompts({ prompts, onSend }: { prompts: string[]; onSend: (text: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5 px-4 pb-2">
      {prompts.map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => onSend(q)}
          className="rounded-full bg-primary/10 px-3 py-1.5 text-[11px] font-medium text-primary ring-1 ring-primary/20 transition-colors hover:bg-primary/20"
        >
          {q}
        </button>
      ))}
    </div>
  )
}

function ChatInput({
  input,
  setInput,
  onSend,
  placeholder,
  disabled,
}: {
  input: string
  setInput: Dispatch<SetStateAction<string>>
  onSend: (text: string) => void
  placeholder: string
  disabled?: boolean
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSend(input)
      }}
      className="flex items-center gap-2 border-t border-border p-3"
    >
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
            e.preventDefault()
            onSend(input)
          }
        }}
        placeholder={placeholder}
        disabled={disabled}
        className="h-9 flex-1 rounded-full bg-background/50 px-4 text-sm outline-none ring-1 ring-border placeholder:text-muted-foreground focus:ring-primary/40"
      />
      <VoiceInput
        disabled={disabled}
        onTranscript={(spokenText) => {
          setInput((prev) => (prev ? `${prev} ${spokenText}` : spokenText))
        }}
      />
      <button
        type="submit"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 disabled:opacity-40"
        disabled={!input.trim() || disabled}
        aria-label="Send message"
      >
        <Send className="size-4" />
      </button>
    </form>
  )
}
