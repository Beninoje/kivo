'use client'
import React from 'react'
import { Button } from '../ui/button'
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';

const SignOutButton = () => {
    const { signOut } = useAuth();
    const router = useRouter();

    const handleSignOut = async () => {
        await signOut();
        router.push('/'); 
    };
  return (
    <Button className="mt-4" onClick={handleSignOut}>Sign Out</Button>
  )
}

export default SignOutButton