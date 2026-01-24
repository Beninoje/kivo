import GenerateClientPage from '@/components/generate-dashboard/generate-client'
import { Button } from '@/components/ui/button'
import { useUser } from '@clerk/nextjs'
import { currentUser } from '@clerk/nextjs/server'
import { Bot } from 'lucide-react'
import React from 'react'

const Generate = async () => {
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
    <GenerateClientPage user={plainUser} />
  )
}

export default Generate