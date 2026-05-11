import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const thematicArea = await db.thematicArea.findUnique({
      where: { id },
      include: {
        _count: {
          select: { ProposalThematicArea: true },
        },
      },
    })

    if (!thematicArea) {
      return NextResponse.json(
        { error: "Thematic area not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: thematicArea })
  } catch (error) {
    console.error("Thematic area fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch thematic area" },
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

    const existing = await db.thematicArea.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Thematic area not found" },
        { status: 404 }
      )
    }

    // Check name uniqueness if changing
    if (body.name && body.name.trim() !== existing.name) {
      const nameExists = await db.thematicArea.findUnique({
        where: { name: body.name.trim() },
      })
      if (nameExists) {
        return NextResponse.json(
          { error: "A thematic area with this name already exists" },
          { status: 400 }
        )
      }
    }

    const thematicArea = await db.thematicArea.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.color !== undefined && { color: body.color }),
        ...(body.sortOrder !== undefined && { sortOrder: body.sortOrder }),
      },
    })

    await logActivity(
      "update",
      "ThematicArea",
      thematicArea.id,
      `Updated thematic area: ${thematicArea.name}`
    )

    return NextResponse.json({
      data: thematicArea,
      message: "Updated successfully",
    })
  } catch (error) {
    console.error("Thematic area update failed:", error)
    return NextResponse.json(
      { error: "Failed to update thematic area" },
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

    const existing = await db.thematicArea.findUnique({
      where: { id },
      include: {
        _count: {
          select: { ProposalThematicArea: true },
        },
      },
    })

    if (!existing) {
      return NextResponse.json(
        { error: "Thematic area not found" },
        { status: 404 }
      )
    }

    if (existing._count.ProposalThematicArea > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot delete thematic area that is used by proposals. Remove it from all proposals first.",
        },
        { status: 400 }
      )
    }

    await db.thematicArea.delete({ where: { id } })

    await logActivity(
      "delete",
      "ThematicArea",
      id,
      `Deleted thematic area: ${existing.name}`
    )

    return NextResponse.json({ message: "Deleted successfully" })
  } catch (error) {
    console.error("Thematic area deletion failed:", error)
    return NextResponse.json(
      { error: "Failed to delete thematic area" },
      { status: 500 }
    )
  }
}
