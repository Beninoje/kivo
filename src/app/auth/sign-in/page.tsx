// import { Icons, SignUpForm } from "@/components";
import Image from "next/image";
import Link from "next/link";
import SignUpPage from "../sign-up/page";
import SignInForm from "@/components/auth/signin-form";

const SignInPage = () => {
    return (
        <div className="flex flex-col items-start max-w-lg mx-auto h-dvh overflow-hidden pt-4 md:pt-20">
            <div className="flex items-center w-full py-8 border-b border-border/80">
                <Link href="/" className="flex items-center gap-x-2">
                    {/* <Icons.logo className="w-9 h-9" /> */}
                    <Image src="/icons/kivo.png" alt="Kivo Logo" width={24} height={24} />
                    <h1 className="text-lg font-medium">
                        Kivo
                    </h1>
                </Link>
            </div>

            <SignInForm />

            <div className="flex items-start mt-auto border-t border-border/80 py-6 w-full">
                <p className="text-sm text-muted-foreground">
                    Don't have an account?{" "}
                    <Link href="/auth/sign-up" className="text-primary">
                        Sign Up
                    </Link>
                </p>
            </div>
        </div>
    )
};

export default SignInPage