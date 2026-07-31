'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Leaf, Loader2, ShieldCheck, Copy, Check } from 'lucide-react'
import {
  loginUser,
  registerUser,
  resendOtp,
  verifyOtp,
  type AuthRole,
  type OtpPayload,
} from '@/lib/api'
import { roleHome, useAuth } from '@/lib/auth-context'
import { cn } from '@/lib/utils'

type Mode = 'login' | 'register'

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter()
  const { setSession, isAuthenticated, user, loading: authLoading } = useAuth()

  const [role, setRole] = useState<AuthRole>('seller')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'details' | 'otp'>('details')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [otpMeta, setOtpMeta] = useState<OtpPayload | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      router.replace(roleHome(user.role))
    }
  }, [authLoading, isAuthenticated, user, router])

  async function copyOtp() {
    const code = otpMeta?.dev_otp || otp
    if (!code) return
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const el = document.createElement('textarea')
      el.value = code
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setInfo(null)
    setCopied(false)
    try {
      const cleaned = phone.replace(/\D/g, '').slice(-10)
      const data =
        mode === 'register'
          ? await registerUser({ name: name.trim(), phone: cleaned, role })
          : await loginUser({ phone: cleaned })

      setPhone(cleaned)
      setOtpMeta(data.otp)
      setInfo(data.message)
      setStep('otp')
      if (data.otp?.dev_otp) {
        setOtp(data.otp.dev_otp)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setBusy(false)
    }
  }

  async function confirmOtp(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const data = await verifyOtp({ phone, otp: otp.trim() })
      setSession(data.token, data.user)
      router.replace(roleHome(data.user.role))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed')
    } finally {
      setBusy(false)
    }
  }

  async function onResend() {
    setBusy(true)
    setError(null)
    setCopied(false)
    try {
      const data = await resendOtp({ phone })
      setOtpMeta(data.otp)
      setInfo(data.message)
      if (data.otp?.dev_otp) {
        setOtp(data.otp.dev_otp)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resend failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 20% 10%, rgba(74,140,90,0.28), transparent 55%), radial-gradient(ellipse 70% 50% at 90% 80%, rgba(45,90,60,0.22), transparent 50%), linear-gradient(165deg, #0b1210 0%, #122018 45%, #0d1612 100%)',
        }}
      />

      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
        <Link href="/" className="mb-8 flex items-center gap-2 self-center">
          <span className="grid size-10 place-items-center rounded-2xl bg-primary/20 ring-1 ring-primary/30">
            <Leaf className="size-5 text-primary" />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight">AgriSense</span>
        </Link>

        <div className="glass rounded-3xl p-6 sm:p-8">
          <h1 className="font-heading text-2xl font-bold">
            {mode === 'register' ? 'Create account' : 'Welcome back'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {step === 'details'
              ? mode === 'register'
                ? 'Choose buyer or seller, then verify with OTP on your phone.'
                : 'Enter your mobile number to receive a login OTP.'
              : `Enter the OTP sent to +91 ${phone}`}
          </p>

          {step === 'details' ? (
            <form onSubmit={requestOtp} className="mt-6 space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      I am a
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'seller' as const, label: 'Seller', desc: 'Farmer / producer' },
                          { id: 'buyer' as const, label: 'Buyer', desc: 'Customer / business' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setRole(opt.id)}
                          className={cn(
                            'rounded-2xl border px-3 py-3 text-left transition-colors',
                            role === opt.id
                              ? 'border-primary bg-primary/15 ring-1 ring-primary/30'
                              : 'border-border/60 bg-background/30 hover:border-primary/40',
                          )}
                        >
                          <p className="font-heading text-sm font-bold">{opt.label}</p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">{opt.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="block text-sm font-medium">
                    Full name
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-border/60 bg-background/50 px-3 py-2.5 outline-none ring-primary focus:ring-2"
                      placeholder="Your name"
                    />
                  </label>
                </>
              )}

              <label className="block text-sm font-medium">
                Mobile number
                <div className="mt-1.5 flex overflow-hidden rounded-xl border border-border/60 bg-background/50 focus-within:ring-2 focus-within:ring-primary">
                  <span className="grid place-items-center bg-secondary/50 px-3 text-sm text-muted-foreground">
                    +91
                  </span>
                  <input
                    required
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="w-full bg-transparent px-3 py-2.5 outline-none"
                    placeholder="10-digit number"
                  />
                </div>
              </label>

              {error && <p className="text-sm text-destructive">{error}</p>}
              {info && <p className="text-sm text-primary">{info}</p>}

              <button
                type="submit"
                disabled={busy || phone.length !== 10 || (mode === 'register' && name.trim().length < 2)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3 font-heading text-sm font-bold text-primary-foreground disabled:opacity-60"
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
                Send OTP
              </button>
            </form>
          ) : (
            <form onSubmit={confirmOtp} className="mt-6 space-y-4">
              <div className="relative rounded-3xl border-2 border-primary bg-gradient-to-br from-primary/25 via-primary/15 to-emerald-500/10 p-5 text-center shadow-[0_0_40px_-10px_rgba(74,140,90,0.6)] ring-1 ring-primary/40">
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-foreground">
                    Use This OTP Code
                  </span>
                </div>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Your verification code
                </p>
                <div className="mt-2 flex items-center justify-center gap-3">
                  <span className="font-mono text-4xl font-black tracking-[0.4em] text-white drop-shadow-[0_0_20px_rgba(74,140,90,0.5)]">
                    {otpMeta?.dev_otp || otp || '------'}
                  </span>
                  <button
                    type="button"
                    onClick={copyOtp}
                    disabled={!otpMeta?.dev_otp && !otp}
                    className={cn(
                      'grid size-11 shrink-0 place-items-center rounded-2xl border transition-all',
                      copied
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                        : 'border-primary/50 bg-background/50 text-primary hover:border-primary hover:bg-primary/20',
                      (!otpMeta?.dev_otp && !otp) && 'opacity-40 cursor-not-allowed',
                    )}
                    title={copied ? 'Copied!' : 'Copy OTP'}
                  >
                    {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
                  </button>
                </div>
                <p className="mt-3 text-[11px] font-medium text-muted-foreground">
                  {copied ? (
                    <span className="text-emerald-400 font-semibold">Code copied to clipboard!</span>
                  ) : (
                    <>Code auto-filled below • Click <span className="font-bold text-primary">copy icon</span> to copy</>
                  )}
                </p>
              </div>

              <label className="block text-sm font-medium">
                6-digit OTP
                <input
                  required
                  inputMode="numeric"
                  maxLength={8}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 8))}
                  className="mt-1.5 w-full rounded-xl border border-border/60 bg-background/50 px-3 py-3 tracking-[0.3em] outline-none ring-primary focus:ring-2 font-mono text-center font-black text-2xl"
                  placeholder="••••••"
                />
              </label>

              {otpMeta && !otpMeta.delivered && otpMeta.warning && (
                <p className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-xs text-amber-300">
                  ℹ️ SMS couldn't be sent: {otpMeta.warning}
                </p>
              )}

              {otpMeta && otpMeta.delivered && (
                <p className="rounded-xl bg-primary/10 border border-primary/30 px-3 py-2 text-xs text-primary">
                  ✓ SMS also sent to +91 {phone}. Use the code above.
                </p>
              )}

              {error && <p className="text-sm text-destructive">{error}</p>}
              {info && <p className="text-sm font-semibold text-primary">{info}</p>}

              <button
                type="submit"
                disabled={busy || otp.length < 4}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3 font-heading text-sm font-bold text-primary-foreground disabled:opacity-60"
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : null}
                Verify & continue
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep('details')
                    setOtp('')
                    setError(null)
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Change number
                </button>
                <button
                  type="button"
                  onClick={onResend}
                  disabled={busy}
                  className="font-semibold text-primary hover:underline disabled:opacity-50"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === 'register' ? (
              <>
                Already have an account?{' '}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  Log in
                </Link>
              </>
            ) : (
              <>
                New here?{' '}
                <Link href="/register" className="font-semibold text-primary hover:underline">
                  Register
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
