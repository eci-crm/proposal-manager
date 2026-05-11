import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { logActivity } from "@/lib/activity-log"

export async function GET() {
  try {
    const folders = await db.resourceFolder.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            Resource: true,
            other_ResourceFolder: true,
          },
        },
        ResourceFolder: {
          select: { id: true, name: true },
        },
      },
    })
    return NextResponse.json({ data: folders })
  } catch (error) {
    console.error("Resource folders fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch resource folders" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.name || typeof body.name !== "string" || body.name.trim() === "") {
      return NextResponse.json(
        { error: "Folder name is required" },
        { status: 400 }
      )
    }

    if (body.parentId) {
      const parentExists = await db.resourceFolder.findUnique({
        where: { id: body.parentId },
      })
      if (!parentExists) {
        return NextResponse.json(
          { error: "Parent folder not found" },
          { status: 400 }
        )
      }
    }

    const folder = await db.resourceFolder.create({
      data: {
        id: crypto.randomUUID(),
        name: body.name.trim(),
        parentId: body.parentId || null,
      },
    })

    await logActivity(
      "create",
      "ResourceFolder",
      folder.id,
      `Created resource folder: ${folder.name}`
    )

    return NextResponse.json(
      { data: folder, message: "Created successfully" },
      { status: 201 }
    )
  } catch (error) {
    console.error("Resource folder creation failed:", error)
    return NextResponse.json(
      { error: "Failed to create resource folder" },
      { status: 500 }
    )
  }
}
