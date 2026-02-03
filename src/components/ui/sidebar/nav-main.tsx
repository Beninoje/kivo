"use client"

import { Bot, ChartLine, ChevronDown, ChevronUp, ChevronRight, Dumbbell, Home, LayoutDashboard, type LucideIcon } from "lucide-react"
import { useState } from "react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: LucideIcon
    isActive?: boolean
    items?: {
      title: string
      url: string
    }[]
  }[]
}) {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>(
    items.reduce((acc, item) => ({...acc, [item.title]: item.isActive || false}), {})
  )

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Main</SidebarGroupLabel>
      <SidebarMenu>
        <SidebarMenuItem>
          <a href="/dashboard" >
            <SidebarMenuButton className="cursor-pointer">
              <Home/>
              <span className="">Home</span>
            </SidebarMenuButton>
          </a>
        </SidebarMenuItem>
      </SidebarMenu>
        <SidebarGroupLabel>Plans</SidebarGroupLabel>
        <SidebarMenu>
          {items.map((item) => (
          <Collapsible
            key={item.title}
            open={openItems[item.title]}
            onOpenChange={(open) => setOpenItems(prev => ({...prev, [item.title]: open}))}
          >
            <SidebarMenuItem className="w-full ">
              <CollapsibleTrigger className="group w-full flex justify-between">
                <SidebarMenuButton tooltip={item.title} className="">
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                  {openItems[item.title] ? (
                    <ChevronUp className="ml-auto" />
                  ) : (
                    <ChevronDown className="ml-auto" />
                  )}
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {item.items?.map((subItem) => (
                    <a key={subItem.title} href="/">
                      <SidebarMenuSubButton>
                        
                          <span>{subItem.title}</span>
                        
                      </SidebarMenuSubButton>
                    </a>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        ))}
          </SidebarMenu>
        <SidebarGroupLabel>Create</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem>
            <a href="/dashboard/generate" >
              <SidebarMenuButton className="cursor-pointer">
                <Bot/>
                <span className="">Generate Plan</span>
              </SidebarMenuButton>
            </a>
          </SidebarMenuItem>
          </SidebarMenu>
          <SidebarGroupLabel>Track</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <a href="/dashboard/progress" >
                  <SidebarMenuButton className="cursor-pointer">
                    <ChartLine />
                    <span className="">Progress</span>
                  </SidebarMenuButton>
                </a>
              </SidebarMenuItem>
            </SidebarMenu>
    </SidebarGroup>
  )
}
