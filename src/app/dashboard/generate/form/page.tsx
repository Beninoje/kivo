import GenerateClientPage from '@/components/generate-dashboard/generate-client'
import GenerateFormPlanClient from '@/components/generate-dashboard/generate-plan-form-page';
import { currentUser } from '@clerk/nextjs/server';
import React from 'react'

type Props = {}

const FormPlanPage = async (props: Props) => {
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
    <GenerateFormPlanClient user={plainUser} />
  )
}

export default FormPlanPage