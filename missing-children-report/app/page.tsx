"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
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

export default function Home() {
  const [children, setChildren] = useState<MissingChild[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadChildren() {
      try {
        const response = await fetch("/api/children")
        const data = await response.json()
        setChildren(data.filter((c: MissingChild) => c.status === "missing"))
      } catch (error) {
        console.error("Failed to load children:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadChildren()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">Help Us Find Missing Children</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            If you have any information about these missing children, please report it immediately. Your information
            could help bring them home safely.
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        ) : children.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No missing children reports at this time.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {children.map((child) => (
              <Card key={child.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative h-64 bg-muted">
                  <Image src={child.imageUrl || "/placeholder.svg"} alt={child.name} fill className="object-cover" />
                </div>
                <CardHeader>
                  <CardTitle className="text-xl">{child.name}</CardTitle>
                  <CardDescription>Age: {child.age} years old</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Description</p>
                    <p className="text-sm text-muted-foreground">{child.description}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Last Seen</p>
                    <p className="text-sm text-muted-foreground">{child.lastSeen}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Location</p>
                    <p className="text-sm text-muted-foreground">{child.location}</p>
                  </div>
                  <Link href={`/report/${child.id}`}>
                    <Button className="w-full mt-4">Report Information</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
