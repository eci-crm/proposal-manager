import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const [
      totalClients,
      wonProposals,
      totalValueResult,
      recentProposals,
      proposalsByStatus,
      businessTargets,
    ] = await Promise.all([
      db.client.count(),
      db.proposal.count({ where: { status: "Won" } }),
      db.proposal.aggregate({ _sum: { value: true } }),
      db.proposal.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { Client: true },
      }),
      db.proposal.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
      db.businessTarget.findMany({
        orderBy: [{ year: "desc" }, { month: "asc" }],
        include: { Service: true },
      }),
    ])

    const activeProposals = await db.proposal.count({
      where: { status: { notIn: ["Won", "Lost"] } },
    })

    // Format proposals by status for pie chart
    const statusColorMap: Record<string, string> = {
      "In Process": "#3b82f6",
      Submitted: "#f59e0b",
      Won: "#10b981",
      Lost: "#ef4444",
    }

    const proposalsByStatusFormatted = proposalsByStatus.map((group) => ({
      name: group.status,
      value: group._count.status,
      color: statusColorMap[group.status] || "#6b7280",
    }))

    // Format monthly targets for bar chart
    const monthlyTargetsFormatted = businessTargets.slice(0, 12).map((t) => {
      const monthNames = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
      ]
      const monthLabel = t.month
        ? `${monthNames[t.month - 1]} ${t.year}`
        : `${t.year}`
      return {
        month: monthLabel,
        target: t.amount,
        actual: 0, // Would need won proposals grouped by month for actuals
      }
    })

    return NextResponse.json({
      data: {
        totalClients,
        activeProposals,
        wonProposals,
        totalValue: totalValueResult._sum.value || 0,
        proposalsByStatus: proposalsByStatusFormatted,
        monthlyTargets: monthlyTargetsFormatted,
        recentProposals: recentProposals.map((p) => ({
          id: p.id,
          name: p.name,
          clientName: p.Client?.name || "Unknown",
          status: p.status,
          value: p.value,
          deadline: p.deadline?.toISOString() || null,
        })),
      },
    })
  } catch (error) {
    console.error("Dashboard fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    )
  }
}
