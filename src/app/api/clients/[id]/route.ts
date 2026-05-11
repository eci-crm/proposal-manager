import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const client = await db.client.findUnique({
      where: { id },
      include: {
        Proposal: {
          orderBy: { createdAt: "desc" },
          include: {
            TeamMember: true,
            ProposalService: { include: { Service: true } },
            ProposalThematicArea: { include: { ThematicArea: true } },
          },
        },
      },
    })

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 })
    }

    return NextResponse.json({ data: client })
  } catch (error) {
    console.error("Client fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch client" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await db.client.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 })
    }

    const client = await db.client.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.address !== undefined && { address: body.address }),
        ...(body.status !== undefined && { status: body.status }),
      },
    })

    await logActivity("update", "Client", client.id, `Updated client: ${client.name}`)

    return NextResponse.json({
      data: client,
      message: "Updated successfully",
    })
  } catch (error) {
    console.error("Client update failed:", error)
    return NextResponse.json(
      { error: "Failed to update client" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await db.client.findUnique({
      where: { id },
      include: { _count: { select: { Proposal: true } } },
    })

    if (!existing) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 })
    }

    if (existing._count.Proposal > 0) {
      return NextResponse.json(
        { error: "Cannot delete client with existing proposals. Delete or reassign all proposals first." },
        { status: 400 }
      )
    }

    await db.client.delete({ where: { id } })

    await logActivity("delete", "Client", id, `Deleted client: ${existing.name}`)

    return NextResponse.json({ message: "Deleted successfully" })
  } catch (error) {
    console.error("Client deletion failed:", error)
    return NextResponse.json(
      { error: "Failed to delete client" },
      { status: 500 }
    )
  }
}
