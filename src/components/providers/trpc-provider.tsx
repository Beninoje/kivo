"use client";

import React, { useState } from 'react'
import { ClerkProvider } from '@clerk/nextjs'
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from '@trpc/client';
import { trpc } from '@/utils/trpc';

interface Props {
    children: React.ReactNode;
}

const Providers = ({ children }: Props) => {

    const [queryClient] = useState(()=> new QueryClient())
    const [trpcClient] = useState(()=>  
        trpc.createClient({
            links:[
                httpBatchLink({
                    url:"/api/trpc"
                })
            ]
        }))

    return (
        <trpc.Provider 
            client={trpcClient} 
            queryClient={queryClient}
        >
            <QueryClientProvider client={queryClient}>
                {children}
            </QueryClientProvider>
        </trpc.Provider>
    )
};

export default Providers