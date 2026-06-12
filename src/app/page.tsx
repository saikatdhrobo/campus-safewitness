"use client"

import { useState } from "react"
import Link from "next/link"
import { Shield, ArrowRight, Search, CheckCircle, Eye, Lock, ClipboardCopy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function HomePage() {
  const [token, setToken] = useState("")
  const [trackResult, setTrackResult] = useState<null | { status: string; category: string; createdAt: string }>(null)
  const [tracking, setTracking] = useState(false)
  const [trackError, setTrackError] = useState("")

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault()
    if (!token.trim()) return
    setTracking(true)
    setTrackError("")
    setTrackResult(null)
    try {
      const res = await fetch(`/api/reports/track?token=${encodeURIComponent(token.trim())}`)
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Not found")
      }
      const data = await res.json()
      setTrackResult({ status: data.status, category: data.category, createdAt: data.createdAt })
    } catch (err: any) {
      setTrackError(err.message)
    } finally {
      setTracking(false)
    }
  }

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-primary/10" />
        <div className="container mx-auto px-4 py-24 md:py-36 relative">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm text-muted-foreground bg-background/50">
              <Shield className="h-4 w-4 text-primary" />
              Secure &bull; Anonymous &bull; Trusted
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Campus <span className="text-primary">SafeWitness</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A secure, anonymous platform to report campus incidents. Your identity stays private while ensuring campus safety.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="w-full sm:w-auto gap-2 text-base h-12 px-8" asChild>
                <Link href="/report">
                  <Lock className="h-5 w-5" /> Report Anonymously
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 text-base h-12 px-8" asChild>
                <Link href="#track">
                  <Search className="h-5 w-5" /> Track Report
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t bg-muted/30">
        <div className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0 shadow-sm bg-background">
              <CardHeader>
                <Lock className="h-10 w-10 text-primary mb-2" />
                <CardTitle>100% Anonymous</CardTitle>
                <CardDescription>Your identity is never stored with your report. A secure tracking token keeps you in the loop.</CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-0 shadow-sm bg-background">
              <CardHeader>
                <Shield className="h-10 w-10 text-primary mb-2" />
                <CardTitle>End-to-End Security</CardTitle>
                <CardDescription>All data encrypted at rest and in transit. Role-based access ensures only authorized personnel see reports.</CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-0 shadow-sm bg-background">
              <CardHeader>
                <CheckCircle className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Real-Time Tracking</CardTitle>
                <CardDescription>Use your unique token to track investigation progress without revealing who you are.</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      <section id="track" className="container mx-auto px-4 py-16">
        <div className="max-w-lg mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm text-muted-foreground">
            <Eye className="h-4 w-4" /> Track Your Report
          </div>
          <h2 className="text-3xl font-bold">Check Report Status</h2>
          <p className="text-muted-foreground">Enter the tracking token you received after submitting your report.</p>
          <form onSubmit={handleTrack} className="flex gap-2">
            <Input
              placeholder="e.g. SW-A7X9-K2L1"
              value={token}
              onChange={(e) => setToken(e.target.value.toUpperCase())}
              className="text-center font-mono text-lg h-12"
              maxLength={14}
            />
            <Button type="submit" disabled={tracking || token.length < 14} className="h-12 px-6">
              {tracking ? "..." : <ArrowRight className="h-5 w-5" />}
            </Button>
          </form>
          {trackError && (
            <p className="text-sm text-destructive">{trackError}</p>
          )}
          {trackResult && (
            <Card className="text-left">
              <CardContent className="pt-6 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Category</span>
                  <span className="font-medium">{trackResult.category}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <span className="font-medium capitalize">{trackResult.status.toLowerCase()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Submitted</span>
                  <span className="font-medium">{new Date(trackResult.createdAt).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <section className="border-t bg-muted/30">
        <div className="container mx-auto px-4 py-16 text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to Make a Difference?</h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">Your report helps keep our campus safe for everyone.</p>
          <Button size="lg" className="gap-2 text-base h-12 px-8" asChild>
            <Link href="/report">
              <ClipboardCopy className="h-5 w-5" /> Submit an Anonymous Report
            </Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
