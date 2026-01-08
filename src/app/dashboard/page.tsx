import React from 'react';
import ClientDashboard from '@/components/dashboard/client-dashboard';
import { currentUser } from '@clerk/nextjs/server';

const Dashboard = () => {
  
  return (
    <ClientDashboard/>
  );
};

export default Dashboard;
