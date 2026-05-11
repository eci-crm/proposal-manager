'use client'

import { useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Users,
  FileText,
  UserCog,
  Wrench,
  FolderOpen,
  Settings,
  MessageSquare,
  Menu,
  X,
  LogOut,
  Bell,
  ChevronLeft,
  FileTextIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useNavStore, type Page } from '@/store/nav-store'
import { useAuthStore } from '@/store/auth-store'
import { cn } from '@/lib/utils'

const navItems: { page: Page; label: string; icon: ReactNode }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
  { page: 'clients', label: 'Clients', icon: <Users className="h-5 w-5" /> },
  { page: 'proposals', label: 'Proposals', icon: <FileText className="h-5 w-5" /> },
  { page: 'team-members', label: 'Team Members', icon: <UserCog className="h-5 w-5" /> },
  { page: 'services', label: 'Services', icon: <Wrench className="h-5 w-5" /> },
  { page: 'resources', label: 'Resources', icon: <FolderOpen className="h-5 w-5" /> },
  { page: 'settings', label: 'Settings', icon: <Settings className="h-5 w-5" /> },
  { page: 'chat', label: 'AI Chat', icon: <MessageSquare className="h-5 w-5" /> },
]

const pageTitles: Record<Page, string> = {
  login: '',
  dashboard: 'Dashboard',
  clients: 'Clients',
  'client-form': 'Client Form',
  'client-detail': 'Client Detail',
  proposals: 'Proposals',
  'proposal-form': 'Proposal Form',
  'proposal-detail': 'Proposal Detail',
  'team-members': 'Team Members',
  'team-member-form': 'Team Member Form',
  services: 'Services',
  'service-form': 'Service Form',
  'thematic-areas': 'Thematic Areas',
  'thematic-area-form': 'Thematic Area Form',
  resources: 'Resources',
  settings: 'Settings',
  chat: 'AI Assistant',
}

function SidebarContent({
  collapsed,
  currentPage,
  onNavigate,
  onClose,
}: {
  collapsed: boolean
  currentPage: Page
  onNavigate: (page: Page) => void
  onClose?: () => void
}) {
  return (
    <div className="flex flex-col h-full">
      <div className={cn(
        'flex items-center h-16 border-b px-4 shrink-0',
        collapsed ? 'justify-center' : 'gap-3'
      )}>
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shrink-0">
          <FileTextIcon className="h-5 w-5 text-primary-foreground" />
        </div>
        {!collapsed && (
          <span className="text-lg font-bold tracking-tight">Proposal Manager</span>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = currentPage === item.page
          return (
            <button
              key={item.page}
              onClick={() => {
                onNavigate(item.page)
                onClose?.()
              }}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors w-full text-left',
                collapsed && 'justify-center px-2',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
              title={collapsed ? item.label : undefined}
            >
              {item.icon}
              {!collapsed && item.label}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

interface AppShellProps {
  children: ReactNode
}

export default function AppShell({ children }: AppShellProps) {
  const { page, navigate } = useNavStore()
  const { user, logout } = useAuthStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('login')
  }

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile overlay sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] bg-card border-r shadow-xl lg:hidden"
            >
              <SidebarContent
                collapsed={false}
                currentPage={page}
                onNavigate={(p) => navigate(p)}
                onClose={() => setMobileOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col border-r bg-card transition-all duration-300 shrink-0',
          collapsed ? 'w-[68px]' : 'w-[260px]'
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          currentPage={page}
          onNavigate={(p) => navigate(p)}
        />
        <div className="border-t p-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center"
          >
            <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
          </Button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Header */}
        <header className="h-16 border-b bg-card/80 backdrop-blur-sm flex items-center justify-between px-4 lg:px-6 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <h1 className="text-lg font-semibold">{pageTitles[page] || 'Dashboard'}</h1>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 px-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs font-semibold bg-primary text-primary-foreground">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline text-sm font-medium max-w-[120px] truncate">
                    {user?.name || 'User'}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user?.name || 'User'}</p>
                    <p className="text-xs text-muted-foreground">{user?.email || ''}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('settings')}>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="border-t px-4 lg:px-6 py-3 text-center text-xs text-muted-foreground shrink-0">
          © 2025 Proposal Manager
        </footer>
      </div>
    </div>
  )
}
