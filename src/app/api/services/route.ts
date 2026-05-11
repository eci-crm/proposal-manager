import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET() {
  try {
    const services = await db.service.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: {
          select: { ProposalService: true },
        },
      },
    })
    return NextResponse.json({ data: services })
  } catch (error) {
    console.error("Services fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch services" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.name || typeof body.name !== "string" || body.name.trim() === "") {
      return NextResponse.json(
        { error: "Service name is required" },
        { status: 400 }
      )
    }

    const existing = await db.service.findUnique({
      where: { name: body.name.trim() },
    })
    if (existing) {
      return NextResponse.json(
        { error: "A service with this name already exists" },
        { status: 400 }
      )
    }

    const service = await db.service.create({
      data: {
        id: crypto.randomUUID(),
        name: body.name.trim(),
        color: body.color || "#10b981",
        sortOrder: body.sortOrder ?? 0,
      },
    })

    await logActivity(
      "create",
      "Service",
      service.id,
      `Created service: ${service.name}`
    )

    return NextResponse.json(
      { data: service, message: "Created successfully" },
      { status: 201 }
    )
  } catch (error) {
    console.error("Service creation failed:", error)
    return NextResponse.json(
      { error: "Failed to create service" },
      { status: 500 }
    )
  }
}
