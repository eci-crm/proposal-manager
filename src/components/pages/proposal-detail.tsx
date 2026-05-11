'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, Calendar, DollarSign, User, Building2, Target, Clock, MessageSquare } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { format } from 'date-fns'
import { useNavStore } from '@/store/nav-store'

const statusColors: Record<string, string> = {
  'In Process': 'bg-blue-500 text-white',
  Submitted: 'bg-yellow-500 text-white',
  Won: 'bg-emerald-500 text-white',
  Lost: 'bg-red-500 text-white',
}

interface ProposalDetail {
  id: string
  name: string
  rfpNumber: string
  status: string
  value: number
  remarks: string
  focalPerson: string
  winningChances: string
  deadline: string | null
  submissionDate: string | null
  followUpDate: string | null
  createdAt: string
  updatedAt: string
  Client: { id: string; name: string }
  TeamMember: { id: string; name: string } | null
  ProposalService: { Service: { id: string; name: string; color: string } }[]
  ProposalThematicArea: { ThematicArea: { id: string; name: string; color: string } }[]
}

export default function ProposalDetailPage({ params }: { params: Record<string, string> }) {
  const [data, setData] = useState<ProposalDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavStore((s) => s.navigate)

  useEffect(() => {
    if (!params.id) return
    fetch(`/api/proposals/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.data) {
          setData({
            ...d.data,
          })
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [params.id])

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Proposal not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('proposals')}>Back to Proposals</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('proposals')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-2xl font-bold">{data.name}</h2>
            <Badge className={statusColors[data.status] || ''}>{data.status}</Badge>
          </div>
          {data.rfpNumber && (
            <p className="text-muted-foreground text-sm">RFP #{data.rfpNumber}</p>
          )}
        </div>
        <Button onClick={() => navigate('proposal-form', { id: data.id })}>
          Edit Proposal
        </Button>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Client</p>
              <p className="font-medium text-sm">{data.Client?.name || '—'}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <User className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Assigned To</p>
              <p className="font-medium text-sm">{data.TeamMember?.name || 'Unassigned'}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Value</p>
              <p className="font-medium text-sm">${data.value.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Target className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Winning Chances</p>
              <p className="font-medium text-sm">{data.winningChances || 'Not assessed'}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4" /> Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Deadline</span>
              <span className="text-sm font-medium">{data.deadline ? format(new Date(data.deadline), 'MMM d, yyyy') : '—'}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Submission Date</span>
              <span className="text-sm font-medium">{data.submissionDate ? format(new Date(data.submissionDate), 'MMM d, yyyy') : '—'}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Follow-up Date</span>
              <span className="text-sm font-medium">{data.followUpDate ? format(new Date(data.followUpDate), 'MMM d, yyyy') : '—'}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Focal Person</span>
              <span className="text-sm font-medium">{data.focalPerson || '—'}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="h-4 w-4" /> Remarks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{data.remarks || 'No remarks added.'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Services & Thematic Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Services</CardTitle>
          </CardHeader>
          <CardContent>
            {data.ProposalService.length === 0 ? (
              <p className="text-sm text-muted-foreground">No services linked.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {data.ProposalService.map((ps) => {
                  const s = ps.Service
                  return (
                    <Badge
                      key={s.id}
                      variant="outline"
                      className="gap-1.5 py-1"
                      style={{ borderColor: s.color, color: s.color }}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </Badge>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Thematic Areas</CardTitle>
          </CardHeader>
          <CardContent>
            {data.ProposalThematicArea.length === 0 ? (
              <p className="text-sm text-muted-foreground">No thematic areas linked.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {data.ProposalThematicArea.map((pta) => {
                  const ta = pta.ThematicArea
                  return (
                    <Badge
                      key={ta.id}
                      variant="outline"
                      className="gap-1.5 py-1"
                      style={{ borderColor: ta.color, color: ta.color }}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ta.color }} />
                      {ta.name}
                    </Badge>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>


    </div>
  )
}
