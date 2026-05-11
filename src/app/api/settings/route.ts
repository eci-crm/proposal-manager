import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const settings = await db.setting.findMany()

    const settingsMap: Record<string, string> = {}
    for (const setting of settings) {
      settingsMap[setting.key] = setting.value
    }

    return NextResponse.json({ data: settingsMap })
  } catch (error) {
    console.error("Settings fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()

    if (!body.settings || typeof body.settings !== "object") {
      return NextResponse.json(
        { error: "Settings object is required" },
        { status: 400 }
      )
    }

    const entries = Object.entries(body.settings) as [string, string][]

    for (const [key, value] of entries) {
      await db.setting.upsert({
        where: { key },
        update: { value: String(value) },
        create: {
          id: crypto.randomUUID(),
          key,
          value: String(value),
        },
      })
    }

    return NextResponse.json({
      data: body.settings,
      message: "Settings updated successfully",
    })
  } catch (error) {
    console.error("Settings update failed:", error)
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    )
  }
}
