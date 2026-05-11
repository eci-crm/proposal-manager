import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const proposal = await db.proposal.findUnique({
      where: { id },
      include: {
        Client: true,
        TeamMember: true,
        ProposalService: { include: { Service: true } },
        ProposalThematicArea: { include: { ThematicArea: true } },
      },
    })

    if (!proposal) {
      return NextResponse.json(
        { error: "Proposal not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: proposal })
  } catch (error) {
    console.error("Proposal fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch proposal" },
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

    const existing = await db.proposal.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Proposal not found" },
        { status: 404 }
      )
    }

    const proposal = await db.proposal.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.rfpNumber !== undefined && { rfpNumber: body.rfpNumber }),
        ...(body.clientId !== undefined && { clientId: body.clientId }),
        ...(body.assignedMemberId !== undefined && {
          assignedMemberId: body.assignedMemberId || null,
        }),
        ...(body.value !== undefined && { value: body.value }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.remarks !== undefined && { remarks: body.remarks }),
        ...(body.deadline !== undefined && {
          deadline: body.deadline ? new Date(body.deadline) : null,
        }),
        ...(body.submissionDate !== undefined && {
          submissionDate: body.submissionDate
            ? new Date(body.submissionDate)
            : null,
        }),
        ...(body.focalPerson !== undefined && { focalPerson: body.focalPerson }),
        ...(body.winningChances !== undefined && {
          winningChances: body.winningChances,
        }),
        ...(body.followUpDate !== undefined && {
          followUpDate: body.followUpDate
            ? new Date(body.followUpDate)
            : null,
        }),
      },
    })

    // Update service relations if provided
    if (body.serviceIds !== undefined) {
      await db.proposalService.deleteMany({ where: { proposalId: id } })
      if (Array.isArray(body.serviceIds) && body.serviceIds.length > 0) {
        await db.proposalService.createMany({
          data: body.serviceIds.map((serviceId: string) => ({
            id: crypto.randomUUID(),
            proposalId: id,
            serviceId,
          })),
        })
      }
    }

    // Update thematic area relations if provided
    if (body.thematicAreaIds !== undefined) {
      await db.proposalThematicArea.deleteMany({
        where: { proposalId: id },
      })
      if (
        Array.isArray(body.thematicAreaIds) &&
        body.thematicAreaIds.length > 0
      ) {
        await db.proposalThematicArea.createMany({
          data: body.thematicAreaIds.map((thematicAreaId: string) => ({
            id: crypto.randomUUID(),
            proposalId: id,
            thematicAreaId,
          })),
        })
      }
    }

    await logActivity(
      "update",
      "Proposal",
      proposal.id,
      `Updated proposal: ${proposal.name}`
    )

    return NextResponse.json({
      data: proposal,
      message: "Updated successfully",
    })
  } catch (error) {
    console.error("Proposal update failed:", error)
    return NextResponse.json(
      { error: "Failed to update proposal" },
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

    const existing = await db.proposal.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Proposal not found" },
        { status: 404 }
      )
    }

    // Cascade delete will handle ProposalService and ProposalThematicArea
    await db.proposal.delete({ where: { id } })

    await logActivity(
      "delete",
      "Proposal",
      id,
      `Deleted proposal: ${existing.name}`
    )

    return NextResponse.json({ message: "Deleted successfully" })
  } catch (error) {
    console.error("Proposal deletion failed:", error)
    return NextResponse.json(
      { error: "Failed to delete proposal" },
      { status: 500 }
    )
  }
}
