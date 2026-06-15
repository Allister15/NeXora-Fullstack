import { randomUUID } from "node:crypto"
import { prisma } from "../db/prisma.js"
import { config } from "../config/env.js"
import { ResourceNotFoundException, AiUnavailableException } from "../shared/errors.js"
import { getDashboard } from "../dashboard/dashboard.service.js"
import { buildSystemPrompt } from "./ai.identity.js"

export type ChatSender = "USER" | "ASSISTANT"

export type ChatMessageResponse = {
  id: string
  sessionId: string | null
  sender: ChatSender
  message: string
  timestamp: Date
}

export type ChatReplyResponse = {
  sessionId: string
  userMessage: ChatMessageResponse
  assistantMessage: ChatMessageResponse
}

type MessageRow = {
  id: string
  session_id: string | null
  sender: string
  message: string
  timestamp: Date
}

function toResponse(m: MessageRow): ChatMessageResponse {
  return {
    id: m.id,
    sessionId: m.session_id,
    sender: m.sender as ChatSender,
    message: m.message,
    timestamp: m.timestamp,
  }
}

// Live dashboard figures as a system message (port of BusinessContextService).
async function buildBusinessContext(userId: string): Promise<string> {
  const dashboard = await getDashboard(userId)
  if (!dashboard || !dashboard.summary) return ""
  const s = dashboard.summary

  const expenses =
    dashboard.expenseDistribution.length === 0
      ? "- (no expenses recorded)"
      : dashboard.expenseDistribution.map((slice) => `- ${slice.category}: ₱${slice.amount}`).join("\n")

  const trend =
    dashboard.profitTrend.length === 0
      ? "- (no profit history yet)"
      : dashboard.profitTrend.map((p) => `- ${p.period}: ₱${p.value}`).join("\n")

  return `The following is the current authenticated user's live business data from their Nexora dashboard. Treat these as the real, authoritative figures for this user and use them directly when answering questions about their revenue, expenses, profit, or inventory. Do not ask the user to paste data that already appears here.

All monetary amounts are in Philippine Peso (₱). Always present money with the ₱ sign, never the dollar sign.

Financial summary:
- Total revenue: ₱${s.totalRevenue}
- Total expenses: ₱${s.totalExpenses}
- Net income: ₱${s.netIncome}
- Inventory value: ₱${s.inventoryValue}

Expenses by category:
${expenses}

Monthly net profit trend:
${trend}`
}

// Calls OpenRouter via fetch (Workers-compatible). Any failure → AI_UNAVAILABLE (503).
async function askOpenRouter(messages: Array<{ role: string; content: string }>): Promise<string> {
  if (!config.openrouter.apiKey || !config.openrouter.apiKey.trim()) {
    throw new AiUnavailableException("OpenRouter API key is not configured")
  }
  let data: { choices?: Array<{ message?: { content?: string } }> }
  try {
    const res = await fetch(`${config.openrouter.baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.openrouter.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: config.openrouter.model, messages }),
    })
    if (!res.ok) {
      throw new AiUnavailableException(`Failed to reach OpenRouter: HTTP ${res.status}`)
    }
    data = (await res.json()) as typeof data
  } catch (err) {
    if (err instanceof AiUnavailableException) throw err
    throw new AiUnavailableException(`Failed to reach OpenRouter: ${err instanceof Error ? err.message : String(err)}`)
  }

  const choices = data?.choices
  if (!choices || choices.length === 0) throw new AiUnavailableException("Empty response from OpenRouter")
  const content = choices[0]?.message?.content
  if (!content || !content.trim()) throw new AiUnavailableException("No assistant message returned")
  return content.trim()
}

async function resolveSession(sessionId: string, userId: string) {
  const session = await prisma.chat_sessions.findFirst({ where: { id: sessionId, user_id: userId } })
  if (!session) throw new ResourceNotFoundException("ChatSession", sessionId)
  return session
}

async function resolveOrCreateSession(userId: string, sessionId: string | null | undefined) {
  if (sessionId) return resolveSession(sessionId, userId)
  const latest = await prisma.chat_sessions.findFirst({ where: { user_id: userId }, orderBy: { created_at: "desc" } })
  if (latest) return latest
  const now = new Date()
  return prisma.chat_sessions.create({
    data: { id: randomUUID(), created_at: now, updated_at: now, user_id: userId },
  })
}

export async function getHistory(userId: string, sessionId?: string): Promise<ChatMessageResponse[]> {
  if (sessionId) {
    await resolveSession(sessionId, userId)
    const rows = (await prisma.chat_messages.findMany({
      where: { session_id: sessionId },
      orderBy: { timestamp: "asc" },
    })) as unknown as MessageRow[]
    return rows.map(toResponse)
  }
  const rows = (await prisma.chat_messages.findMany({
    where: { user_id: userId },
    orderBy: { timestamp: "asc" },
  })) as unknown as MessageRow[]
  return rows.map(toResponse)
}

export async function chat(userId: string, prompt: string, sessionId?: string): Promise<ChatReplyResponse> {
  const user = await prisma.users.findUnique({ where: { id: userId } })
  if (!user) throw new ResourceNotFoundException("User", userId)

  const session = await resolveOrCreateSession(userId, sessionId)

  const userMessage = (await prisma.chat_messages.create({
    data: {
      id: randomUUID(),
      created_at: new Date(),
      updated_at: new Date(),
      user_id: userId,
      session_id: session.id,
      sender: "USER",
      message: prompt.trim(),
      timestamp: new Date(),
    },
  })) as unknown as MessageRow

  // Build provider messages: identity + live business context + the full session history.
  const history = (await prisma.chat_messages.findMany({
    where: { session_id: session.id },
    orderBy: { timestamp: "asc" },
  })) as unknown as MessageRow[]

  const providerMessages: Array<{ role: string; content: string }> = [
    { role: "system", content: buildSystemPrompt() },
  ]
  const businessContext = await buildBusinessContext(userId)
  if (businessContext && businessContext.trim()) {
    providerMessages.push({ role: "system", content: businessContext })
  }
  for (const m of history) {
    providerMessages.push({ role: m.sender === "USER" ? "user" : "assistant", content: m.message })
  }

  const assistantText = await askOpenRouter(providerMessages)

  const assistantMessage = (await prisma.chat_messages.create({
    data: {
      id: randomUUID(),
      created_at: new Date(),
      updated_at: new Date(),
      user_id: userId,
      session_id: session.id,
      sender: "ASSISTANT",
      message: assistantText,
      timestamp: new Date(),
    },
  })) as unknown as MessageRow

  return {
    sessionId: session.id,
    userMessage: toResponse(userMessage),
    assistantMessage: toResponse(assistantMessage),
  }
}
