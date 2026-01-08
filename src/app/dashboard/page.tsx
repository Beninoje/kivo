'use client';
import React from 'react';
import { useUser } from '@clerk/nextjs';
import SignOutButton from '@/components/auth/sign-out-button';

const Dashboard = () => {
  const { user, isLoaded } = useUser(); // ✅ include isLoaded

  // Wait for Clerk to load the user
  if (!isLoaded) return <p>Loading...</p>;

  // If the user is not signed in
  if (!user) return <p>Please log in to view your dashboard</p>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p>Welcome, {user.firstName} {user.lastName}!</p>
      <p>Email: {user.primaryEmailAddress?.emailAddress}</p>
      <SignOutButton />
    </div>
  );
};

export default Dashboard;
