import React from 'react';
import ClientDashboard from '@/components/dashboard/client-dashboard';
import { currentUser } from '@clerk/nextjs/server';

import { getCurrentUser } from '@/actions/me';
import { prisma } from '@/lib/prisma';




const HomeDashboard = async () => {
  const userDB = await getCurrentUser();
  
  console.log("USER DB:", userDB);
  const plainUser = userDB
    ? {
        id: userDB!.id!.toString(),
        firstName: userDB?.firstName,
        lastName: userDB?.lastName,
        email: userDB?.email,
        plans: userDB?.plans || [],
        calorieLogs: userDB?.calorieLogs || [],
        weightLogs: userDB?.weightLogs || [],
        workoutSessions: userDB?.workoutSessions || [],
      }
    : null;

  return (
    <ClientDashboard user={plainUser}/>
  )
}

export default HomeDashboard;
