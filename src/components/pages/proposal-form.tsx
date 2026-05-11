'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { ArrowLeft, Loader2, Plus, X } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useNavStore } from '@/store/nav-store'

interface Service {
  id: string
  name: string
  color: string
}

interface ThematicArea {
  id: string
  name: string
  color: string
}

interface ClientOption {
  id: string
  name: string
}

interface TeamMemberOption {
  id: string
  name: string
}

export default function ProposalFormPage({ params }: { params: Record<string, string> }) {
  const isEditing = !!params.id
  const navigate = useNavStore((s) => s.navigate)

  const [name, setName] = useState('')
  const [rfpNumber, setRfpNumber] = useState('')
  const [clientId, setClientId] = useState('')
  const [value, setValue] = useState('')
  const [status, setStatus] = useState('In Process')
  const [deadline, setDeadline] = useState('')
  const [submissionDate, setSubmissionDate] = useState('')
  const [remarks, setRemarks] = useState('')
  const [focalPerson, setFocalPerson] = useState('')
  const [winningChances, setWinningChances] = useState('')
  const [followUpDate, setFollowUpDate] = useState('')
  const [assignedMemberId, setAssignedMemberId] = useState('')
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [selectedThematicAreas, setSelectedThematicAreas] = useState<string[]>([])

  const [clients, setClients] = useState<ClientOption[]>([])
  const [teamMembers, setTeamMembers] = useState<TeamMemberOption[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [thematicAreas, setThematicAreas] = useState<ThematicArea[]>([])

  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(isEditing)

  useEffect(() => {
    Promise.all([
      fetch('/api/clients').then((r) => r.json()),
      fetch('/api/team-members').then((r) => r.json()),
      fetch('/api/services').then((r) => r.json()),
      fetch('/api/thematic-areas').then((r) => r.json()),
    ]).then(([c, t, s, ta]) => {
      setClients(c.data || [])
      setTeamMembers(t.data || [])
      setServices(s.data || [])
      setThematicAreas(ta.data || [])
    })
  }, [])

  useEffect(() => {
    if (!isEditing) return
    fetch(`/api/proposals/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.data) {
          const p = d.data
          setName(p.name || '')
          setRfpNumber(p.rfpNumber || '')
          setClientId(p.clientId || '')
          setValue(p.value?.toString() || '0')
          setStatus(p.status || 'In Process')
          setDeadline(p.deadline ? p.deadline.split('T')[0] : '')
          setSubmissionDate(p.submissionDate ? p.submissionDate.split('T')[0] : '')
          setRemarks(p.remarks || '')
          setFocalPerson(p.focalPerson || '')
          setWinningChances(p.winningChances || '')
          setFollowUpDate(p.followUpDate ? p.followUpDate.split('T')[0] : '')
          setAssignedMemberId(p.assignedMemberId || '')
          setSelectedServices((p.ProposalService || []).map((ps: any) => ps.serviceId))
          setSelectedThematicAreas((p.ProposalThematicArea || []).map((pta: any) => pta.thematicAreaId))
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [params.id, isEditing])

  const toggleService = (id: string) => {
    setSelectedServices((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])
  }

  const toggleThematicArea = (id: string) => {
    setSelectedThematicAreas((prev) => prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { toast.error('Proposal name is required'); return }
    if (!clientId) { toast.error('Please select a client'); return }

    setSaving(true)
    try {
      const body = {
        name: name.trim(),
        rfpNumber: rfpNumber.trim(),
        clientId,
        value: parseFloat(value) || 0,
        status,
        deadline: deadline || null,
        submissionDate: submissionDate || null,
        remarks: remarks.trim(),
        focalPerson: focalPerson.trim(),
        winningChances: winningChances.trim(),
        followUpDate: followUpDate || null,
        assignedMemberId: assignedMemberId || null,
        serviceIds: selectedServices,
        thematicAreaIds: selectedThematicAreas,
      }
      const url = isEditing ? `/api/proposals/${params.id}` : '/api/proposals'
      const method = isEditing ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (res.ok) {
        toast.success(isEditing ? 'Proposal updated' : 'Proposal created')
        navigate('proposals')
      } else {
        toast.error('Failed to save proposal')
      }
    } catch {
      toast.error('Failed to save proposal')
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-48" />)}</div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('proposals')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-2xl font-bold">{isEditing ? 'Edit Proposal' : 'New Proposal'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="prop-name">Name *</Label>
              <Input id="prop-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Proposal name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rfp">RFP Number</Label>
              <Input id="rfp" value={rfpNumber} onChange={(e) => setRfpNumber(e.target.value)} placeholder="RFP-2025-001" />
            </div>
            <div className="space-y-2">
              <Label>Client *</Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger>
                <SelectContent>
                  {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="value">Value ($)</Label>
              <Input id="value" type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="0" />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="In Process">In Process</SelectItem>
                  <SelectItem value="Submitted">Submitted</SelectItem>
                  <SelectItem value="Won">Won</SelectItem>
                  <SelectItem value="Lost">Lost</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline</Label>
              <Input id="deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="submission">Submission Date</Label>
              <Input id="submission" type="date" value={submissionDate} onChange={(e) => setSubmissionDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Assigned Team Member</Label>
              <Select value={assignedMemberId} onValueChange={setAssignedMemberId}>
                <SelectTrigger><SelectValue placeholder="Select member" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Unassigned</SelectItem>
                  {teamMembers.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea id="remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Additional notes..." rows={3} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="focal">Focal Person</Label>
              <Input id="focal" value={focalPerson} onChange={(e) => setFocalPerson(e.target.value)} placeholder="Contact person" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="chances">Winning Chances</Label>
              <Select value={winningChances} onValueChange={setWinningChances}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not assessed</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="followup">Follow-up Date</Label>
              <Input id="followup" type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Services</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {services.length === 0 ? (
                <p className="text-sm text-muted-foreground">No services available. Add services first.</p>
              ) : (
                services.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={selectedServices.includes(s.id)}
                      onCheckedChange={() => toggleService(s.id)}
                    />
                    <span className="text-sm">{s.name}</span>
                  </label>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Thematic Areas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {thematicAreas.length === 0 ? (
                <p className="text-sm text-muted-foreground">No thematic areas available. Add them first.</p>
              ) : (
                thematicAreas.map((ta) => (
                  <label key={ta.id} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={selectedThematicAreas.includes(ta.id)}
                      onCheckedChange={() => toggleThematicArea(ta.id)}
                    />
                    <span className="text-sm">{ta.name}</span>
                  </label>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? 'Update Proposal' : 'Create Proposal'}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate('proposals')}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
