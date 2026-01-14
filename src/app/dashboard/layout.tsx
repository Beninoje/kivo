import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/ui/sidebar/app-sidebar'
import { useUser } from '@clerk/nextjs'
import React from 'react'

type Props = {}

const DashboardLayout = ({children}: {children: React.ReactNode}) => {
    
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <main className='flex-1 bg-neutral-800'>
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default DashboardLayout