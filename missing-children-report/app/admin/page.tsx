"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { useAuth } from "@/components/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"

interface MissingChild {
  id: string
  name: string
  age: number
  description: string
  imageUrl: string
  lastSeen: string
  location: string
  status: "missing" | "found"
  createdAt: string
}

interface Report {
  id: string
  childId: string
  reportedBy: string
  description: string
  location: string
  status: "pending" | "verified" | "resolved"
  createdAt: string
}

interface PendingChildSubmission {
  id: string
  name: string
  age: number
  description: string
  imageUrl: string
  lastSeen: string
  location: string
  submittedBy: string
  status: "pending" | "approved" | "rejected"
  createdAt: string
}

export default function AdminPage() {
  const { session, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [children, setChildren] = useState<MissingChild[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [submissions, setSubmissions] = useState<PendingChildSubmission[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!authLoading) {
      if (!session || session.user.role !== "admin") {
        router.push("/")
      } else {
        loadData()
      }
    }
  }, [session, authLoading, router])

  const loadData = async () => {
    try {
      const [childrenRes, reportsRes, submissionsRes] = await Promise.all([
        fetch("/api/children"),
        fetch("/api/reports"),
        fetch("/api/submissions"),
      ])

      const childrenData = await childrenRes.json()
      const reportsData = await reportsRes.json()
      const submissionsData = await submissionsRes.json()

      setChildren(childrenData)
      setReports(reportsData)
      setSubmissions(submissionsData)
    } catch (error) {
      console.error("Failed to load data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleMarkAsFound = async (childId: string) => {
    try {
      const response = await fetch(`/api/children/${childId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "found" }),
      })

      if (response.ok) {
        loadData()
      }
    } catch (error) {
      console.error("Failed to update child:", error)
    }
  }

  const handleVerifyReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "verified" }),
      })

      if (response.ok) {
        loadData()
      }
    } catch (error) {
      console.error("Failed to verify report:", error)
    }
  }

  const handleResolveReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "resolved" }),
      })

      if (response.ok) {
        loadData()
      }
    } catch (error) {
      console.error("Failed to resolve report:", error)
    }
  }

  const handleApproveSubmission = async (submissionId: string) => {
    try {
      const submission = submissions.find((s) => s.id === submissionId)
      if (!submission) return

      // First, create a new missing child
      const childResponse = await fetch("/api/children", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: submission.name,
          age: submission.age,
          description: submission.description,
          imageUrl: submission.imageUrl,
          lastSeen: submission.lastSeen,
          location: submission.location,
          status: "missing",
        }),
      })

      if (childResponse.ok) {
        // Then update the submission status
        await fetch(`/api/submissions/${submissionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "approved" }),
        })

        loadData()
      }
    } catch (error) {
      console.error("Failed to approve submission:", error)
    }
  }

  const handleRejectSubmission = async (submissionId: string) => {
    try {
      const response = await fetch(`/api/submissions/${submissionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "rejected" }),
      })

      if (response.ok) {
        loadData()
      }
    } catch (error) {
      console.error("Failed to reject submission:", error)
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 py-12">
          <p className="text-muted-foreground">Loading...</p>
        </main>
      </div>
    )
  }

  const missingCount = children.filter((c) => c.status === "missing").length
  const foundCount = children.filter((c) => c.status === "found").length
  const pendingReports = reports.filter((r) => r.status === "pending").length
  const pendingSubmissions = submissions.filter((s) => s.status === "pending").length

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Missing Children</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{missingCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Found</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{foundCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingReports}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Submissions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingSubmissions}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="children" className="space-y-4">
          <TabsList>
            <TabsTrigger value="children">Missing Children</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="submissions">Pending Submissions</TabsTrigger>
          </TabsList>

          <TabsContent value="children" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Missing Children</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {children.map((child) => (
                    <div key={child.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-semibold">{child.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Age: {child.age} | {child.location}
                        </p>
                        <Badge className="mt-2" variant={child.status === "missing" ? "destructive" : "default"}>
                          {child.status}
                        </Badge>
                      </div>
                      {child.status === "missing" && (
                        <Button variant="outline" size="sm" onClick={() => handleMarkAsFound(child.id)}>
                          Mark as Found
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reports.length === 0 ? (
                    <p className="text-muted-foreground">No reports yet</p>
                  ) : (
                    reports.map((report) => {
                      const child = children.find((c) => c.id === report.childId)
                      return (
                        <div key={report.id} className="p-4 border rounded-lg space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold">{child?.name}</p>
                            <Badge
                              variant={
                                report.status === "pending"
                                  ? "outline"
                                  : report.status === "verified"
                                    ? "secondary"
                                    : "default"
                              }
                            >
                              {report.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">Reported by: {report.reportedBy}</p>
                          <p className="text-sm">Location: {report.location}</p>
                          <p className="text-sm text-muted-foreground">{report.description}</p>
                          <div className="flex gap-2 pt-2">
                            {report.status === "pending" && (
                              <Button size="sm" variant="outline" onClick={() => handleVerifyReport(report.id)}>
                                Verify
                              </Button>
                            )}
                            {report.status !== "resolved" && (
                              <Button size="sm" variant="outline" onClick={() => handleResolveReport(report.id)}>
                                Resolve
                              </Button>
                            )}
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="submissions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Pending Child Submissions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {submissions.filter((s) => s.status === "pending").length === 0 ? (
                    <p className="text-muted-foreground">No pending submissions</p>
                  ) : (
                    submissions
                      .filter((s) => s.status === "pending")
                      .map((submission) => (
                        <div key={submission.id} className="p-4 border rounded-lg space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold">{submission.name}</p>
                              <p className="text-sm text-muted-foreground">Age: {submission.age}</p>
                            </div>
                            <Badge variant="outline">Pending</Badge>
                          </div>
                          <p className="text-sm">Description: {submission.description}</p>
                          <p className="text-sm">
                            Last Seen: {submission.lastSeen} in {submission.location}
                          </p>
                          <p className="text-sm text-muted-foreground">Submitted by: {submission.submittedBy}</p>
                          <div className="flex gap-2 pt-2">
                            <Button
                              size="sm"
                              onClick={() => handleApproveSubmission(submission.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Approve & Add
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleRejectSubmission(submission.id)}
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
