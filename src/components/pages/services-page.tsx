'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Wrench, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useNavStore } from '@/store/nav-store'

interface Service {
  id: string
  name: string
  color: string
  sortOrder: number
  _count: { ProposalService: number }
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [color, setColor] = useState('#10b981')
  const [sortOrder, setSortOrder] = useState('0')
  const [saving, setSaving] = useState(false)

  const loadServices = () => {
    fetch('/api/services')
      .then((r) => r.json())
      .then((d) => { setServices(d.data || []); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { loadServices() }, [])

  const openCreate = () => {
    setEditId(null)
    setName('')
    setColor('#10b981')
    setSortOrder('0')
    setDialogOpen(true)
  }

  const openEdit = (s: Service) => {
    setEditId(s.id)
    setName(s.name)
    setColor(s.color)
    setSortOrder(s.sortOrder.toString())
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!name.trim()) { toast.error('Service name is required'); return }
    setSaving(true)
    try {
      const url = editId ? `/api/services/${editId}` : '/api/services'
      const method = editId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), color, sortOrder: parseInt(sortOrder) || 0 }),
      })
      if (res.ok) {
        toast.success(editId ? 'Service updated' : 'Service created')
        setDialogOpen(false)
        setLoading(true)
        loadServices()
      } else {
        toast.error('Failed to save service')
      }
    } catch {
      toast.error('Failed to save service')
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      const res = await fetch(`/api/services/${deleteId}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Service deleted')
        setLoading(true)
        loadServices()
      } else {
        toast.error('Failed to delete service')
      }
    } catch {
      toast.error('Failed to delete service')
    }
    setDeleteId(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Services</h2>
          <p className="text-muted-foreground text-sm">Manage your service offerings</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" /> Add Service
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
      ) : services.length === 0 ? (
        <div className="text-center py-12">
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <Wrench className="h-10 w-10 opacity-40" />
            <p>No services yet</p>
            <Button variant="outline" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" /> Add your first service
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((s, index) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
            >
              <Card className="group hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg shrink-0"
                        style={{ backgroundColor: s.color }}
                      />
                      <div>
                        <h3 className="font-semibold text-sm">{s.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {s._count?.ProposalService ?? 0} proposal{(s._count?.ProposalService ?? 0) !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(s)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(s.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Service' : 'Add Service'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="service-name">Name *</Label>
              <Input id="service-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Service name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="service-color">Color</Label>
              <div className="flex items-center gap-3">
                <input
                  id="service-color"
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-10 w-14 rounded border cursor-pointer"
                />
                <Input value={color} onChange={(e) => setColor(e.target.value)} className="flex-1" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="service-sort">Sort Order</Label>
              <Input id="service-sort" type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : editId ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Service</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Linked proposals will lose this service association.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
