"use client"

import Link from "next/link"
import { useAuth } from "./auth-context"
import { Button } from "@/components/ui/button"

export function Navbar() {
  const { session, logout } = useAuth()

  return (
    <nav className="border-b border-border bg-card">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-primary">
          Missing Children Report
        </Link>

        <div className="flex items-center gap-4">
          {session ? (
            <>
              <span className="text-sm text-muted-foreground">
                {session.user.email} ({session.user.role})
              </span>
              <Link href="/submit-missing-child">
                <Button variant="outline" size="sm">
                  Report Missing Child
                </Button>
              </Link>
              {session.user.role === "admin" && (
                <Link href="/admin">
                  <Button variant="outline" size="sm">
                    Admin Dashboard
                  </Button>
                </Link>
              )}
              <Button variant="outline" size="sm" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <Link href="/login">
              <Button size="sm">Login</Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
