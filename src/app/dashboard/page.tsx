import React from 'react';
import ClientDashboard from '@/components/dashboard/client-dashboard';
import { currentUser } from '@clerk/nextjs/server';
import Wrapper from '@/components/global/wrapper';
import { useUser } from '@clerk/nextjs';
import { CalorieBarChart } from '@/components/dashboard/calorie-bar-chart';
import { DataTable } from '@/components/dashboard/data-table';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChartPieChart } from '@/components/dashboard/calorie-pie-chart';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { IconDotsVertical } from '@tabler/icons-react';
import { User } from '@/generated/prisma/client';




const HomeDashboard = async () => {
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
    <ClientDashboard user={plainUser}/>
  )
}

export default HomeDashboard;
