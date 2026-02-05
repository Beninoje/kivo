import GenerateClientPage from '@/components/generate-dashboard/generate-client'
import { currentUser } from '@clerk/nextjs/server';
import React from 'react'

type Props = {}

const VoicePlanPage = async (props: Props) => {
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

export default VoicePlanPage