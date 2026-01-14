"use client"
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'
import { useSignIn, useSignUp } from '@clerk/nextjs';
import { toast } from 'sonner';
import { Label } from '../ui/label';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '../ui/input-otp';
import { Button } from '../ui/button';
import { Eye, EyeOff, LoaderIcon } from 'lucide-react';
import { Input } from '../ui/input';

const SignInForm = () => {
    const router = useRouter();
    const {signIn, isLoaded, setActive } = useSignIn();
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [otpCode, setOtpCode] = useState<string>('');
    const [isVerifying, setIsVerifying] = useState<boolean>(false);
    const handleSignIn = async (e: React.FormEvent) => {

        e.preventDefault();
        if (!email || !password){
            toast.error("Email and Password are required!");
            return;
        };
        setIsLoading(true);
        try {

            const signInAttempt = await signIn!.create({
                identifier: email,
                password: password,
            });

            if(signInAttempt.status === "complete"){
                await setActive!({ session: signInAttempt!.createdSessionId });
                toast.success("Signed in successfully");
                router.push("/dashboard");
            }else if (signInAttempt.status === "needs_second_factor") {
                setIsVerifying(true)
                await signInAttempt.prepareSecondFactor({ strategy: "email_code" })
                return;
            }
            else{
                console.log(JSON.stringify(signInAttempt, null, 2));
                toast.error("Invalid email or password");
                setIsLoading(false);
            }

        } catch (error:any) {
            switch (error.errors[0]?.code) {
                case "form_identifier_not_found":
                    toast.error("This email is not registered. Please sign up first.");
                    break;
                case "form_password_incorrect":
                    toast.error("Incorrect password. Please try again.");
                    break;
                case "too_many_attempts":
                    toast.error("Too many attempts. Please try again later.");
                    break;
                default:
                    toast.error("An error occurred. Please try again");
                    break;
            }
            
        }finally{
            setIsLoading(false);
        }
    }
    const handleVerifyEmail = async (e: React.FormEvent) => {
            e.preventDefault();
            if(!otpCode || otpCode.length !== 6){
                toast.error("Please enter the 6-digit verification code");
                return;
            }
            try {
             setIsLoading(true);
             const completeVerification = await signIn!.attemptSecondFactor({
                strategy: "email_code",
                code: otpCode,
            });
             if(completeVerification.status === "complete"){
                await setActive!({ session: completeVerification.createdSessionId });
                
                toast.success("Account verified successfully");
                router.push("/dashboard");
             }
                
            } catch (error:any) {
                console.error('Error:', JSON.stringify(error, null, 2));
                toast.error("Something went wrong. Please try again later.");
            }finally{
                setIsLoading(false);
            }
        }
    

    return isVerifying ? (
        <div className="flex flex-col items-start w-full text-start gap-y-6 py-8 px-0.5">
                    <h2 className="text-2xl font-semibold">
                        Verify your account
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        To continue, please enter the 6-digit verification code we just sent to {email}.
                    </p>
                    <form onSubmit={handleVerifyEmail} className="w-full">
                        <div className="space-y-2 w-full pl-0.5">
                            <Label htmlFor="code">
                                Verification code
                            </Label>
                            <InputOTP
                                id="code"
                                name="code"
                                maxLength={6}
                                value={otpCode}
                                disabled={!isLoaded || isLoading}
                                onChange={(e) => setOtpCode(e)}
                                className="pt-2 flex w-full justify-center"
                            >
                                <InputOTPGroup>
                                    <InputOTPSlot index={0} />
                                    <InputOTPSlot index={1} />
                                    <InputOTPSlot index={2} />
                                    <InputOTPSlot index={3} />
                                    <InputOTPSlot index={4} />
                                    <InputOTPSlot index={5} />
                                </InputOTPGroup>
                            </InputOTP>
                        </div>
                        <div className="mt-4 w-full">
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full"
                            >
                                {isLoading ? (
                                    <LoaderIcon className="w-5 h-5 animate-spin" />
                                ) : "Verify code"}
                            </Button>
                        </div>
                        <p className="text-sm text-muted-foreground mt-4 flex justify-between items-center">
                            Didn&apos;t receive the code?{" "}
                            <Button
                                variant="outline"
                                className="text-primary p-0 !bg-transparent hover:underline"
                            >
                                Resend code
                            </Button>
                        </p>
                    </form>
                </div>
  ) : (
    <div className="flex flex-col items-start gap-y-6 py-8 w-full px-0.5">
            <h2 className="text-2xl font-semibold">
                Sign in to your account
            </h2>
            <form onSubmit={handleSignIn} className="w-full">
                <div className="mt-4 space-y-2 w-full">
                    <Label htmlFor="email">
                        Email
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        value={email}
                        disabled={!isLoaded}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="w-full focus-visible:border-foreground"
                    />
                </div>
                <div className="mt-4 space-y-2">
                    <Label htmlFor="password">
                        Password
                    </Label>
                    <div className="relative w-full">
                        <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            disabled={!isLoaded}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="w-full focus-visible:border-foreground"
                        />
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="absolute right-1"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ?
                                <EyeOff className="w-4 h-4" /> :
                                <Eye className="w-4 h-4" />
                            }
                        </Button>
                    </div>
                </div>
                <div className="mt-4 w-full">
                    <Button
                        type="submit"
                        disabled={!isLoaded}
                        className="w-full rounded-md"
                    >
                        {isLoading ? (
                            <LoaderIcon className="w-5 h-5 animate-spin" />
                        ) : "Continue"}
                    </Button>
                </div>
            </form>
        </div>
  )
}

export default SignInForm