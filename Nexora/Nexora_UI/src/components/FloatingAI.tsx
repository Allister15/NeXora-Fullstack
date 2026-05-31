import {
  useEffect,
  useRef,
  useState,
} from "react"

import {
  Sparkles,
  X,
  Send,
  Loader2,
} from "lucide-react"

import {
  sendAIMessage,
  getAIHistory,
} from "../services/aiService"

type Message = {
  id: string
  sender: string
  message: string
  timestamp: string
}

export default function FloatingAI() {

  const [open, setOpen] =
    useState(false)

  const [input, setInput] =
    useState("")

  const [loading, setLoading] =
    useState(false)

  const [messages, setMessages] =
    useState<Message[]>([])

  const [sessionId, setSessionId] =
    useState<string | null>(null)

  const messagesEndRef =
    useRef<HTMLDivElement | null>(null)

  useEffect(() => {

    const savedSession =
      localStorage.getItem(
        "aiSessionId"
      )

    if (savedSession) {

      setSessionId(savedSession)
    }

  }, [])

  async function loadHistory() {

    if (!sessionId) return

    try {

      const result =
        await getAIHistory(sessionId)

      setMessages(result.data)

    } catch (err: any) {

      if (
        err.message?.includes(
          "ChatSession not found"
        )
      ) {

        return
      }

      console.error(err)
    }
  }

  useEffect(() => {

    if (open && sessionId) {

      loadHistory()
    }

  }, [open, sessionId])

  useEffect(() => {

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    })

  }, [messages])

  async function handleSend() {

    if (!input.trim()) return

    const userMessage = {
      id: crypto.randomUUID(),
      sender: "USER",
      message: input,
      timestamp:
        new Date().toISOString(),
    }

    setMessages((prev) => [
      ...prev,
      userMessage,
    ])

    const currentInput = input

    setInput("")

    setLoading(true)

    try {

      const result =
        await sendAIMessage({
          prompt: currentInput,
          sessionId:
            sessionId || null,
        })

      if (
        result.data.sessionId &&
        !sessionId
      ) {

        setSessionId(
          result.data.sessionId
        )

        localStorage.setItem(
          "aiSessionId",
          result.data.sessionId
        )
      }

      const assistantMessage =
        result.data.assistantMessage

      setMessages((prev) => [
        ...prev,
        assistantMessage,
      ])

    } catch (err) {

      console.error(err)
    }

    setLoading(false)
  }

  return (

    <>

      {/* Chat Window */}
      {open && (

        <div className="fixed bottom-24 right-6 z-[9998] w-[360px] h-[520px] rounded-3xl overflow-hidden border border-cyan-500/20 bg-white dark:bg-[#081028]/90 backdrop-blur-2xl shadow-[0_0_40px_rgba(6,182,212,0.25)] flex flex-col animate-in fade-in slide-in-from-bottom-5 duration-300">

          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-black/10 dark:border-cyan-500/10">

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-2xl bg-cyan-500 flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.7)]">

                <Sparkles
                  size={20}
                  className="text-white"
                />

              </div>

              <div>

                <h2 className="font-semibold text-black dark:text-white">
                  Nexora AI
                </h2>

                <p className="text-xs text-slate-400">
                  Smart Business Assistant
                </p>

              </div>

            </div>

          </div>

          {/* Messages */}
          <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4">

            {messages.length === 0 && (

              <div className="bg-cyan-500/10 border border-cyan-500/20 text-slate-700 dark:text-slate-200 rounded-2xl p-3 text-sm max-w-[85%]">

                Hello 👋
                <br />
                I'm Nexora AI.
                Ask me about your business.

              </div>
            )}

            {messages.map((msg) => (

              <div
                key={msg.id}
                className={`
                  max-w-[85%]
                  rounded-2xl
                  p-3
                  text-sm

                  ${msg.sender === "USER"
                    ? "ml-auto bg-cyan-500 text-white"
                    : "bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-700 dark:text-slate-200"
                  }
                `}
              >

                {msg.message}

              </div>
            ))}

            {loading && (

              <div className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-700 dark:text-slate-200 rounded-2xl p-3 text-sm max-w-[85%] flex items-center gap-2">

                <Loader2
                  size={16}
                  className="animate-spin"
                />

                Nexora AI is thinking...

              </div>
            )}

            <div ref={messagesEndRef} />

          </div>

          {/* Input */}
          <div className="p-4 border-t border-black/10 dark:border-cyan-500/10">

            <div className="flex items-center gap-2">

              <input
                type="text"
                placeholder="Ask Nexora AI..."
                value={input}
                onChange={(e) =>
                  setInput(e.target.value)
                }
                onKeyDown={(e) => {

                  if (e.key === "Enter") {

                    handleSend()
                  }
                }}
                className="flex-1 bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-black dark:text-white placeholder:text-slate-500"
              />

              <button
                onClick={handleSend}
                disabled={loading}
                className="w-11 h-11 rounded-2xl bg-cyan-500 hover:bg-cyan-400 transition-all flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.6)] disabled:opacity-50"
              >

                <Send
                  size={18}
                  className="text-white"
                />

              </button>

            </div>

          </div>

        </div>

      )}

      {/* Floating Button */}
      <button
        onClick={() =>
          setOpen(!open)
        }
        className={`
          fixed bottom-6 right-6 z-[9999]
          w-14 h-14 rounded-full
          flex items-center justify-center
          transition-all duration-300

          ${open
            ? "bg-red-500 hover:bg-red-400 shadow-[0_0_35px_rgba(239,68,68,0.7)]"
            : "bg-cyan-500 hover:bg-cyan-400 shadow-[0_0_35px_rgba(6,182,212,0.8)] hover:scale-110"
          }
        `}
      >

        {open ? (
          <X
            size={22}
            className="text-white"
          />
        ) : (
          <Sparkles
            size={22}
            className="text-white"
          />
        )}

      </button>

    </>

  )
}