import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import SDK from "z-ai-web-dev-sdk"

export async function GET() {
  try {
    const messages = await db.chatMessage.findMany({
      orderBy: { createdAt: "asc" },
    })
    return NextResponse.json({ data: messages })
  } catch (error) {
    console.error("Chat messages fetch failed:", error)
    return NextResponse.json(
      { error: "Failed to fetch chat messages" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.message || typeof body.message !== "string" || body.message.trim() === "") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      )
    }

    const userMessage = body.message.trim()

    // Save user message
    await db.chatMessage.create({
      data: {
        id: crypto.randomUUID(),
        role: "user",
        content: userMessage,
      },
    })

    // Get AI response using z-ai-web-dev-sdk
    let aiResponse = "Sorry, I could not generate a response. Please try again."

    try {
      const client = await SDK.create()
      const result = await client.chat.completions.create({
        model: "glm-4-flash",
        messages: [
          {
            role: "system",
            content:
              "You are a helpful assistant for a Proposal Management System. Help users with proposal management, client relationships, and business development questions. Be concise and professional.",
          },
          {
            role: "user",
            content: userMessage,
          },
        ],
      })
      aiResponse =
        result?.choices?.[0]?.message?.content || aiResponse
    } catch (aiError) {
      console.error("AI SDK error:", aiError)
    }

    // Save AI response
    const aiMessage = await db.chatMessage.create({
      data: {
        id: crypto.randomUUID(),
        role: "assistant",
        content: aiResponse,
      },
    })

    return NextResponse.json({
      data: {
        id: aiMessage.id,
        role: aiMessage.role,
        content: aiMessage.content,
        createdAt: aiMessage.createdAt,
      },
    })
  } catch (error) {
    console.error("Chat failed:", error)
    return NextResponse.json(
      { error: "Failed to process chat message" },
      { status: 500 }
    )
  }
}
