"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Shield, ArrowLeft, ArrowRight, Check, Lock, Upload,
  ClipboardCopy, CheckCheck, MapPin, FileText, AlertTriangle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"

const STEPS = ["Category & Location", "Description", "Review & Submit"]
const CATEGORIES = [
  "THEFT", "RAGGING", "HARASSMENT", "VANDALISM",
  "BURGLARY", "ASSAULT", "SUSPICIOUS_ACTIVITY", "OTHER",
] as const
const LOCATIONS = [
  "Main Gate", "Library", "Science Block", "Engineering Block",
  "Admin Building", "Hostel A", "Hostel B", "Hostel C",
  "Sports Complex", "Cafeteria", "Parking Lot", "Other",
] as const

export default function ReportPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ trackingToken: string; reportId: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const [form, setForm] = useState({
    category: "",
    location: "",
    description: "",
    attachmentUrls: [] as string[],
    isAnonymous: true,
  })

  function update(key: string, value: any) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function canProceed() {
    if (step === 0) return form.category && form.location
    if (step === 1) return form.description.length >= 10
    return true
  }

  async function handleSubmit() {
    setSubmitting(true)
    try {
      const token = localStorage.getItem("auth_token")
      const headers: Record<string, string> = { "Content-Type": "application/json" }
      if (token) headers["Authorization"] = `Bearer ${token}`

      const res = await fetch("/api/reports/submit", {
        method: "POST",
        headers,
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Submission failed")
      }
      const data = await res.json()
      setResult({ trackingToken: data.trackingToken, reportId: data.reportId })
    } catch (err: any) {
      alert(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function copyToken() {
    if (!result) return
    try {
      await navigator.clipboard.writeText(result.trackingToken)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { }
  }

  if (result) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-lg">
        <Dialog open={true} onOpenChange={() => { }}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
                <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <DialogTitle className="text-center text-2xl">Report Submitted</DialogTitle>
              <DialogDescription className="text-center text-base">
                Your report has been received securely. Save your tracking token to monitor progress.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="rounded-lg border bg-muted/30 p-4">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">Your Tracking Token</Label>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <code className="text-2xl font-bold tracking-wider text-primary">
                    {result.trackingToken}
                  </code>
                  <Button variant="outline" size="icon" onClick={copyToken} className="shrink-0">
                    {copied ? <CheckCheck className="h-4 w-4 text-green-500" /> : <ClipboardCopy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Keep this token private. You will need it to track your report status.
              </p>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => router.push("/")}>
                  Back to Home
                </Button>
                <Button className="flex-1" onClick={() => {
                  setResult(null)
                  setStep(0)
                  setForm({ category: "", location: "", description: "", attachmentUrls: [], isAnonymous: true })
                }}>
                  Submit Another
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <div className="text-center space-y-2 mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm text-muted-foreground">
          <Shield className="h-4 w-4 text-primary" /> Secure &amp; Anonymous
        </div>
        <h1 className="text-3xl font-bold">Submit an Incident Report</h1>
        <p className="text-muted-foreground">All submissions are encrypted and handled confidentially.</p>
      </div>

      <div className="flex items-center justify-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${
              i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`text-sm hidden sm:inline ${i === step ? "font-medium" : "text-muted-foreground"}`}>{s}</span>
            {i < STEPS.length - 1 && <div className="w-8 h-px bg-border" />}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{STEPS[step]}</CardTitle>
          <CardDescription>Step {step + 1} of {STEPS.length}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 0 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="category">Incident Category</Label>
                <Select value={form.category} onValueChange={(v) => update("category", v)}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c.replace(/_/g, " ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Campus Location</Label>
                <Select value={form.location} onValueChange={(v) => update("location", v)}>
                  <SelectTrigger id="location">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    {LOCATIONS.map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-4 text-sm">
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-muted-foreground">Select the most accurate category and location to help authorities respond quickly.</p>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="description">Incident Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe what happened in detail. Include date, time, and any relevant information..."
                  rows={6}
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                />
                <p className="text-xs text-muted-foreground text-right">{form.description.length} / 5000</p>
              </div>
              <div className="space-y-2">
                <Label>Evidence Upload</Label>
                <div className="rounded-lg border-2 border-dashed p-8 text-center space-y-2 hover:border-muted-foreground/50 transition-colors cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Drag & drop files or click to browse</p>
                  <p className="text-xs text-muted-foreground">Images, PDFs, or videos (max 10MB each)</p>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="rounded-lg border divide-y">
                <div className="flex items-center justify-between p-3">
                  <span className="text-sm text-muted-foreground">Category</span>
                  <span className="font-medium">{form.category.replace(/_/g, " ")}</span>
                </div>
                <div className="flex items-center justify-between p-3">
                  <span className="text-sm text-muted-foreground">Location</span>
                  <span className="font-medium">{form.location}</span>
                </div>
                <div className="flex items-center justify-between p-3">
                  <span className="text-sm text-muted-foreground">Description</span>
                  <span className="font-medium text-right max-w-[60%] truncate">{form.description}</span>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="anonymous" className="text-base">Submit Anonymously</Label>
                  <p className="text-sm text-muted-foreground">Your identity will not be linked to this report</p>
                </div>
                <Switch
                  id="anonymous"
                  checked={form.isAnonymous}
                  onCheckedChange={(v) => update("isAnonymous", v)}
                />
              </div>
              {!form.isAnonymous && (
                <div className="flex items-start gap-3 rounded-lg border bg-blue-50 dark:bg-blue-950/30 p-4 text-sm">
                  <Lock className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                  <p className="text-muted-foreground">You are submitting as an identified user. Your identity will be visible to Security Officers and Proctors handling the report.</p>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={() => setStep((s) => s + 1)} disabled={!canProceed()}>
                Next <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Report"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
