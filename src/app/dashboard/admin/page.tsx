"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  Shield, Search, Filter, ChevronDown, Plus, Eye, Clock, CheckCircle, AlertCircle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"

type Report = {
  id: string
  trackingToken: string
  category: string
  status: "PENDING" | "INVESTIGATING" | "RESOLVED"
  isAnonymous: boolean
  location: string
  createdAt: string
  updatedAt: string
}

type InvestigationLog = {
  id: string
  notes: string | null
  actionTaken: string
  createdAt: string
}

type User = { id: string; email: string; role: string } | null

const STATUS_BADGE: Record<string, "pending" | "investigating" | "resolved"> = {
  PENDING: "pending",
  INVESTIGATING: "investigating",
  RESOLVED: "resolved",
}

export default function AdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User>(null)
  const [reports, setReports] = useState<Report[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState("")
  const [filterCategory, setFilterCategory] = useState("")
  const [page, setPage] = useState(1)
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [reportDetail, setReportDetail] = useState<{ report: any; investigations: InvestigationLog[] } | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [newStatus, setNewStatus] = useState("")
  const [newAction, setNewAction] = useState("")
  const [newNotes, setNewNotes] = useState("")
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem("auth_user")
    if (!stored) { router.push("/login"); return }
    const u = JSON.parse(stored)
    if (u.role === "STUDENT") { router.push("/"); return }
    setUser(u)
  }, [router])

  const fetchReports = useCallback(async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("auth_token")
      const params = new URLSearchParams()
      if (filterStatus) params.set("status", filterStatus)
      if (filterCategory) params.set("category", filterCategory)
      params.set("page", String(page))
      const res = await fetch(`/api/reports?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.status === 401) { router.push("/login"); return }
      const data = await res.json()
      setReports(data.reports)
      setTotal(data.total)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [filterStatus, filterCategory, page, router])

  useEffect(() => { if (user) fetchReports() }, [user, fetchReports])

  async function openDetail(report: Report) {
    setSelectedReport(report)
    setDetailOpen(true)
    setNewStatus(report.status)
    setNewAction("")
    setNewNotes("")
    try {
      const token = localStorage.getItem("auth_token")
      const res = await fetch(`/api/reports/${report.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      setReportDetail(data)
    } catch {
      setReportDetail(null)
    }
  }

  async function handleStatusChange() {
    if (!selectedReport || !newStatus || newStatus === selectedReport.status) return
    setActionLoading(true)
    try {
      const token = localStorage.getItem("auth_token")
      const res = await fetch(`/api/reports/${selectedReport.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error("Failed")
      await fetchReports()
      setSelectedReport((prev) => prev ? { ...prev, status: newStatus as any } : null)
      if (reportDetail) {
        setReportDetail({ ...reportDetail, report: { ...reportDetail.report, status: newStatus } })
      }
    } catch (err) {
      console.error(err)
    } finally {
      setActionLoading(false)
    }
  }

  async function handleAddInvestigation() {
    if (!selectedReport || !newAction) return
    setActionLoading(true)
    try {
      const token = localStorage.getItem("auth_token")
      const res = await fetch(`/api/reports/${selectedReport.id}/investigations`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ actionTaken: newAction, notes: newNotes }),
      })
      if (!res.ok) throw new Error("Failed")
      const data = await res.json()
      setReportDetail((prev) => prev ? { ...prev, investigations: [data.log, ...prev.investigations] } : prev)
      setNewAction("")
      setNewNotes("")
    } catch (err) {
      console.error(err)
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Incident Reports</h1>
          <p className="text-muted-foreground">Manage and investigate campus incident reports</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Shield className="h-4 w-4" /> {user?.role?.replace(/_/g, " ")}
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-1.5">
              <Label className="text-xs">Status</Label>
              <Select value={filterStatus} onValueChange={(v) => { setFilterStatus(v); setPage(1) }}>
                <SelectTrigger className="w-36"><SelectValue placeholder="All Statuses" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">All Statuses</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="INVESTIGATING">Investigating</SelectItem>
                  <SelectItem value="RESOLVED">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Category</Label>
              <Select value={filterCategory} onValueChange={(v) => { setFilterCategory(v); setPage(1) }}>
                <SelectTrigger className="w-44"><SelectValue placeholder="All Categories" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">All Categories</SelectItem>
                  <SelectItem value="THEFT">Theft</SelectItem>
                  <SelectItem value="RAGGING">Ragging</SelectItem>
                  <SelectItem value="HARASSMENT">Harassment</SelectItem>
                  <SelectItem value="VANDALISM">Vandalism</SelectItem>
                  <SelectItem value="BURGLARY">Burglary</SelectItem>
                  <SelectItem value="ASSAULT">Assault</SelectItem>
                  <SelectItem value="SUSPICIOUS_ACTIVITY">Suspicious Activity</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm" onClick={() => { setFilterStatus(""); setFilterCategory(""); setPage(1) }}>
              <Filter className="h-4 w-4 mr-1" /> Clear
            </Button>
            <div className="ml-auto text-sm text-muted-foreground">{total} report{total !== 1 ? "s" : ""}</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Token</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
              ) : reports.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No reports found</TableCell></TableRow>
              ) : reports.map((r) => (
                <TableRow key={r.id}>
                  <TableCell><code className="text-xs font-mono">{r.trackingToken}</code></TableCell>
                  <TableCell className="font-medium">{r.category.replace(/_/g, " ")}</TableCell>
                  <TableCell className="text-muted-foreground">{r.location}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_BADGE[r.status]}>{r.status}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => openDetail(r)}>
                      <Eye className="h-4 w-4 mr-1" /> View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {total > 20 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {Math.ceil(total / 20)}</span>
          <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Report Detail</DialogTitle>
            <DialogDescription>
              Token: <code className="font-mono text-xs">{selectedReport?.trackingToken}</code>
            </DialogDescription>
          </DialogHeader>

          {reportDetail && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div><Label className="text-xs text-muted-foreground">Category</Label><p className="font-medium">{reportDetail.report.category.replace(/_/g, " ")}</p></div>
                <div><Label className="text-xs text-muted-foreground">Location</Label><p className="font-medium">{reportDetail.report.location}</p></div>
                <div><Label className="text-xs text-muted-foreground">Status</Label><Badge variant={STATUS_BADGE[reportDetail.report.status]}>{reportDetail.report.status}</Badge></div>
                <div><Label className="text-xs text-muted-foreground">Anonymous</Label><p className="font-medium">{reportDetail.report.isAnonymous ? "Yes" : "No"}</p></div>
                <div className="col-span-2"><Label className="text-xs text-muted-foreground">Description</Label><p className="text-sm mt-1">{reportDetail.report.description}</p></div>
              </div>

              <div className="space-y-3 rounded-lg border p-4">
                <Label className="text-sm font-semibold">Change Status</Label>
                <div className="flex gap-2">
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger className="flex-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="INVESTIGATING">Investigating</SelectItem>
                      <SelectItem value="RESOLVED">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" onClick={handleStatusChange} disabled={actionLoading || newStatus === selectedReport?.status}>
                    Update
                  </Button>
                </div>
              </div>

              <div className="space-y-3 rounded-lg border p-4">
                <Label className="text-sm font-semibold">Add Investigation Log</Label>
                <div className="space-y-2">
                  <Input placeholder="Action taken" value={newAction} onChange={(e) => setNewAction(e.target.value)} />
                  <Textarea placeholder="Notes (optional)" rows={3} value={newNotes} onChange={(e) => setNewNotes(e.target.value)} />
                  <Button size="sm" onClick={handleAddInvestigation} disabled={actionLoading || !newAction}>Add Log</Button>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-semibold">Investigation History ({reportDetail.investigations.length})</Label>
                {reportDetail.investigations.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No investigation logs yet.</p>
                ) : reportDetail.investigations.map((log: InvestigationLog) => (
                  <div key={log.id} className="rounded-lg border p-3 space-y-1 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{log.actionTaken}</span>
                      <span className="text-xs text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                    {log.notes && <p className="text-muted-foreground">{log.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
