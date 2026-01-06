import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { base, handwriting, heading } from "../constants";
import { cn, generateMetadata } from "../utils";
import Providers from "@/components/global/providers";
export const metadata = generateMetadata();

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body
                className={cn(
                    "min-h-dvh bg-background text-foreground font-base antialiased overflow-x-hidden dark",
                    base.variable,
                    heading.variable,
                    handwriting.variable,
                )}
            >
                <Providers>
                    <Toaster richColors theme="dark" position="top-right" />
                    {children}
                </Providers>
            </body>
        </html>
    );
};