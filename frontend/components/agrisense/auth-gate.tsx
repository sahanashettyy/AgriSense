'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'

export function AuthGate({
  children,
  allowRoles,
}: {
  children: React.ReactNode
  allowRoles?: Array<'buyer' | 'seller'>
}) {
  const { loading, isAuthenticated, user, homePath } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (loading) return
    if (!isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
      return
    }
    if (allowRoles && user && !allowRoles.includes(user.role)) {
      router.replace(homePath)
    }
  }, [loading, isAuthenticated, user, allowRoles, router, pathname, homePath])

  if (loading || !isAuthenticated) {
    return (
      <div className="grid min-h-[50vh] place-items-center text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <Loader2 className="size-4 animate-spin" />
          Checking login…
        </span>
      </div>
    )
  }

  if (allowRoles && user && !allowRoles.includes(user.role)) {
    return null
  }

  return <>{children}</>
}
