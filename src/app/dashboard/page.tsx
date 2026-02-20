import React from 'react';
import ClientDashboard from '@/components/dashboard/client-dashboard';
import { currentUser } from '@clerk/nextjs/server';

import { getCurrentUser } from '@/actions/me';
import { prisma } from '@/lib/prisma';
import type { DietPlan, WorkoutPlan } from '@/constants/types';

export const dynamic = "force-dynamic";




const HomeDashboard = async () => {
  const userDB = await getCurrentUser();
  
  console.log("USER DB:", userDB);
  const plainUser = userDB
    ? {
        id: userDB!.id!.toString(),
        firstName: userDB?.firstName ?? null,
        lastName: userDB?.lastName ?? null,
        email: userDB?.email ?? null,
        plans: (userDB?.plans || []).map((plan) => ({
          ...plan,
          workoutPlan: plan.workoutPlan as unknown as WorkoutPlan,
          dietPlan: plan.dietPlan as unknown as DietPlan,
        })),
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
