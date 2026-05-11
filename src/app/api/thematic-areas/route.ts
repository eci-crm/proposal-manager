import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET() {
  try {
    const thematicAreas = await db.thematicArea.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: {
          select: { ProposalThematicArea: true },
        },
      },
    })
    return NextResponse.json({ data: thematicAreas })
  } catch (error) {
    console.error("Thematic areas fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch thematic areas" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.name || typeof body.name !== "string" || body.name.trim() === "") {
      return NextResponse.json(
        { error: "Thematic area name is required" },
        { status: 400 }
      )
    }

    const existing = await db.thematicArea.findUnique({
      where: { name: body.name.trim() },
    })
    if (existing) {
      return NextResponse.json(
        { error: "A thematic area with this name already exists" },
        { status: 400 }
      )
    }

    const thematicArea = await db.thematicArea.create({
      data: {
        id: crypto.randomUUID(),
        name: body.name.trim(),
        color: body.color || "#3b82f6",
        sortOrder: body.sortOrder ?? 0,
      },
    })

    await logActivity(
      "create",
      "ThematicArea",
      thematicArea.id,
      `Created thematic area: ${thematicArea.name}`
    )

    return NextResponse.json(
      { data: thematicArea, message: "Created successfully" },
      { status: 201 }
    )
  } catch (error) {
    console.error("Thematic area creation failed:", error)
    return NextResponse.json(
      { error: "Failed to create thematic area" },
      { status: 500 }
    )
  }
}
