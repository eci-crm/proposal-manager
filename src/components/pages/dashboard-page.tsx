'use client'

import { useEffect, useState } from 'react'
import { Users, FileText, Trophy, DollarSign, Plus, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { format } from 'date-fns'
import { useNavStore } from '@/store/nav-store'

interface DashboardData {
  totalClients: number
  activeProposals: number
  wonProposals: number
  totalValue: number
  proposalsByStatus: { name: string; value: number; color: string }[]
  monthlyTargets: { month: string; target: number; actual: number }[]
  recentProposals: {
    id: string
    name: string
    clientName: string
    status: string
    value: number
    deadline: string | null
  }[]
}

const statusColors: Record<string, string> = {
  'In Process': 'bg-blue-500 text-white',
  Submitted: 'bg-yellow-500 text-white',
  Won: 'bg-emerald-500 text-white',
  Lost: 'bg-red-500 text-white',
}

function StatCard({
  title,
  value,
  icon,
  color,
  loading,
  prefix = '',
}: {
  title: string
  value: string | number
  icon: React.ReactNode
  color: string
  loading: boolean
  prefix?: string
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-2xl font-bold">
                {prefix}
                {typeof value === 'number' ? value.toLocaleString() : value}
              </p>
            )}
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavStore((s) => s.navigate)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => res.json())
      .then((d) => {
        setData(d.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Clients"
          value={data?.totalClients ?? 0}
          icon={<Users className="h-6 w-6 text-primary-foreground" />}
          color="bg-primary"
          loading={loading}
        />
        <StatCard
          title="Active Proposals"
          value={data?.activeProposals ?? 0}
          icon={<FileText className="h-6 w-6 text-white" />}
          color="bg-emerald-500"
          loading={loading}
        />
        <StatCard
          title="Won Proposals"
          value={data?.wonProposals ?? 0}
          icon={<Trophy className="h-6 w-6 text-white" />}
          color="bg-amber-500"
          loading={loading}
        />
        <StatCard
          title="Total Value"
          value={data?.totalValue ?? 0}
          icon={<DollarSign className="h-6 w-6 text-white" />}
          color="bg-emerald-600"
          loading={loading}
          prefix="$"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Proposals by Status</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[280px] w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={data?.proposalsByStatus || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {(data?.proposalsByStatus || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Targets</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[280px] w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={data?.monthlyTargets || []}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="target" fill="var(--chart-2)" radius={[4, 4, 0, 0]} name="Target ($)" />
                  <Bar dataKey="actual" fill="var(--chart-1)" radius={[4, 4, 0, 0]} name="Actual ($)" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Proposals + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Proposals</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="text-primary"
              onClick={() => navigate('proposals')}
            >
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden sm:table-cell">Client</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden md:table-cell">Value</TableHead>
                    <TableHead className="hidden lg:table-cell">Deadline</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(data?.recentProposals || []).length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        No proposals yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    data?.recentProposals.map((p) => (
                      <TableRow
                        key={p.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => navigate('proposal-detail', { id: p.id })}
                      >
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell className="hidden sm:table-cell">{p.clientName}</TableCell>
                        <TableCell>
                          <Badge className={statusColors[p.status] || ''}>{p.status}</Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          ${p.value.toLocaleString()}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          {p.deadline ? format(new Date(p.deadline), 'MMM d, yyyy') : '—'}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              className="w-full justify-start gap-2"
              onClick={() => navigate('proposal-form')}
            >
              <Plus className="h-4 w-4" />
              New Proposal
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={() => navigate('client-form')}
            >
              <Plus className="h-4 w-4" />
              New Client
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={() => navigate('team-member-form')}
            >
              <Plus className="h-4 w-4" />
              Add Team Member
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={() => navigate('chat')}
            >
              <FileText className="h-4 w-4" />
              AI Assistant
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
