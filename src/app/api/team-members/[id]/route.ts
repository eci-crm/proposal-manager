import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const teamMember = await db.teamMember.findUnique({
      where: { id },
      include: {
        Proposal: {
          orderBy: { createdAt: "desc" },
          include: { Client: true },
        },
      },
    })

    if (!teamMember) {
      return NextResponse.json(
        { error: "Team member not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: teamMember })
  } catch (error) {
    console.error("Team member fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch team member" },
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

    const existing = await db.teamMember.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Team member not found" },
        { status: 404 }
      )
    }

    // Check email uniqueness if changing
    if (
      body.email &&
      body.email.trim().toLowerCase() !== existing.email
    ) {
      const emailExists = await db.teamMember.findUnique({
        where: { email: body.email.trim().toLowerCase() },
      })
      if (emailExists) {
        return NextResponse.json(
          { error: "A team member with this email already exists" },
          { status: 400 }
        )
      }
    }

    const updateData: Record<string, unknown> = {
      ...(body.name !== undefined && { name: body.name.trim() }),
      ...(body.email !== undefined && {
        email: body.email.trim().toLowerCase(),
      }),
      ...(body.role !== undefined && { role: body.role }),
      ...(body.isActive !== undefined && { isActive: body.isActive }),
    }

    // Hash new password if provided
    if (body.password && body.password.trim() !== "") {
      const salt = await bcrypt.genSalt(10)
      updateData.password = await bcrypt.hash(body.password, salt)
    }

    const teamMember = await db.teamMember.update({
      where: { id },
      data: updateData,
    })

    await logActivity(
      "update",
      "TeamMember",
      teamMember.id,
      `Updated team member: ${teamMember.name}`
    )

    return NextResponse.json({
      data: teamMember,
      message: "Updated successfully",
    })
  } catch (error) {
    console.error("Team member update failed:", error)
    return NextResponse.json(
      { error: "Failed to update team member" },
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

    const existing = await db.teamMember.findUnique({
      where: { id },
      include: { _count: { select: { Proposal: true } } },
    })

    if (!existing) {
      return NextResponse.json(
        { error: "Team member not found" },
        { status: 404 }
      )
    }

    if (existing._count.Proposal > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot delete team member with assigned proposals. Reassign all proposals first.",
        },
        { status: 400 }
      )
    }

    await db.teamMember.delete({ where: { id } })

    await logActivity(
      "delete",
      "TeamMember",
      id,
      `Deleted team member: ${existing.name}`
    )

    return NextResponse.json({ message: "Deleted successfully" })
  } catch (error) {
    console.error("Team member deletion failed:", error)
    return NextResponse.json(
      { error: "Failed to delete team member" },
      { status: 500 }
    )
  }
}
