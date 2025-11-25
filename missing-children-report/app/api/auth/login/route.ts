import { getDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"

async function initializeDemoUsers(db: any) {
  const usersCollection = db.collection("users")
  const existingUsers = await usersCollection.countDocuments()

  if (existingUsers === 0) {
    await usersCollection.insertMany([
      {
        email: "admin@example.com",
        password: "admin123",
        role: "admin",
        createdAt: new Date(),
      },
      {
        email: "viewer@example.com",
        password: "viewer123",
        role: "viewer",
        createdAt: new Date(),
      },
    ])
  }
}

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    const db = await getDatabase()
    await initializeDemoUsers(db)

    const usersCollection = db.collection("users")
    const user = await usersCollection.findOne({ email })

    if (!user || user.password !== password) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    const token = Buffer.from(JSON.stringify({ userId: user._id, email: user.email })).toString("base64")

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      token,
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
