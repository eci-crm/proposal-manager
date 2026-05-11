import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const service = await db.service.findUnique({
      where: { id },
      include: {
        _count: {
          select: { ProposalService: true },
        },
      },
    })

    if (!service) {
      return NextResponse.json(
        { error: "Service not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: service })
  } catch (error) {
    console.error("Service fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch service" },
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

    const existing = await db.service.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Service not found" },
        { status: 404 }
      )
    }

    // Check name uniqueness if changing
    if (body.name && body.name.trim() !== existing.name) {
      const nameExists = await db.service.findUnique({
        where: { name: body.name.trim() },
      })
      if (nameExists) {
        return NextResponse.json(
          { error: "A service with this name already exists" },
          { status: 400 }
        )
      }
    }

    const service = await db.service.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.color !== undefined && { color: body.color }),
        ...(body.sortOrder !== undefined && { sortOrder: body.sortOrder }),
      },
    })

    await logActivity(
      "update",
      "Service",
      service.id,
      `Updated service: ${service.name}`
    )

    return NextResponse.json({
      data: service,
      message: "Updated successfully",
    })
  } catch (error) {
    console.error("Service update failed:", error)
    return NextResponse.json(
      { error: "Failed to update service" },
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

    const existing = await db.service.findUnique({
      where: { id },
      include: {
        _count: {
          select: { ProposalService: true },
        },
      },
    })

    if (!existing) {
      return NextResponse.json(
        { error: "Service not found" },
        { status: 404 }
      )
    }

    if (existing._count.ProposalService > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot delete service that is used by proposals. Remove it from all proposals first.",
        },
        { status: 400 }
      )
    }

    await db.service.delete({ where: { id } })

    await logActivity(
      "delete",
      "Service",
      id,
      `Deleted service: ${existing.name}`
    )

    return NextResponse.json({ message: "Deleted successfully" })
  } catch (error) {
    console.error("Service deletion failed:", error)
    return NextResponse.json(
      { error: "Failed to delete service" },
      { status: 500 }
    )
  }
}
