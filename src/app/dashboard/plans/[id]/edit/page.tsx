import EditPlanUI from '@/components/dashboard/plan/edit-plan';
import { prisma } from '@/lib/prisma';
import { usePathname } from 'next/navigation';
import React from 'react'

type Props = {
  params: {
    id: string;
  };
}

const EditPlanPage = async ({params}: Props) => {
    const { id } = await params;
    
    const plan = await prisma.plan.findUnique({
      where: {
        id: Number(id),
      },
    });
  return (
    <EditPlanUI plan={plan!} />
  )
}

export default EditPlanPage