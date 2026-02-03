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
import { Plan } from "@/generated/prisma/client"
type NavMainProps = {
  plans: Plan[]
}
export function NavMain({
  plans,
}: NavMainProps) {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>(
    plans.reduce((acc, item) => ({...acc, [item.name]: item.isActive || false}), {})
  )
  console.log("Plans: "+plans)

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
          {plans.map((plan) => (
          <Collapsible
            key={plan.id}
            open={openItems[plan.name]}
            onOpenChange={(open) => setOpenItems(prev => ({...prev, [plan.name]: open}))}
          >
            <SidebarMenuItem className="w-full ">
              <CollapsibleTrigger className="group w-full flex justify-between">
                <SidebarMenuButton tooltip={plan.name} className="">
                  <Dumbbell/>
                  Workout Plans
                  {openItems[plan.name] ? (
                    <ChevronUp className="ml-auto" />
                  ) : (
                    <ChevronDown className="ml-auto" />
                  )}
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                    <a key={plan.name} href={`/dashboard/plans/${plan.id}`}>
                      <SidebarMenuSubButton>
                          <span>{plan.name}</span>
                      </SidebarMenuSubButton>
                    </a>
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
