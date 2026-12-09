import { Form, Link } from '@inertiajs/react';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/../lib/utils';
import type {ReactNode} from "react";
import PublicLayout from "@/layouts/PublicLayout";
import Login from "@/pages/auth/Login";

export default function Register() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
            <div className="w-full max-w-md rounded-xl border bg-card p-8 shadow-lg transition-all">
                <div className="mb-8 flex flex-col space-y-2 text-center">
                    <h2 className="text-2xl font-bold tracking-tight">
                        Create an account
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Enter your details below to create your account
                    </p>
                </div>

                <Form action="/register" method="post" className="space-y-4">
                    {({ errors, processing }) => (
                        <>
                            {errors.form && (
                                <Alert
                                    variant="destructive"
                                    className="mb-6 animate-in fade-in zoom-in duration-200"
                                >
                                    <AlertTitle>{errors.form}</AlertTitle>
                                </Alert>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <Label
                                        htmlFor="first_name"
                                        className="text-xs font-semibold uppercase text-muted-foreground/70"
                                    >
                                        First Name
                                    </Label>
                                    <Input
                                        id="first_name"
                                        name="first_name"
                                        autoComplete="given-name"
                                        placeholder="Jean"
                                        className={cn(
                                            errors.first_name && 'border-destructive',
                                        )}
                                    />
                                    {errors.first_name && (
                                        <p className="text-[10px] font-medium text-destructive">
                                            {errors.first_name}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1">
                                    <Label
                                        htmlFor="last_name"
                                        className="text-xs font-semibold uppercase text-muted-foreground/70"
                                    >
                                        Last Name
                                    </Label>
                                    <Input
                                        id="last_name"
                                        name="last_name"
                                        autoComplete="family-name"
                                        placeholder="Dupont"
                                        className={cn(
                                            errors.last_name && 'border-destructive',
                                        )}
                                    />
                                    {errors.last_name && (
                                        <p className="text-[10px] font-medium text-destructive">
                                            {errors.last_name}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Label
                                    htmlFor="username"
                                    className="text-xs font-semibold uppercase text-muted-foreground/70"
                                >
                                    Username
                                </Label>
                                <Input
                                    id="username"
                                    name="username"
                                    autoComplete="username"
                                    placeholder="gaby15103"
                                    className={cn(
                                        errors.username && 'border-destructive',
                                    )}
                                />
                                {errors.username && (
                                    <p className="text-[10px] font-medium text-destructive">
                                        {errors.username}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1">
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-semibold uppercase text-muted-foreground/70"
                                >
                                    Email
                                </Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="name@example.com"
                                    className={cn(
                                        errors.email && 'border-destructive',
                                    )}
                                />
                                {errors.email && (
                                    <p className="text-[10px] font-medium text-destructive">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1">
                                <Label
                                    htmlFor="email_confirmation"
                                    className="text-xs font-semibold uppercase text-muted-foreground/70"
                                >
                                    Confirm Email
                                </Label>
                                <Input
                                    id="email_confirmation"
                                    name="email_confirmation"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="Confirm your email"
                                    className={cn(
                                        errors.email_confirmation &&
                                        'border-destructive',
                                    )}
                                />
                                {errors.email_confirmation && (
                                    <p className="text-[10px] font-medium text-destructive">
                                        {errors.email_confirmation}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1">
                                <Label
                                    htmlFor="password"
                                    className="text-xs font-semibold uppercase text-muted-foreground/70"
                                >
                                    Password
                                </Label>
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="••••••••"
                                    className={cn(
                                        errors.password && 'border-destructive',
                                    )}
                                />
                                {errors.password && (
                                    <p className="text-[10px] font-medium text-destructive">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-11 w-full font-semibold transition-all hover:bg-primary/90"
                            >
                                {processing
                                    ? 'Creating account...'
                                    : 'Create account'}
                            </Button>
                        </>
                    )}
                </Form>

                <div className="relative mt-8">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-card px-2 text-muted-foreground">
                            Already have an account?
                        </span>
                    </div>
                </div>

                <p className="mt-4 text-center text-sm">
                    <Link
                        href="/login"
                        className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
Register.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;