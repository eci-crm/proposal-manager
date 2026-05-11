'use client'
import { create } from 'zustand'

export type Page =
  | 'login' | 'dashboard' | 'clients' | 'client-form' | 'client-detail'
  | 'proposals' | 'proposal-form' | 'proposal-detail'
  | 'team-members' | 'team-member-form'
  | 'services' | 'service-form'
  | 'thematic-areas' | 'thematic-area-form'
  | 'resources'
  | 'settings' | 'chat'

interface NavState {
  page: Page
  params: Record<string, string>
  navigate: (page: Page, params?: Record<string, string>) => void
}

export const useNavStore = create<NavState>((set) => ({
  page: 'login',
  params: {},
  navigate: (page, params = {}) => set({ page, params }),
}))
