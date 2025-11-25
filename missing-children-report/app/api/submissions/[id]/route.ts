import { getDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const updates = await request.json()
    const db = await getDatabase()
    const submissionsCollection = db.collection("submissions")

    const result = await submissionsCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updates },
      { returnDocument: "after" },
    )

    if (!result.value) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    return NextResponse.json({
      id: result.value._id.toString(),
      ...result.value,
    })
  } catch (error) {
    console.error("Update submission error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
