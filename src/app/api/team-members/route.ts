import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET() {
  try {
    const teamMembers = await db.teamMember.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { Proposal: true },
        },
      },
    })
    return NextResponse.json({ data: teamMembers })
  } catch (error) {
    console.error("Team members fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch team members" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.name || typeof body.name !== "string" || body.name.trim() === "") {
      return NextResponse.json(
        { error: "Team member name is required" },
        { status: 400 }
      )
    }

    if (!body.email || typeof body.email !== "string" || body.email.trim() === "") {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      )
    }

    const existing = await db.teamMember.findUnique({
      where: { email: body.email.trim().toLowerCase() },
    })
    if (existing) {
      return NextResponse.json(
        { error: "A team member with this email already exists" },
        { status: 400 }
      )
    }

    let hashedPassword = ""
    if (body.password) {
      const salt = await bcrypt.genSalt(10)
      hashedPassword = await bcrypt.hash(body.password, salt)
    }

    const teamMember = await db.teamMember.create({
      data: {
        id: crypto.randomUUID(),
        name: body.name.trim(),
        email: body.email.trim().toLowerCase(),
        role: body.role || "Member",
        password: hashedPassword,
        isActive: body.isActive !== undefined ? body.isActive : true,
      },
    })

    await logActivity(
      "create",
      "TeamMember",
      teamMember.id,
      `Created team member: ${teamMember.name}`
    )

    return NextResponse.json(
      { data: teamMember, message: "Created successfully" },
      { status: 201 }
    )
  } catch (error) {
    console.error("Team member creation failed:", error)
    return NextResponse.json(
      { error: "Failed to create team member" },
      { status: 500 }
    )
  }
}
