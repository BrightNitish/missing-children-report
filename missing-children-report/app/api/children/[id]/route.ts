import { getDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const db = await getDatabase()
    const childrenCollection = db.collection("children")

    const child = await childrenCollection.findOne({ _id: new ObjectId(id) })

    if (!child) {
      return NextResponse.json({ error: "Child not found" }, { status: 404 })
    }

    return NextResponse.json({
      id: child._id.toString(),
      name: child.name,
      age: child.age,
      description: child.description,
      imageUrl: child.imageUrl,
      lastSeen: child.lastSeen,
      location: child.location,
      status: child.status,
      createdAt: child.createdAt,
    })
  } catch (error) {
    console.error("Get child error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const updates = await request.json()
    const db = await getDatabase()
    const childrenCollection = db.collection("children")

    const result = await childrenCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updates },
      { returnDocument: "after" },
    )

    if (!result.value) {
      return NextResponse.json({ error: "Child not found" }, { status: 404 })
    }

    return NextResponse.json({
      id: result.value._id.toString(),
      ...result.value,
    })
  } catch (error) {
    console.error("Update child error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
