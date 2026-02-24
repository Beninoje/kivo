import { getCurrentUser } from '@/actions/me'
import KivoChatBot from '@/components/dashboard/chat-bot/kiv-chat-bot'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/ui/sidebar/app-sidebar'
import { useUser } from '@clerk/nextjs'
import { currentUser } from '@clerk/nextjs/server'
import React from 'react'

type Props = {}

export const dynamic = "force-dynamic";

const DashboardLayout = async ({children}: {children: React.ReactNode}) => {
  // const user = await currentUser();
const userDB = await getCurrentUser();
  const plainUser = userDB
    ? {
        id: userDB?.id?.toString() ?? "",
        firstName: userDB?.firstName ?? null,
        lastName: userDB?.lastName ?? null,
        email: userDB?.email ?? null,
        plans: userDB?.plans?.map(plan => ({ id: plan.id, name: plan.name })) || [],
        fitnessProfile: userDB?.fitnessProfile ?? null,
      }
    : null;
  return (
    <SidebarProvider>
      <AppSidebar user={plainUser}/>
      <SidebarInset>
        <main className='flex-1 bg-neutral-800'>
          <div className="sticky top-0 z-40 flex items-center gap-2 border-b border-border/60 bg-neutral-800/80 px-4 py-3 backdrop-blur md:hidden">
            <SidebarTrigger />
            <span className="text-sm font-medium">Menu</span>
          </div>
          {children}
          <KivoChatBot user={plainUser}/>

        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default DashboardLayout