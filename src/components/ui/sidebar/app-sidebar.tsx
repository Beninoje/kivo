"use client"

import * as React from "react"
import {
  Apple,
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Dumbbell,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
} from "lucide-react"

import { NavMain } from "@/components/ui/sidebar/nav-main"
import { NavProjects } from "@/components/ui/sidebar/nav-projects"
import { NavUser } from "@/components/ui/sidebar/nav-user"
import { TeamSwitcher } from "@/components/ui/sidebar/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { User } from "@clerk/nextjs/server"
import Image from "next/image"
import { useUser } from "@clerk/nextjs"

// This is sample data.
const data = {
  navMain: [
    {
      title: "My Workout Plans",
      url: "#",
      icon: Dumbbell,
      isActive: true,
      items: [
        {
          title: "Push",
          url: "#",
        },
        {
          title: "Pull",
          url: "#",
        },
        {
          title: "Legs",
          url: "#",
        },
      ],
    },
    {
      title: "My Diet Plans",
      url: "#",
      icon: Apple,
      isActive: true,
      items: [
        {
          title: "Breakfast",
          url: "#",
        },
        {
          title: "Lunch",
          url: "#",
        },
        {
          title: "Dinner",
          url: "#",
        },
      ],
    },
  ],
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: Map,
    },
  ],
}
type Props = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  imageUrl: string | null;
} | null;

export function AppSidebar({ user, ...props }: React.ComponentProps<typeof Sidebar> & { user: Props }) {
   
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="pl-4 pt-6 pb-2"/>
      <SidebarContent>
        <NavMain items={data.navMain} />
        {/* <NavProjects projects={data.projects} /> */}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
