import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const resource = await db.resource.findUnique({
      where: { id },
      include: {
        ResourceFolder: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    if (!resource) {
      return NextResponse.json(
        { error: "Resource not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: resource })
  } catch (error) {
    console.error("Resource fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch resource" },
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

    const existing = await db.resource.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Resource not found" },
        { status: 404 }
      )
    }

    await db.resource.delete({ where: { id } })

    await logActivity(
      "delete",
      "Resource",
      id,
      `Deleted resource: ${existing.name}`
    )

    return NextResponse.json({ message: "Deleted successfully" })
  } catch (error) {
    console.error("Resource deletion failed:", error)
    return NextResponse.json(
      { error: "Failed to delete resource" },
      { status: 500 }
    )
  }
}
