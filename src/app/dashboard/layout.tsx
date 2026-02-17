import { getCurrentUser } from '@/actions/me'
import KivoChatBot from '@/components/dashboard/chat-bot/kiv-chat-bot'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/ui/sidebar/app-sidebar'
import { useUser } from '@clerk/nextjs'
import { currentUser } from '@clerk/nextjs/server'
import React from 'react'

type Props = {}

const DashboardLayout = async ({children}: {children: React.ReactNode}) => {
  // const user = await currentUser();
const userDB = await getCurrentUser();
  const plainUser = userDB
    ? {
        id: userDB?.id?.toString() ?? "",
        firstName: userDB?.firstName,
        lastName: userDB?.lastName,
        email: userDB?.email,
        plans: userDB?.plans?.map(plan => ({ id: plan.id, name: plan.name })) || [],
      }
    : null;
  return (
    <SidebarProvider>
      <AppSidebar user={plainUser}/>
      <SidebarInset>
        <main className='flex-1 bg-neutral-800'>
          {children}
          <KivoChatBot user={plainUser}/>

        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default DashboardLayout