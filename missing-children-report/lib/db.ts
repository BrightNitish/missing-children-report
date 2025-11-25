// Simple in-memory database with localStorage persistence
export interface MissingChild {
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

export interface Report {
  id: string
  childId: string
  reportedBy: string
  description: string
  location: string
  createdAt: string
  status: "pending" | "verified" | "resolved"
}

export interface PendingChildSubmission {
  id: string
  name: string
  age: number
  description: string
  imageUrl: string
  lastSeen: string
  location: string
  submittedBy: string
  createdAt: string
  status: "pending" | "approved" | "rejected"
}

export interface User {
  id: string
  email: string
  password: string
  role: "admin" | "viewer"
  createdAt: string
}

// Initialize with demo data
const DEMO_CHILDREN: MissingChild[] = [
  {
    id: "1",
    name: "Emma Johnson",
    age: 8,
    description: "Brown hair, blue eyes, 4ft tall, wearing pink jacket",
    imageUrl: "/missing-child-girl-brown-hair.jpg",
    lastSeen: "2025-10-25",
    location: "Central Park, New York",
    status: "missing",
    createdAt: "2025-10-25T10:00:00Z",
  },
  {
    id: "2",
    name: "Michael Chen",
    age: 12,
    description: "Black hair, glasses, 5ft tall, wearing blue hoodie",
    imageUrl: "/missing-child-boy-with-glasses.jpg",
    lastSeen: "2025-10-24",
    location: "Downtown District, Los Angeles",
    status: "missing",
    createdAt: "2025-10-24T14:30:00Z",
  },
  {
    id: "3",
    name: "Sophie Martinez",
    age: 6,
    description: "Blonde hair, green eyes, 3ft 6in tall, wearing red dress",
    imageUrl: "/missing-child-girl-blonde.jpg",
    lastSeen: "2025-10-23",
    location: "Shopping Mall, Chicago",
    status: "missing",
    createdAt: "2025-10-23T09:15:00Z",
  },
]

const DEMO_USERS: User[] = [
  {
    id: "admin1",
    email: "admin@example.com",
    password: "admin123",
    role: "admin",
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "user1",
    email: "viewer@example.com",
    password: "viewer123",
    role: "viewer",
    createdAt: "2025-01-01T00:00:00Z",
  },
]

function getStorageKey(key: string) {
  return `missing-children-${key}`
}

export function initializeDatabase() {
  if (typeof window === "undefined") return

  if (!localStorage.getItem(getStorageKey("children"))) {
    localStorage.setItem(getStorageKey("children"), JSON.stringify(DEMO_CHILDREN))
  }
  if (!localStorage.getItem(getStorageKey("users"))) {
    localStorage.setItem(getStorageKey("users"), JSON.stringify(DEMO_USERS))
  }
  if (!localStorage.getItem(getStorageKey("reports"))) {
    localStorage.setItem(getStorageKey("reports"), JSON.stringify([]))
  }
  if (!localStorage.getItem(getStorageKey("pending-submissions"))) {
    localStorage.setItem(getStorageKey("pending-submissions"), JSON.stringify([]))
  }
}

export function getAllChildren(): MissingChild[] {
  if (typeof window === "undefined") return DEMO_CHILDREN
  const data = localStorage.getItem(getStorageKey("children"))
  return data ? JSON.parse(data) : DEMO_CHILDREN
}

export function getChildById(id: string): MissingChild | null {
  const children = getAllChildren()
  return children.find((c) => c.id === id) || null
}

export function addChild(child: Omit<MissingChild, "id" | "createdAt">): MissingChild {
  const children = getAllChildren()
  const newChild: MissingChild = {
    ...child,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  children.push(newChild)
  if (typeof window !== "undefined") {
    localStorage.setItem(getStorageKey("children"), JSON.stringify(children))
  }
  return newChild
}

export function updateChild(id: string, updates: Partial<MissingChild>): MissingChild | null {
  const children = getAllChildren()
  const index = children.findIndex((c) => c.id === id)
  if (index === -1) return null

  children[index] = { ...children[index], ...updates }
  if (typeof window !== "undefined") {
    localStorage.setItem(getStorageKey("children"), JSON.stringify(children))
  }
  return children[index]
}

export function getAllReports(): Report[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(getStorageKey("reports"))
  return data ? JSON.parse(data) : []
}

export function addReport(report: Omit<Report, "id" | "createdAt">): Report {
  const reports = getAllReports()
  const newReport: Report = {
    ...report,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  reports.push(newReport)
  if (typeof window !== "undefined") {
    localStorage.setItem(getStorageKey("reports"), JSON.stringify(reports))
  }
  return newReport
}

export function getReportsByChild(childId: string): Report[] {
  const reports = getAllReports()
  return reports.filter((r) => r.childId === childId)
}

export function updateReport(id: string, updates: Partial<Report>): Report | null {
  const reports = getAllReports()
  const index = reports.findIndex((r) => r.id === id)
  if (index === -1) return null

  reports[index] = { ...reports[index], ...updates }
  if (typeof window !== "undefined") {
    localStorage.setItem(getStorageKey("reports"), JSON.stringify(reports))
  }
  return reports[index]
}

export function getAllUsers(): User[] {
  if (typeof window === "undefined") return DEMO_USERS
  const data = localStorage.getItem(getStorageKey("users"))
  return data ? JSON.parse(data) : DEMO_USERS
}

export function getUserByEmail(email: string): User | null {
  const users = getAllUsers()
  return users.find((u) => u.email === email) || null
}

export function addUser(user: Omit<User, "id" | "createdAt">): User {
  const users = getAllUsers()
  const newUser: User = {
    ...user,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  users.push(newUser)
  if (typeof window !== "undefined") {
    localStorage.setItem(getStorageKey("users"), JSON.stringify(users))
  }
  return newUser
}

export function getAllPendingSubmissions(): PendingChildSubmission[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(getStorageKey("pending-submissions"))
  return data ? JSON.parse(data) : []
}

export function addPendingSubmission(
  submission: Omit<PendingChildSubmission, "id" | "createdAt">,
): PendingChildSubmission {
  const submissions = getAllPendingSubmissions()
  const newSubmission: PendingChildSubmission = {
    ...submission,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  submissions.push(newSubmission)
  if (typeof window !== "undefined") {
    localStorage.setItem(getStorageKey("pending-submissions"), JSON.stringify(submissions))
  }
  return newSubmission
}

export function updatePendingSubmission(
  id: string,
  updates: Partial<PendingChildSubmission>,
): PendingChildSubmission | null {
  const submissions = getAllPendingSubmissions()
  const index = submissions.findIndex((s) => s.id === id)
  if (index === -1) return null

  submissions[index] = { ...submissions[index], ...updates }
  if (typeof window !== "undefined") {
    localStorage.setItem(getStorageKey("pending-submissions"), JSON.stringify(submissions))
  }
  return submissions[index]
}

export function approvePendingSubmission(id: string): MissingChild | null {
  const submissions = getAllPendingSubmissions()
  const submission = submissions.find((s) => s.id === id)
  if (!submission) return null

  // Create a new missing child from the submission
  const newChild = addChild({
    name: submission.name,
    age: submission.age,
    description: submission.description,
    imageUrl: submission.imageUrl,
    lastSeen: submission.lastSeen,
    location: submission.location,
    status: "missing",
  })

  // Update submission status
  updatePendingSubmission(id, { status: "approved" })

  return newChild
}

export function rejectPendingSubmission(id: string): PendingChildSubmission | null {
  return updatePendingSubmission(id, { status: "rejected" })
}
