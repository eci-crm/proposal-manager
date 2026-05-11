'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Loader2, Building2, FileText, Bell } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'

interface AppSettings {
  companyName: string
  companyAddress: string
  companyPhone: string
  companyEmail: string
  defaultWinningChances: string
  defaultRemarksTemplate: string
  notifyNewProposal: boolean
  notifyDeadlineApproaching: boolean
  notifyStatusChange: boolean
}

const defaultSettings: AppSettings = {
  companyName: '',
  companyAddress: '',
  companyPhone: '',
  companyEmail: '',
  defaultWinningChances: 'High,Medium,Low',
  defaultRemarksTemplate: '',
  notifyNewProposal: true,
  notifyDeadlineApproaching: true,
  notifyStatusChange: true,
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.data && typeof d.data === 'object') {
          setSettings({ ...defaultSettings, ...d.data })
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const update = (key: keyof AppSettings, value: string | boolean) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings }),
      })
      if (res.ok) {
        toast.success('Settings saved successfully')
      } else {
        toast.error('Failed to save settings')
      }
    } catch {
      toast.error('Failed to save settings')
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        <div className="grid gap-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-64" />)}</div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold">Settings</h2>
        <p className="text-muted-foreground text-sm">Configure your application preferences</p>
      </div>

      {/* Company Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="h-4 w-4" /> Company Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="company-name">Company Name</Label>
            <Input
              id="company-name"
              value={settings.companyName}
              onChange={(e) => update('companyName', e.target.value)}
              placeholder="Your company name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company-address">Address</Label>
            <Input
              id="company-address"
              value={settings.companyAddress}
              onChange={(e) => update('companyAddress', e.target.value)}
              placeholder="Company address"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company-phone">Phone</Label>
              <Input
                id="company-phone"
                value={settings.companyPhone}
                onChange={(e) => update('companyPhone', e.target.value)}
                placeholder="+1 (555) 000-0000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-email">Email</Label>
              <Input
                id="company-email"
                type="email"
                value={settings.companyEmail}
                onChange={(e) => update('companyEmail', e.target.value)}
                placeholder="info@company.com"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Proposal Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="h-4 w-4" /> Proposal Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="winning-chances">Default Winning Chances Options</Label>
            <Input
              id="winning-chances"
              value={settings.defaultWinningChances}
              onChange={(e) => update('defaultWinningChances', e.target.value)}
              placeholder="High,Medium,Low"
            />
            <p className="text-xs text-muted-foreground">Comma-separated list of options</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="remarks-template">Default Remarks Template</Label>
            <Textarea
              id="remarks-template"
              value={settings.defaultRemarksTemplate}
              onChange={(e) => update('defaultRemarksTemplate', e.target.value)}
              placeholder="Default template for proposal remarks..."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="h-4 w-4" /> Notification Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">New Proposal Notification</p>
              <p className="text-xs text-muted-foreground">Get notified when a new proposal is created</p>
            </div>
            <Switch
              checked={settings.notifyNewProposal}
              onCheckedChange={(v) => update('notifyNewProposal', v)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Deadline Approaching</p>
              <p className="text-xs text-muted-foreground">Alert when proposal deadline is near</p>
            </div>
            <Switch
              checked={settings.notifyDeadlineApproaching}
              onCheckedChange={(v) => update('notifyDeadlineApproaching', v)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Status Change Notification</p>
              <p className="text-xs text-muted-foreground">Get notified when proposal status changes</p>
            </div>
            <Switch
              checked={settings.notifyStatusChange}
              onCheckedChange={(v) => update('notifyStatusChange', v)}
            />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} size="lg">
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Settings
      </Button>
    </div>
  )
}
