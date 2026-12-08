import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import laravel from '../../images/laravel.svg';

interface Props {
    laravelVersion: string;
}

const docsUrl = 'https://laravel.com/rust/docs';

export default function Welcome({ laravelVersion }: Props) {
    return (
        <div className="flex min-h-screen flex-col justify-between bg-background text-foreground">
            <header className="border-b">
                <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
                    <div className="flex items-center gap-2.5">
                        <img
                            src={laravel}
                            alt="Laravel"
                            className="h-5 w-auto opacity-80 dark:invert"
                        />
                        <span className="text-sm font-semibold tracking-tight">
                            Home Recipe
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" asChild>
                            <a href="/login">Sign in</a>
                        </Button>
                        <Button size="sm" asChild>
                            <a href="/register">Get started</a>
                        </Button>
                    </div>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
                <Card className="w-full max-w-lg">
                    <CardHeader>
                        <div className="flex items-center justify-between gap-2">
                            <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                Laravel Rust v{laravelVersion}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                Inertia + React
                            </span>
                        </div>
                        <CardTitle className="pt-2 text-2xl">
                            Home Recipe
                        </CardTitle>
                        <CardDescription>
                            Your family recipe vault, meal planning workspace, and
                            grocery list—backed by PostgreSQL and built for fast
                            everyday cooking.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        <Separator />
                        <div className="grid gap-3 text-sm sm:grid-cols-2">
                            <div className="rounded-lg border p-3">
                                <p className="font-medium">Recipes & Notes</p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Keep ingredients, steps, and family variations
                                    organized in one place.
                                </p>
                            </div>
                            <div className="rounded-lg border p-3">
                                <p className="font-medium">Meals & Lists</p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Plan weekly meals and turn recipes into clean
                                    shopping lists.
                                </p>
                            </div>
                        </div>
                    </CardContent>

                    <CardFooter className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <Button asChild>
                                <a href="/dashboard">Open workspace</a>
                            </Button>
                            <Button variant="outline" asChild>
                                <a
                                    href={docsUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    Documentation
                                </a>
                            </Button>
                        </div>
                    </CardFooter>
                </Card>
            </main>

            <footer className="border-t py-4">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-4 text-xs text-muted-foreground sm:px-6">
                    <span>Home Recipe</span>
                    <span>Laravel for Rust v{laravelVersion}</span>
                </div>
            </footer>
        </div>
    );
}