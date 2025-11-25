"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { useAuth } from "@/components/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import Image from "next/image"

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

export default function ReportPage() {
  const params = useParams()
  const router = useRouter()
  const { session } = useAuth()
  const [child, setChild] = useState<MissingChild | null>(null)
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [childLoading, setChildLoading] = useState(true)

  useEffect(() => {
    async function loadChild() {
      try {
        const response = await fetch(`/api/children/${params.id}`)
        if (response.ok) {
          const data = await response.json()
          setChild(data)
        }
      } catch (error) {
        console.error("Failed to load child:", error)
      } finally {
        setChildLoading(false)
      }
    }

    if (params.id) {
      loadChild()
    }
  }, [params.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!child || !session) return

    setIsLoading(true)
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childId: child.id,
          reportedBy: session.user.email,
          description,
          location,
        }),
      })

      console.log("[v0] Report response status:", response.status)

      if (!response.ok) {
        const errorData = await response.text()
        console.error("[v0] Error response:", errorData)
        alert("Error submitting report. Please try again.")
        return
      }

      const data = await response.json()
      console.log("[v0] Report submitted successfully:", data)
      setSuccess(true)
      setTimeout(() => router.push("/"), 2000)
    } catch (err) {
      console.error("[v0] Error submitting report:", err)
      alert("Error submitting report. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (childLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-2xl mx-auto px-4 py-12">
          <p className="text-muted-foreground">Loading...</p>
        </main>
      </div>
    )
  }

  if (!child) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-2xl mx-auto px-4 py-12">
          <p className="text-muted-foreground">Child not found</p>
        </main>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-2xl mx-auto px-4 py-12">
          <Card>
            <CardHeader>
              <CardTitle>Login Required</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">You need to be logged in to submit a report.</p>
              <Button onClick={() => router.push("/login")}>Go to Login</Button>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <Card>
              <CardHeader>
                <CardTitle>{child.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative h-64 bg-muted rounded">
                  <Image
                    src={child.imageUrl || "/placeholder.svg"}
                    alt={child.name}
                    fill
                    className="object-cover rounded"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold">Age</p>
                  <p className="text-muted-foreground">{child.age} years old</p>
                </div>
                <div>
                  <p className="text-sm font-semibold">Description</p>
                  <p className="text-muted-foreground">{child.description}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold">Last Seen</p>
                  <p className="text-muted-foreground">{child.lastSeen}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold">Location</p>
                  <p className="text-muted-foreground">{child.location}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Report Information</CardTitle>
                <CardDescription>Have you seen this child? Please provide any information you have.</CardDescription>
              </CardHeader>
              <CardContent>
                {success ? (
                  <div className="p-4 bg-green-50 text-green-800 rounded">
                    <p className="font-semibold">Thank you!</p>
                    <p className="text-sm">Your report has been submitted successfully. Redirecting...</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="location">Location Where Seen</Label>
                      <Input
                        id="location"
                        placeholder="e.g., Downtown area, near the mall"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Details</Label>
                      <Textarea
                        id="description"
                        placeholder="Describe what you saw, when, and any other relevant details..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        rows={6}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? "Submitting..." : "Submit Report"}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
