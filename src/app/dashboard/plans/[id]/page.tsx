import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, ChevronDownIcon } from 'lucide-react'
import { trpc } from '@/utils/trpc'
import { prisma } from '@/lib/prisma'
import { PlanIdUI } from '@/components/dashboard/plan/plan-id'

type Props = {
  params: {
    id: string;
  };
}

const PlanId = async ({params}: Props) => {
    const { id } = params;

    const plan = await prisma.plan.findUnique({
      where: {
        id: Number(id),
      },
    });
    console.log("Plan: ", plan);
  return (
    <PlanIdUI plan={plan!}/>
  )
}

export default PlanId