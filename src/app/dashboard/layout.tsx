import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/ui/sidebar/app-sidebar'
import { useUser } from '@clerk/nextjs'
import { currentUser } from '@clerk/nextjs/server'
import React from 'react'

type Props = {}

const DashboardLayout = async ({children}: {children: React.ReactNode}) => {
  const user = await currentUser();

  const plainUser = user
    ? {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.emailAddresses?.[0]?.emailAddress,
        imageUrl: user.imageUrl,
      }
    : null;

  return (
    <SidebarProvider>
      <AppSidebar user={plainUser}/>
      <SidebarInset>
        <main className='flex-1 bg-neutral-800'>
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default DashboardLayout