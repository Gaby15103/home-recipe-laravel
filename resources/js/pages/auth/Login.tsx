import { Form, Link } from '@inertiajs/react';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/../lib/utils';
import type {ReactNode} from "react";
import PublicLayout from "@/layouts/PublicLayout";
import Welcome from "@/pages/Welcome";

export default function Login() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
            <div className="w-full max-w-md rounded-xl border bg-card p-8 shadow-lg transition-all">
                <div className="mb-8 flex flex-col space-y-2 text-center">
                    <h2 className="text-2xl font-bold tracking-tight">
                        Welcome back
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Sign in to your account to continue
                    </p>
                </div>

                <Form
                    action="/login"
                    method="post"
                    resetOnError={['password']}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            {errors.form && (
                                <Alert
                                    variant="destructive"
                                    className="mb-6 animate-in fade-in zoom-in duration-200"
                                >
                                    <AlertTitle className="whitespace-normal break-words">
                                        {errors.form}
                                    </AlertTitle>
                                </Alert>
                            )}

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
                                    required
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
                                <div className="flex items-center justify-between">
                                    <Label
                                        htmlFor="password"
                                        className="text-xs font-semibold uppercase text-muted-foreground/70"
                                    >
                                        Password
                                    </Label>
                                    <Link
                                        href="/forgot-password"
                                        className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    required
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
                                className="mt-2 h-11 w-full font-semibold transition-all hover:bg-primary/90"
                            >
                                {processing ? 'Signing in...' : 'Sign in'}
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
                            Don't have an account?
                        </span>
                    </div>
                </div>

                <p className="mt-4 text-center text-sm">
                    <Link
                        href="/register"
                        className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}
Login.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;