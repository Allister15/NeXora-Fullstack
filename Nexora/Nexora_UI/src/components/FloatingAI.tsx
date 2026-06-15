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
  Maximize2,
  Minimize2,
  SquarePen,
} from "lucide-react"

import {
  sendAIMessage,
  getAIHistory,
} from "../services/aiService"

import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

type Message = {
  id: string
  sender: string
  message: string
  timestamp: string
}

const SUGGESTED_PROMPTS = [
  "How is my business doing this month?",
  "How do I calculate my profit margin?",
  "Tips to manage my inventory better",
]

export default function FloatingAI() {

  const [open, setOpen] =
    useState(false)

  const [expanded, setExpanded] =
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

  const panelRef =
    useRef<HTMLDivElement | null>(null)

  const buttonRef =
    useRef<HTMLButtonElement | null>(null)

  // Close the chat when clicking/tapping outside the panel (but not on the toggle button).
  useEffect(() => {
    if (!open) return

    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node
      if (panelRef.current?.contains(target)) return
      if (buttonRef.current?.contains(target)) return
      setOpen(false)
    }

    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  // Mutual exclusion with the Business Tools panel — only one floating panel open at a time.
  useEffect(() => {
    function onOtherPanelOpen(e: Event) {
      if ((e as CustomEvent).detail !== "ai") {
        setOpen(false)
      }
    }
    window.addEventListener("nexora:floating-panel", onOtherPanelOpen)
    return () => window.removeEventListener("nexora:floating-panel", onOtherPanelOpen)
  }, [])

  function togglePanel() {
    setOpen((prev) => {
      const next = !prev
      if (next) {
        window.dispatchEvent(
          new CustomEvent("nexora:floating-panel", { detail: "ai" })
        )
      }
      return next
    })
  }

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

  async function sendMessage(text: string) {

    if (!text.trim()) return

    const userMessage = {
      id: crypto.randomUUID(),
      sender: "USER",
      message: text,
      timestamp:
        new Date().toISOString(),
    }

    setMessages((prev) => [
      ...prev,
      userMessage,
    ])

    setInput("")

    setLoading(true)

    const currentInput = text

    try {

      let result

      try {

        result =
          await sendAIMessage({
            prompt: currentInput,
            sessionId:
              sessionId || null,
          })

      } catch (sendErr: any) {

        if (
          sendErr.message?.includes(
            "ChatSession not found"
          )
        ) {

          localStorage.removeItem(
            "aiSessionId"
          )

          setSessionId(null)

          result =
            await sendAIMessage({
              prompt: currentInput,
              sessionId: null,
            })

          setSessionId(
            result.data.sessionId
          )

          localStorage.setItem(
            "aiSessionId",
            result.data.sessionId
          )

        } else {

          throw sendErr
        }
      }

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

  function handleSend() {
    sendMessage(input)
  }

  function handleNewChat() {
    localStorage.removeItem("aiSessionId")
    setSessionId(null)
    setMessages([])
    setInput("")
  }

  return (

    <>

      {/* Chat Window */}
      {open && (

        <div
          ref={panelRef}
          className={`fixed bottom-24 left-3 right-3 sm:left-auto sm:right-6 z-[9998] w-auto h-[70vh] max-h-[calc(100dvh-7rem)] ${expanded
            ? "sm:w-[min(92vw,640px)] sm:h-[min(85vh,760px)]"
            : "sm:w-[400px] sm:h-[600px]"
            } rounded-3xl overflow-hidden border border-cyan-500/20 bg-white dark:bg-[#081028]/90 backdrop-blur-2xl shadow-[0_0_40px_rgba(6,182,212,0.25)] flex flex-col animate-in fade-in slide-in-from-bottom-5 transition-all duration-300`}
        >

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
                  Nova AI
                </h2>

                <p className="text-xs text-slate-400">
                  Smart Business Assistant
                </p>

              </div>

            </div>

            <div className="flex items-center gap-2">

              {/* New chat */}
              <button
                onClick={handleNewChat}
                title="New chat"
                className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-all"
              >
                <SquarePen size={16} />
              </button>

              {/* Expand / collapse toggle — hidden on mobile, where the panel is
                  already full-width and a fullscreen toggle adds nothing. */}
              <button
                onClick={() => setExpanded(!expanded)}
                title={expanded ? "Shrink panel" : "Expand panel"}
                className="hidden sm:flex w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-all"
              >
                {expanded ? (
                  <Minimize2 size={16} />
                ) : (
                  <Maximize2 size={16} />
                )}
              </button>

            </div>

          </div>

          {/* Messages — min-h-0 lets this flex child actually scroll instead of
              growing to fit tall content (e.g. big markdown tables) and pushing
              the panel off-screen. */}
          <div className="flex-1 min-h-0 p-4 overflow-y-auto flex flex-col gap-4">

            {messages.length === 0 && (

              <div className="flex flex-col gap-3">

                <div className="bg-cyan-500/10 border border-cyan-500/20 text-slate-700 dark:text-slate-200 rounded-2xl p-3 text-sm max-w-[85%]">

                  Hello 👋
                  <br />
                  I'm Nova.
                  Ask me about your business.

                </div>

                <div className="flex flex-col gap-2">

                  {SUGGESTED_PROMPTS.map((prompt) => (

                    <button
                      key={prompt}
                      onClick={() => sendMessage(prompt)}
                      className="text-left text-xs px-3 py-2 rounded-xl border border-cyan-500/30 bg-cyan-500/5 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/15 transition-all"
                    >
                      {prompt}
                    </button>

                  ))}

                </div>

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

                {msg.sender === "USER" ? (

                  msg.message

                ) : (

                  <div className="flex flex-col gap-2 min-w-0 leading-relaxed [&_a]:text-cyan-400 [&_a]:underline [&_code]:rounded [&_code]:bg-white/10 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-xs">

                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        strong: ({ children }) => (
                          <strong className="font-semibold text-slate-900 dark:text-white">
                            {children}
                          </strong>
                        ),
                        ul: ({ children }) => (
                          <ul className="list-disc pl-5 flex flex-col gap-1">
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="list-decimal pl-5 flex flex-col gap-1">
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li className="marker:text-cyan-400">
                            {children}
                          </li>
                        ),
                        h1: ({ children }) => (
                          <h1 className="text-base font-semibold text-slate-900 dark:text-white">
                            {children}
                          </h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {children}
                          </h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {children}
                          </h3>
                        ),
                        // Wide tables scroll horizontally inside the bubble
                        // rather than overflowing the panel.
                        table: ({ children }) => (
                          <div className="max-w-full overflow-x-auto rounded-lg border border-black/10 dark:border-white/10">
                            <table className="w-full text-xs border-collapse">
                              {children}
                            </table>
                          </div>
                        ),
                        th: ({ children }) => (
                          <th className="border border-black/10 dark:border-white/10 px-2 py-1 text-left font-semibold whitespace-nowrap">
                            {children}
                          </th>
                        ),
                        td: ({ children }) => (
                          <td className="border border-black/10 dark:border-white/10 px-2 py-1 align-top">
                            {children}
                          </td>
                        ),
                      }}
                    >
                      {msg.message}
                    </ReactMarkdown>

                  </div>
                )}

              </div>
            ))}

            {loading && (

              <div className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-700 dark:text-slate-200 rounded-2xl p-3 text-sm max-w-[85%] flex items-center gap-2">

                <Loader2
                  size={16}
                  className="animate-spin"
                />

                Nova is thinking...

              </div>
            )}

            <div ref={messagesEndRef} />

          </div>

          {/* Input */}
          <div className="p-4 border-t border-black/10 dark:border-cyan-500/10">

            <div className="flex items-center gap-2">

              <input
                type="text"
                placeholder="Ask Nova..."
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
        ref={buttonRef}
        onClick={togglePanel}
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