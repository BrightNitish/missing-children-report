import { getDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"

async function initializeDemoChildren(db: any) {
  const childrenCollection = db.collection("children")
  const existingChildren = await childrenCollection.countDocuments()

  if (existingChildren === 0) {
    await childrenCollection.insertMany([
      {
        name: "Emma Johnson",
        age: 8,
        description: "Brown hair, blue eyes, 4ft tall, wearing pink jacket",
        imageUrl: "/missing-child-girl-brown-hair.jpg",
        lastSeen: "2025-10-25",
        location: "Central Park, New York",
        status: "missing",
        createdAt: new Date(),
      },
      {
        name: "Michael Chen",
        age: 12,
        description: "Black hair, glasses, 5ft tall, wearing blue hoodie",
        imageUrl: "/missing-child-boy-with-glasses.jpg",
        lastSeen: "2025-10-24",
        location: "Downtown District, Los Angeles",
        status: "missing",
        createdAt: new Date(),
      },
      {
        name: "Sophie Martinez",
        age: 6,
        description: "Blonde hair, green eyes, 3ft 6in tall, wearing red dress",
        imageUrl: "/missing-child-girl-blonde.jpg",
        lastSeen: "2025-10-23",
        location: "Shopping Mall, Chicago",
        status: "missing",
        createdAt: new Date(),
      },
    ])
  }
}

export async function GET() {
  try {
    const db = await getDatabase()
    await initializeDemoChildren(db)

    const childrenCollection = db.collection("children")
    const children = await childrenCollection.find({}).toArray()

    return NextResponse.json(
      children.map((child: any) => ({
        id: child._id.toString(),
        name: child.name,
        age: child.age,
        description: child.description,
        imageUrl: child.imageUrl,
        lastSeen: child.lastSeen,
        location: child.location,
        status: child.status,
        createdAt: child.createdAt,
      })),
    )
  } catch (error) {
    console.error("Get children error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const db = await getDatabase()
    const childrenCollection = db.collection("children")

    const newChild = {
      name: body.name,
      age: body.age,
      description: body.description,
      imageUrl: body.imageUrl,
      lastSeen: body.lastSeen,
      location: body.location,
      status: body.status || "missing",
      createdAt: new Date(),
    }

    const result = await childrenCollection.insertOne(newChild)

    return NextResponse.json(
      {
        id: result.insertedId.toString(),
        ...newChild,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Create child error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
