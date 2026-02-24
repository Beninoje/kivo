"use client"

import {
  Bot,
  ChartLine,
  ChevronDown,
  ClipboardList,
  Dumbbell,
  Home,
  Mic,
  MoreHorizontal,
  Pen,
  Trash2,
} from "lucide-react"
import { use, useEffect, useState } from "react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Plan } from "@/generated/prisma/client"
import { usePlanActions } from "@/hooks/use-plan-hook"
import { se } from "date-fns/locale"
import { getNavItemClasses } from "@/utils"
import { usePathname } from "next/navigation"

type NavMainProps = {
  plans: Plan[]
}

export function NavMain({ plans }: NavMainProps) {
  const { isMobile,open } = useSidebar()
  console.log("OPEN:", open);
  const {
    submitEdit, 
    confirmDelete, 
    selectedPlan, 
    setDeleteOpen, 
    setEditOpen, 
    setSelectedPlan,
    deleteOpen, 
    editOpen, 
    isLoading
  } = usePlanActions();

  useEffect(() => {
  if (!selectedPlan && plans.length > 0) {
    setSelectedPlan(plans[0])
  }
}, [plans, selectedPlan, setSelectedPlan])
  const pathname = usePathname();
  const homeClasses = getNavItemClasses("/dashboard", pathname);
  const voiceClasses = getNavItemClasses("/dashboard/generate/voice", pathname);

  const formClasses = getNavItemClasses("/dashboard/generate/form", pathname);

  const progressClasses = getNavItemClasses("/dashboard/progress", pathname);
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Main</SidebarGroupLabel>
      <SidebarMenu>
        <SidebarMenuItem>
          <a href="/dashboard">
            <SidebarMenuButton className={`${homeClasses.button} cursor-pointer`}>
              <Home className={homeClasses.icon}/>
              <span className={homeClasses.text}>Home</span>
            </SidebarMenuButton>
          </a>
        </SidebarMenuItem>
      </SidebarMenu>

      <SidebarGroupLabel>Plans</SidebarGroupLabel>

      <SidebarMenu>
        <Collapsible defaultOpen className="group/collapsible">
          <SidebarMenuItem>
            <CollapsibleTrigger className="w-full" >
              <SidebarMenuButton className="px-2!">
                  <Dumbbell />
                  <span className="flex-1 text-left">
                    Workout Plans
                  </span>
                <ChevronDown className="ml-auto"/>
              </SidebarMenuButton>
            </CollapsibleTrigger>

            <CollapsibleContent className="mt-1">
              <SidebarMenuSub>
                {plans.map((plan) => {
                  const plansClasses = getNavItemClasses(`/dashboard/plans/${plan.id}`, pathname);
                  return (

                  <SidebarMenuSubItem key={plan.id}>
                    <SidebarMenuSubButton
                      asChild
                      className={plansClasses.button}
                    >
                      <a
                        href={`/dashboard/plans/${plan.id}`}
                        onClick={() => setSelectedPlan(plan)}
                        className="flex items-center justify-between w-full"
                      >
                        <span className={`w-3/4 truncate ${plansClasses.text}`}>{plan.name}</span>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <SidebarMenuAction className="bg-transparent!  -mt-1 cursor-pointer">
                              <MoreHorizontal />
                            </SidebarMenuAction>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent
                            side={isMobile ? "bottom" : "right"}
                            align={isMobile ? "end" : "start"}
                            className="w-48"
                          >
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedPlan(plan)
                                setEditOpen(true)
                              }}
                              className="group cursor-pointer hover:bg-blue-950! hover:border-blue-800!"
                            >
                              <Pen className="mr-2 transition-colors group-hover:text-blue-400" />
                              <span className="transition-colors group-hover:text-blue-50">
                                Edit Plan
                              </span>
                            </DropdownMenuItem>


                            <DropdownMenuSeparator />                                                                 

                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedPlan(plan)
                                setDeleteOpen(true)
                              }}
                              className="text-red-400! hover:bg-red-950! cursor-pointer"
                            >
                              <Trash2 className="mr-2 text-red-400" />
                              Delete Plan
                            </DropdownMenuItem>
                          </DropdownMenuContent>                                                                        
                        </DropdownMenu>
                      </a>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                  )
                })}
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>

      </SidebarMenu>

      <SidebarGroupLabel>Create</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem >
            <a href="/dashboard/generate/voice">
              <SidebarMenuButton className={`${voiceClasses.button} cursor-pointer `}>
                <Mic className={`${voiceClasses.icon}`}/>
                <span className={`${voiceClasses.text}`}>Quick Voice Plan</span>
              </SidebarMenuButton>
            </a>
          </SidebarMenuItem>
          <SidebarMenuItem >
            <a href="/dashboard/generate/form">
              <SidebarMenuButton className={`${formClasses.button} cursor-pointer `}>
                <ClipboardList className={formClasses.icon}/>
                <span className={formClasses.text}>Custom Form Plan</span>
              </SidebarMenuButton>
            </a>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarGroupLabel>Track</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem>
            <a href="/dashboard/progress">
              <SidebarMenuButton className={`${progressClasses.button} cursor-pointer`}>
                <ChartLine className={progressClasses.icon}/>
                <span className={progressClasses.text}>Progress</span>
              </SidebarMenuButton>
            </a>
          </SidebarMenuItem>
        </SidebarMenu>

        {/* EDIT DIALOG */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Plan</DialogTitle>
              <DialogDescription>
                Update{" "}
                <span className="font-medium">{selectedPlan?.name}</span>
              </DialogDescription>
            </DialogHeader>

            <Input
              value={selectedPlan?.name ?? ""}
              onChange={(e) =>
                setSelectedPlan((p) =>
                  p ? { ...p, name: e.target.value } : p
                )
              }
              required
            />

            <DialogFooter>
              <Button variant="outline" className="rounded-lg" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => submitEdit(selectedPlan?.name ?? "")} 
                variant="primary" 
                className="rounded-lg"
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* DELETE DIALOG */}
        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-red-500">
                Delete Plan
              </DialogTitle>
              <DialogDescription>
                Delete{" "}
                <span className="font-medium">{selectedPlan?.name}</span>?  
                This cannot be undone.
              </DialogDescription>
            </DialogHeader>

            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteOpen(false)} className="rounded-lg">
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                disabled={isLoading}
                className="rounded-lg"
              >
                {isLoading ? "Deleting..." : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
    </SidebarGroup>
  )
}
