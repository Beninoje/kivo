import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { base, handwriting, heading } from "../constants";
import { cn, generateMetadata } from "../utils";
import { ClerkProvider } from "@clerk/nextjs";
import Providers from "@/components/providers/trpc-provider";
import KivoChatBot from "@/components/dashboard/chat-bot/kiv-chat-bot";
export const metadata = generateMetadata();

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <ClerkProvider>
            <Providers>
                    <html lang="en" className="scrollbar" suppressHydrationWarning>
                        <body
                            className={cn(
                                "min-h-dvh bg-background text-foreground font-base antialiased overflow-x-hidden dark",
                                base.variable,
                                heading.variable,
                                handwriting.variable,
                            )}
                            suppressHydrationWarning
                        >
                            <Toaster richColors position="bottom-right" />
                            {children}
                        </body>
                    </html>
            </Providers>
        </ClerkProvider>
    );
};