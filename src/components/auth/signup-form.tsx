"use client"
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'
import { useSignUp } from '@clerk/nextjs';
import { toast } from 'sonner';
import { Label } from '../ui/label';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '../ui/input-otp';
import { Button } from '../ui/button';
import { Eye, EyeOff, LoaderIcon } from 'lucide-react';
import { Input } from '../ui/input';
import { trpc } from '@/utils/trpc';
import { createUser } from '@/actions/auth/create-user';

const SignupForm = () => {
    const router = useRouter();
    const {signUp, isLoaded, setActive } = useSignUp();
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [firstName, setFirstName] = useState<string>('');
    const [lastName, setLastName] = useState<string>('');
    const [optCode, setOptCode] = useState<string>('');
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isVerifying, setIsVerifying] = useState<boolean>(false);
    

    const handleSignUp = async (e: React.FormEvent) => {

        e.preventDefault();
        if (!email || !password || !firstName || !lastName){
            toast.error("Please fill all the fields");
            return;
        };
        setIsLoading(true);
        try {

             await signUp!.create({
                emailAddress: email,
                password: password,
                firstName: firstName,
                lastName: lastName,
            });

            await signUp!.prepareEmailAddressVerification({ strategy: 'email_code' });

            toast.success("Verfication code sent to your email");

            setIsVerifying(true);

        } catch (error:any) {
            console.log(JSON.stringify(error, null, 2));

            switch (error.errors[0]?.code) {
                case "form_identifier_exists":
                    toast.error("This email is already registered. Please sign in.");
                    break;
                case "form_password_pwned":
                    toast.error("The password is too common. Please choose a stronger password.");
                    break;
                case "form_param_format_invalid":
                    toast.error("Invalid email address. Please enter a valid email address.");
                    break;
                case "form_password_length_too_short":
                    toast.error("Password is too short. Please choose a longer password.");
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
        if(!optCode || optCode.length !== 6){
            toast.error("Please enter the 6-digit verification code");
            return;
        }
        try {
         setIsLoading(true);
         const completeSignUp = await signUp!.attemptEmailAddressVerification({
            code: optCode,
         });
         if(completeSignUp.status === "complete"){
            await setActive!({ session: completeSignUp.createdSessionId });
            
            // await createUser({
            //     firstName,
            //     lastName,
            //     email,
            //     clerkId: completeSignUp.createdUserId || '',
            // });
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
                        value={optCode}
                        disabled={!isLoaded || isLoading}
                        onChange={(e) => setOptCode(e)}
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
                        onClick={(e) => {
                            e.preventDefault();
                            signUp?.prepareEmailAddressVerification({
                                strategy: "email_code",
                            });
                            toast.success("Verification code resent to your email.");
                        }}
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
                Create an account
            </h2>

            <form onSubmit={handleSignUp} className="w-full">
                <div className="flex items-center gap-2">
                    <div className="mt-4 space-y-2 w-full">
                        <Label htmlFor="firstName">
                            First Name
                        </Label>
                        <Input
                            id="firstName"
                            type="text"
                            value={firstName}
                            disabled={!isLoaded}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="Enter your first name"
                            className="w-full focus-visible:border-foreground"
                        />
                    </div>
                    <div className="mt-4 space-y-2 w-full">
                        <Label htmlFor="lastName">
                            Last Name
                        </Label>
                        <Input
                            id="lastName"
                            type="text"
                            value={lastName}
                            disabled={!isLoaded}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="Enter your last name"
                            className="w-full focus-visible:border-foreground"
                        />
                    </div>
                </div>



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
                            className="absolute  right-1"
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

export default SignupForm