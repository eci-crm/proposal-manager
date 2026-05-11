import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET() {
  try {
    const clients = await db.client.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { Proposal: true },
        },
      },
    })
    return NextResponse.json({ data: clients })
  } catch (error) {
    console.error("Clients fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch clients" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.name || typeof body.name !== "string" || body.name.trim() === "") {
      return NextResponse.json(
        { error: "Client name is required" },
        { status: 400 }
      )
    }

    const client = await db.client.create({
      data: {
        id: crypto.randomUUID(),
        name: body.name.trim(),
        address: body.address || "",
        status: body.status || "Active",
      },
    })

    await logActivity("create", "Client", client.id, `Created client: ${client.name}`)

    return NextResponse.json(
      { data: client, message: "Created successfully" },
      { status: 201 }
    )
  } catch (error) {
    console.error("Client creation failed:", error)
    return NextResponse.json(
      { error: "Failed to create client" },
      { status: 500 }
    )
  }
}
