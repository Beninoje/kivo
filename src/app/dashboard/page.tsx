import React from 'react';
import ClientDashboard from '@/components/dashboard/client-dashboard';
import { currentUser } from '@clerk/nextjs/server';

import { getCurrentUser } from '@/actions/me';
import { prisma } from '@/lib/prisma';




const HomeDashboard = async () => {
  const user = await currentUser();
  const userDB = await getCurrentUser();
  
  console.log("USER DB:", userDB);
  const plainUser = user
    ? {
        id: userDB?.id,
        firstName: userDB?.firstName,
        lastName: userDB?.lastName,
        email: userDB?.email,
        plans: userDB?.plans?.map(plan => ({ id: plan.id, name: plan.name })) || [],
      }
    : null;

  return (
    <ClientDashboard user={plainUser}/>
  )
}

export default HomeDashboard;
