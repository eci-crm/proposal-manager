'use client'

import { useNavStore, type Page } from '@/store/nav-store'
import { useAuthStore } from '@/store/auth-store'
import LoginPage from '@/components/pages/login-page'
import AppShell from '@/components/layout/app-shell'
import DashboardPage from '@/components/pages/dashboard-page'
import ClientsPage from '@/components/pages/clients-page'
import ClientFormPage from '@/components/pages/client-form'
import ClientDetailPage from '@/components/pages/client-detail'
import ProposalsPage from '@/components/pages/proposals-page'
import ProposalFormPage from '@/components/pages/proposal-form'
import ProposalDetailPage from '@/components/pages/proposal-detail'
import TeamMembersPage from '@/components/pages/team-members-page'
import TeamMemberFormPage from '@/components/pages/team-member-form'
import ServicesPage from '@/components/pages/services-page'
import ThematicAreasPage from '@/components/pages/thematic-areas-page'
import ResourcesPage from '@/components/pages/resources-page'
import SettingsPage from '@/components/pages/settings-page'
import ChatPage from '@/components/pages/chat-page'

const pages: Record<Page, React.ComponentType<{ params: Record<string, string> }>> = {
  dashboard: DashboardPage,
  clients: ClientsPage,
  'client-form': ClientFormPage,
  'client-detail': ClientDetailPage,
  proposals: ProposalsPage,
  'proposal-form': ProposalFormPage,
  'proposal-detail': ProposalDetailPage,
  'team-members': TeamMembersPage,
  'team-member-form': TeamMemberFormPage,
  services: ServicesPage,
  'thematic-areas': ThematicAreasPage,
  resources: ResourcesPage,
  settings: SettingsPage,
  chat: ChatPage,
  login: LoginPage,
  'service-form': () => null,
  'thematic-area-form': () => null,
}

export default function PageRouter() {
  const { page, params } = useNavStore()
  const { isAuthenticated } = useAuthStore()

  if (!isAuthenticated) return <LoginPage />

  const PageComponent = pages[page] || DashboardPage
  return <AppShell><PageComponent params={params} /></AppShell>
}
