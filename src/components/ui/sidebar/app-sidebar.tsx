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
import useSWR from "swr"

// This is sample data.
const data = {
  navMain: [
    {
      title: "My Plans",
      url: "#",
      icon: Dumbbell,
      isActive: true,
      items: [
        {
          title: "Fat Loss Plan",
          url: "#",
        },
        {
          title: "Pull Plan",
          url: "#",
        },
        {
          title: "Legs Plan",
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
  plans: { id: number; name: string }[];
} | null;
const fetcher = (url: string) => fetch(url).then(res => res.json());
export function AppSidebar({ user, ...props }: React.ComponentProps<typeof Sidebar> & { user: Props }) {
   const { data: plans, error, mutate } = useSWR("/api/plans/get-all", fetcher, {
    fallbackData: user?.plans, // use server props first
  });
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="pl-4 pt-6 pb-2"/>
      <SidebarContent>
        <NavMain plans={plans || []} />
        {/* <NavProjects projects={data.projects} /> */}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
