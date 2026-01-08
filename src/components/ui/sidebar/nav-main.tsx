"use client"

import { Bot, ChartLine, ChevronRight, Dumbbell, Home, LayoutDashboard, type LucideIcon } from "lucide-react"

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
            asChild
            defaultOpen={item.isActive}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton tooltip={item.title}>
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {item.items?.map((subItem) => (
                    <SidebarMenuSubItem key={subItem.title}>
                      <SidebarMenuSubButton asChild>
                        <a href={subItem.url}>
                          <span>{subItem.title}</span>
                        </a>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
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
