import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const clientId = searchParams.get("clientId")
    const search = searchParams.get("search")

    const where: Record<string, unknown> = {}

    if (status) {
      where.status = status
    }

    if (clientId) {
      where.clientId = clientId
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { rfpNumber: { contains: search, mode: "insensitive" } },
      ]
    }

    const proposals = await db.proposal.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        Client: true,
        TeamMember: true,
        ProposalService: { include: { Service: true } },
        ProposalThematicArea: { include: { ThematicArea: true } },
      },
    })

    return NextResponse.json({ data: proposals })
  } catch (error) {
    console.error("Proposals fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch proposals" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.name || typeof body.name !== "string" || body.name.trim() === "") {
      return NextResponse.json(
        { error: "Proposal name is required" },
        { status: 400 }
      )
    }

    if (!body.clientId) {
      return NextResponse.json(
        { error: "Client ID is required" },
        { status: 400 }
      )
    }

    const clientExists = await db.client.findUnique({
      where: { id: body.clientId },
    })
    if (!clientExists) {
      return NextResponse.json(
        { error: "Client not found" },
        { status: 400 }
      )
    }

    const proposal = await db.proposal.create({
      data: {
        id: crypto.randomUUID(),
        name: body.name.trim(),
        rfpNumber: body.rfpNumber || "",
        clientId: body.clientId,
        assignedMemberId: body.assignedMemberId || null,
        value: body.value || 0,
        status: body.status || "In Process",
        remarks: body.remarks || "",
        deadline: body.deadline ? new Date(body.deadline) : null,
        submissionDate: body.submissionDate ? new Date(body.submissionDate) : null,
        focalPerson: body.focalPerson || "",
        winningChances: body.winningChances || "",
        followUpDate: body.followUpDate ? new Date(body.followUpDate) : null,
      },
    })

    // Create service relations if provided
    if (body.serviceIds && Array.isArray(body.serviceIds)) {
      await db.proposalService.createMany({
        data: body.serviceIds.map((serviceId: string) => ({
          id: crypto.randomUUID(),
          proposalId: proposal.id,
          serviceId,
        })),
      })
    }

    // Create thematic area relations if provided
    if (body.thematicAreaIds && Array.isArray(body.thematicAreaIds)) {
      await db.proposalThematicArea.createMany({
        data: body.thematicAreaIds.map((thematicAreaId: string) => ({
          id: crypto.randomUUID(),
          proposalId: proposal.id,
          thematicAreaId,
        })),
      })
    }

    await logActivity(
      "create",
      "Proposal",
      proposal.id,
      `Created proposal: ${proposal.name} for ${clientExists.name}`
    )

    return NextResponse.json(
      { data: proposal, message: "Created successfully" },
      { status: 201 }
    )
  } catch (error) {
    console.error("Proposal creation failed:", error)
    return NextResponse.json(
      { error: "Failed to create proposal" },
      { status: 500 }
    )
  }
}
