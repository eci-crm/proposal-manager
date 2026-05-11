'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { format } from 'date-fns'
import { useNavStore } from '@/store/nav-store'

const statusColors: Record<string, string> = {
  'In Process': 'bg-blue-500 text-white',
  Submitted: 'bg-yellow-500 text-white',
  Won: 'bg-emerald-500 text-white',
  Lost: 'bg-red-500 text-white',
}

interface ClientDetail {
  id: string
  name: string
  address: string
  status: string
  createdAt: string
  Proposal: {
    id: string
    name: string
    status: string
    value: number
    deadline: string | null
    createdAt: string
  }[]
}

export default function ClientDetailPage({ params }: { params: Record<string, string> }) {
  const [data, setData] = useState<ClientDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavStore((s) => s.navigate)

  useEffect(() => {
    if (!params.id) return
    fetch(`/api/clients/${params.id}`)
      .then((r) => r.json())
      .then((d) => { setData(d.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [params.id])

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Client not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('clients')}>
          Back to Clients
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('clients')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold">{data.name}</h2>
          <p className="text-muted-foreground text-sm">{data.address || 'No address provided'}</p>
        </div>
        <Badge variant={data.status === 'Active' ? 'default' : 'secondary'} className="ml-auto">
          {data.status}
        </Badge>
        <Button
          variant="outline"
          onClick={() => navigate('client-form', { id: data.id })}
        >
          Edit
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Status</p>
            <p className="text-lg font-semibold">{data.status}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Proposals</p>
            <p className="text-lg font-semibold">{data.Proposal.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Created</p>
            <p className="text-lg font-semibold">{format(new Date(data.createdAt), 'MMM d, yyyy')}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Proposals</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Value</TableHead>
                <TableHead className="hidden md:table-cell">Deadline</TableHead>
                <TableHead className="hidden lg:table-cell">Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.Proposal.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No proposals for this client
                  </TableCell>
                </TableRow>
              ) : (
                data.Proposal.map((p) => (
                  <TableRow
                    key={p.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => navigate('proposal-detail', { id: p.id } as Record<string, string>)}
                  >
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>
                      <Badge className={statusColors[p.status] || ''}>{p.status}</Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">${p.value.toLocaleString()}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {p.deadline ? format(new Date(p.deadline), 'MMM d, yyyy') : '—'}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {format(new Date(p.createdAt), 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
