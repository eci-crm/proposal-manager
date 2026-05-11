import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET() {
  try {
    const resources = await db.resource.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        ResourceFolder: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })
    return NextResponse.json({ data: resources })
  } catch (error) {
    console.error("Resources fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch resources" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.name || typeof body.name !== "string" || body.name.trim() === "") {
      return NextResponse.json(
        { error: "Resource name is required" },
        { status: 400 }
      )
    }

    if (!body.filePath || !body.fileType || body.fileData === undefined) {
      return NextResponse.json(
        { error: "File path, type, and data are required" },
        { status: 400 }
      )
    }

    const resource = await db.resource.create({
      data: {
        id: crypto.randomUUID(),
        name: body.name.trim(),
        filePath: body.filePath,
        fileType: body.fileType,
        fileSize: body.fileSize || 0,
        fileData: body.fileData,
        folderId: body.folderId || null,
      },
    })

    await logActivity(
      "create",
      "Resource",
      resource.id,
      `Created resource: ${resource.name}`
    )

    return NextResponse.json(
      { data: resource, message: "Created successfully" },
      { status: 201 }
    )
  } catch (error) {
    console.error("Resource creation failed:", error)
    return NextResponse.json(
      { error: "Failed to create resource" },
      { status: 500 }
    )
  }
}
