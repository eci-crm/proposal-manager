import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const logs = await db.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    })
    return NextResponse.json({ data: logs })
  } catch (error) {
    console.error("Activity logs fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch activity logs" },
      { status: 500 }
    )
  }
}
