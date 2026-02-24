"use client"
import React from 'react'
import Markdown from "react-markdown"
import { ArrowRight, Check, Copy, Loader2, MessageCircle, SendHorizontal, UserRoundIcon, X } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { mockChatMessages } from '@/constants/mockdata'
import { ChatMessage } from '@/constants/types'
import { formatDate } from 'date-fns'
import { FitnessProfile } from '@/generated/prisma/client'
import { toast } from 'sonner'
type Props = {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    plans: { id: number; name: string }[];
    fitnessProfile: FitnessProfile | null;
  } | null;
const KivoChatBot = ({user}: {user: Props}) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = React.useState(false)
  const [copiedContent, setCopiedContent] = React.useState(false);
  const streamDelayMs = 18
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if(message.trim() === "") return
    const context = {
      weight: user?.fitnessProfile?.weightKg || 0,
      goal: user?.fitnessProfile?.primaryGoal || "",
      age: user?.fitnessProfile?.age || 0,
      heightCm: user?.fitnessProfile?.heightCm || 0,
      activityLevel: user?.fitnessProfile?.activityLevel || "",
      experience: user?.fitnessProfile?.experience || "",
      targetWeightKg: user?.fitnessProfile?.targetWeightKg || 0,
      dietaryRestrictions: user?.fitnessProfile?.dietaryRestrictions || "",
    }
    try {
      setIsLoading(true)
      const nextMessage = message.trim()
      const userMessageId = crypto.randomUUID()
      const assistantMessageId = crypto.randomUUID()
      const timestamp = new Date().toISOString()

      setMessages((prev) => [
        ...prev,
        { id: userMessageId, role: "user", content: nextMessage, createdAt: timestamp },
        { id: assistantMessageId, role: "assistant", content: "", createdAt: timestamp }
      ])
      setMessage("")

      const response = await fetch("/api/kivo/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: nextMessage, context: context }),
      })

      if (!response.ok) {
        throw new Error("Failed to stream response")
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error("No response stream available")
      }

      const decoder = new TextDecoder()
      let done = false
      while (!done) {
        const { value, done: doneReading } = await reader.read()
        done = doneReading
        const chunk = decoder.decode(value || new Uint8Array(), { stream: !done })
        if (chunk) {
          for (const char of chunk) {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessageId
                  ? { ...msg, content: msg.content + char }
                  : msg
              )
            )
            await sleep(streamDelayMs)
          }
        }
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = (content: string) => {
    setCopiedContent(true)
    navigator.clipboard.writeText(content)
    toast.success("Copied to clipboard")
    setTimeout(() => {
      setCopiedContent(false)
    }, 2000)
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end justify-end">
      <div
        className={`mb-3 w-full sm:w-80 overflow-hidden rounded-xl border border-border/60 bg-background shadow-xl transition-all duration-300 ease-out flex flex-col justify-between ${
          isOpen ? "min-h-[450px] opacity-100 scale-100" : "max-h-0 opacity-0 scale-95 pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <div className="text-sm font-semibold">Kivo AI</div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs rounded-md cursor-pointer"
              onClick={() => setMessages([])}
              disabled={messages.length === 0}
            >
              Clear
            </Button>
            <button
              type="button"
              className="rounded-md p-1 hover:bg-accent cursor-pointer"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="h-86 px-4 py-3 text-sm text-muted-foreground overflow-y-auto space-y-2">
          {messages.length === 0 ? (
            <div>Ask about your plan, progress, or nutrition.</div>
          ) : (
            messages.map((msg, index) => (
              <div
                key={`${msg.role}-${index}`}
                className={`rounded-md py-2 flex items-end gap-2 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role !== "user" && (
                  <div className="flex items-center justify-center bg-muted p-1.5 rounded-md">
                    <Image
                      src="/icons/kivo.png"
                      alt="Kivo Logo"
                      width={24}
                      height={24}
                      className="w-5 h-5 text-blue-50"
                    />
                  </div>
                )}
                <div
                  className={`py-2 px-3 max-w-[80%] whitespace-pre-wrap wrap-break-word leading-relaxed ${
                    msg.role === "user"
                      ? "bg-blue-900/40 min-w-[80%] text-blue-50 rounded-t-md rounded-bl-md"
                      : "bg-muted text-foreground rounded-t-md rounded-br-md flex flex-col"
                  }`}
                >
                  <p className="flex items-center justify-between text-xs opacity-70 mb-1">
                    {msg.role === "user" ? "You" : "Kivo"}
                    <span className="text-xs opacity-70">
                      {formatDate(new Date(msg.createdAt), "hh:mm a")}
                    </span>
                  </p>
                  {msg.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none text-foreground leading-relaxed prose-headings:mt-3 prose-headings:mb-2 prose-headings:text-foreground prose-p:my-2 prose-ul:my-2 prose-ol:my-2 prose-li:pl-1 prose-li:mb-1 prose-strong:text-foreground prose-a:text-blue-600 prose-pre:bg-slate-900/70 prose-pre:text-slate-100 prose-pre:p-2 prose-pre:rounded-md prose-pre:whitespace-pre-wrap prose-code:bg-slate-900/10 prose-code:px-1 prose-code:py-0.5 prose-code:rounded">
                      {/* Allow Markdown rendering for richer formatting */}
                      <Markdown>
                        {typeof msg.content === "string" ? msg.content : ""}
                      </Markdown>
                    </div>
                  ) : (
                    <span>{msg.content}</span>
                  )}

                  {msg.role === "assistant" && (
                    <button
                      type="button"
                      className="rounded-md cursor-pointer p-1 self-end"
                      onClick={() => handleCopy(msg.content)}
                    >
                      {copiedContent ? (
                        <Check className="h-3 w-3 text-blue-50" />
                      ) : (
                        <Copy className="h-3 w-3 text-blue-50" />
                      )}
                    </button>
                  )}
                </div>
                {msg.role === "user" && (
                  <div className="flex items-end bg-blue-900/40 p-1.5 rounded-md h-full justify-center">
                    <UserRoundIcon className="w-4 h-4 text-blue-50" />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
        <form onSubmit={handleSubmit} className="border-t border-border/60 px-3 py-2 flex items-center justify-between gap-2">
          <input
            className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button type="submit" className='rounded-md hover:bg-accent border border-border cursor-pointer p-2' disabled={isLoading || message.trim() === ""}>
            {isLoading ? <Loader2 className="h-4 w-4 text-blue-50 animate-spin" /> : <SendHorizontal className="h-4 w-4 text-blue-50 cursor-pointer" />}
          </button>
        </form>
      </div>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-blue-900 border border-blue-800 text-primary-foreground shadow-lg transition-transform duration-200 active:scale-95 hover:bg-blue-800"
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {isOpen ? <X className="h-5 w-5 text-blue-50" /> : <Image src="/icons/kivo.png" alt="Kivo Logo" width={24} height={24} className='w-5 h-5 text-blue-50' />}
      </button>
    </div>
  )
}

export default KivoChatBot