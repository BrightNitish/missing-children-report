import { getDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const db = await getDatabase()
    const submissionsCollection = db.collection("submissions")

    const submissions = await submissionsCollection.find({}).toArray()

    return NextResponse.json(
      submissions.map((submission: any) => ({
        id: submission._id.toString(),
        name: submission.name,
        age: submission.age,
        description: submission.description,
        imageUrl: submission.imageUrl,
        lastSeen: submission.lastSeen,
        location: submission.location,
        submittedBy: submission.submittedBy,
        status: submission.status,
        createdAt: submission.createdAt,
      })),
    )
  } catch (error) {
    console.error("Get submissions error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const db = await getDatabase()
    const submissionsCollection = db.collection("submissions")

    const newSubmission = {
      name: body.name,
      age: body.age,
      description: body.description,
      imageUrl: body.imageUrl || "/missing-child.jpg",
      lastSeen: body.lastSeen,
      location: body.location,
      submittedBy: body.submittedBy,
      status: "pending",
      createdAt: new Date(),
    }

    const result = await submissionsCollection.insertOne(newSubmission)

    return NextResponse.json(
      {
        id: result.insertedId.toString(),
        ...newSubmission,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Create submission error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
