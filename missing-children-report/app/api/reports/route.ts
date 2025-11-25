import { getDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const db = await getDatabase()
    const reportsCollection = db.collection("reports")

    const reports = await reportsCollection.find({}).toArray()

    return NextResponse.json(
      reports.map((report: any) => ({
        id: report._id.toString(),
        childId: report.childId,
        reportedBy: report.reportedBy,
        description: report.description,
        location: report.location,
        status: report.status,
        createdAt: report.createdAt,
      })),
    )
  } catch (error) {
    console.error("Get reports error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("[v0] Creating report with body:", body)

    if (!body.childId || !body.reportedBy || !body.description || !body.location) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const db = await getDatabase()
    const reportsCollection = db.collection("reports")

    const newReport = {
      childId: body.childId,
      reportedBy: body.reportedBy,
      description: body.description,
      location: body.location,
      status: "pending",
      createdAt: new Date(),
    }

    console.log("[v0] Inserting report:", newReport)
    const result = await reportsCollection.insertOne(newReport)
    console.log("[v0] Report inserted with ID:", result.insertedId)

    return NextResponse.json(
      {
        id: result.insertedId.toString(),
        ...newReport,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Create report error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
