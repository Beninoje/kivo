import Wrapper from '@/components/global/wrapper';
import { Toaster } from '@/components/ui/sonner';
import React from 'react';



interface Props {
    children: React.ReactNode
}

const MarketingLayout = ({ children }: Props) => {
    return (
        <Wrapper>
            <main className="mx-auto w-full relative">
                
                {children}
            </main>
        </Wrapper>
    );
};

export default MarketingLayout