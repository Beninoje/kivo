"use client"
import React from 'react'
import { ArrowRight, MessageCircle, SendHorizontal, UserRoundIcon, X } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { mockChatMessages } from '@/constants/mockdata'
import { ChatMessage } from '@/constants/types'
import { formatDate } from 'date-fns'

const KivoChatBot = () => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const [messages, setMessages] = React.useState<ChatMessage[]>(mockChatMessages)
//   const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault()
//     if(message.trim() === "") return
//     try {
//       const nextMessage = message.trim()
//       setMessages((prev) => [...prev, { role: "user", text: nextMessage }])
//       setMessage("")
//       const response = await fetch("/api/kivo/chat", {
//         method: "POST",
//         body: JSON.stringify({ message: nextMessage }),
//       })
//       const data = await response.json()
//       if (data?.message) {
//         setMessages((prev) => [...prev, { role: "bot", text: data.message }])
//       }
//     } catch (error) {
//       console.error(error)
//     }
//   }

  return (
    <div className="absolute bottom-6 right-6 z-50 flex flex-col items-end justify-end">
      <div
        className={`mb-3 w-80 overflow-hidden rounded-xl border border-border/60 bg-background shadow-xl transition-all duration-300 ease-out ${
          isOpen ? "max-h-[420px] opacity-100 scale-100" : "max-h-0 opacity-0 scale-95 pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <div className="text-sm font-semibold">Kivo Coach</div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => setMessages([])}
              disabled={messages.length === 0}
            >
              Clear
            </Button>
            <button
              type="button"
              className="rounded-md p-1 hover:bg-accent"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="h-56 px-4 py-3 text-sm text-muted-foreground overflow-y-auto space-y-2">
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
                  className={`py-2 px-3  max-w-[80%] ${
                    msg.role === "user"
                      ? "bg-blue-900/40 text-blue-50 rounded-t-md rounded-bl-md"
                      : "bg-muted text-foreground rounded-t-md rounded-br-md"
                  }`}
                >
                    <p className="flex items-center justify-between text-xs opacity-70 mb-1">{msg.role === "user" ? "You" : "Kivo"} <span className="text-xs opacity-70">{formatDate(new Date(msg.createdAt), "hh:mm a")}</span></p>
                  {msg.content}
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
        <form  className="border-t border-border/60 px-3 py-2 flex items-center justify-between gap-2">
          <input
            className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button className='rounded-md hover:bg-accent border border-border cursor-pointer p-2'>
            <SendHorizontal className="h-4 w-4 text-blue-50" />
          </button>
        </form>
      </div>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-blue-900 border border-blue-800 text-primary-foreground shadow-lg transition-transform duration-200 active:scale-95 hover:bg-blue-800"
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {isOpen ? <X className="h-4 w-4 text-blue-50" /> : <Image src="/icons/kivo.png" alt="Kivo Logo" width={24} height={24} className='w-5 h-5 text-blue-50' />}
      </button>
    </div>
  )
}

export default KivoChatBot