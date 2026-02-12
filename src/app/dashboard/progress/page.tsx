import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import ProgressClient from '@/components/dashboard/progress/progress-client'
import { getCurrentUser } from '@/actions/me'

const Progress = async () => {
  const userDB = await getCurrentUser();
  const plainUser = userDB
    ? {
        id: userDB?.id.toString(),
        firstName: userDB?.firstName,
        lastName: userDB?.lastName,
        email: userDB?.email,
        plans: userDB?.plans || [],
        fitnessProfile: userDB?.fitnessProfile || null,
      }
    : null;
  return (
    <ProgressClient user={plainUser} />
  )
}

export default Progress