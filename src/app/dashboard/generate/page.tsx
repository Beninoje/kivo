"use client"
import { Button } from '@/components/ui/button'
import { useUser } from '@clerk/nextjs'
import { Bot } from 'lucide-react'
import React from 'react'

const Generate = () => {
  const [callStarted, setCallStarted] = React.useState(false)
  const { user, isLoaded } = useUser()
  if (!isLoaded) return null

  const toggleCall = () => {
    setCallStarted(!callStarted)
  }
  return (
    <div className="flex h-full justify-center items-center mx-auto max-w-7xl px-6 space-y-10">
      <div className="flex flex-col gap-3">
        <header className='w-full text-center'>
          <h1 className='text-3xl font-semibold'>Generate Your <span className='text-blue-500 uppercase'>Fitness Program</span></h1>
          <p className='text-muted-foreground text-sm'>Have a conversation with our AI to create a personalized workout plan.</p>
        </header>
        <div className="flex flex-col lg:flex-row items-center justify-center gap-4 pt-4 ">
          <div className="flex flex-col items-center justify-evenly bg-zinc-700 p-6 rounded-lg border border-zinc-600 lg:w-80 w-full h-full lg:h-72">
            <div className="flex flex-col items-center mb-4">
              <div className="bg-blue-500 flex items-center justify-center rounded-full w-20 h-20">
                <Bot className='w-10 h-10 text-white'/>
              </div>
                <h2 className="text-lg font-medium ">Kivo AI</h2>
                <p className="text-xs text-muted-foreground">Fitness & Diet Coach</p>
            </div>
            <div className='flex justify-center items-center rounded-lg text-xs text-muted-foreground bg-slate-700 border border-slate-600 px-3 py-0.5 '>
              <div className="rounded-full w-1.5 h-1.5 bg-slate-500 mr-2"></div>
              Waiting...
            </div>
              
          </div>
          <div className="flex flex-col items-center justify-evenly bg-zinc-700 p-6 rounded-lg border border-zinc-600 lg:w-80 w-full h-full lg:h-72">
            <div className="flex flex-col items-center mb-4">
              <div className="bg-blue-500 text-2xl flex items-center justify-center rounded-full w-20 h-20">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
                <h2 className="text-lg font-medium ">You</h2>
                <p className="text-xs text-muted-foreground">{user?.firstName}</p>
            </div>
            <div className='flex justify-center items-center rounded-lg text-xs bg-slate-700 border border-slate-600 px-3 py-0.5 '>
              <div className="rounded-full w-1.5 h-1.5 bg-green-500 mr-2"></div>
              Ready
            </div>
              
          </div>
        </div>
        {callStarted && (
           <div className="bg-zinc-700 p-3 rounded-lg border border-zinc-600 h-60">
            <p className='text-[11px] text-left text-muted-foreground'>Kivo AI:</p>
            <p className='text-sm'>Hello {user?.firstName}, today I will help you build a personalized fitness program.</p>
          </div>
        )}
       
        <div className="pt-4 flex justify-center">
          <Button variant={`${callStarted ? "destructive" : "outline"}`} className={` rounded-md`} onClick={toggleCall}>{callStarted ? "End Call" : "Start Call"}</Button>
        </div>
      </div>
    </div>
  )
}

export default Generate