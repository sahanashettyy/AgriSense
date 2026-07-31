import { DashboardShell } from '@/components/agrisense/dashboard-shell'
import { AuthGate } from '@/components/agrisense/auth-gate'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate allowRoles={['seller']}>
      <DashboardShell>{children}</DashboardShell>
    </AuthGate>
  )
}
