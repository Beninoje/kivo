import { base, handwriting, heading } from "../constants";
import { cn, generateMetadata } from "../utils";
import "./globals.css";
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
                    "min-h-screen bg-background text-foreground antialiased font-heading overflow-x-hidden !scrollbar-hide",
                    base.variable,
                    heading.variable,
                    handwriting.variable,
                )}
            >
                    {/* <Toaster richColors theme="dark" position="top-right" /> */}
                    {children}
            </body>
        </html>
    );
};