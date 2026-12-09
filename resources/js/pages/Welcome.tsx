import {ReactNode, useEffect, useState} from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Clock,
    Flame,
    Plus,
    Search,
    Users,
    Utensils,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { User } from '@/types/User';
import PublicLayout from "@/layouts/PublicLayout";

interface RecipeItem {
    id: string | number;
    title: string;
    image_url?: string | null;
    prep_time_minutes?: number | null;
    cook_time_minutes?: number | null;
    servings?: number | null;
}

interface PageProps {
    auth?: {
        user?: User | null;
    };
    recentRecipes?: RecipeItem[];
    [key: string]: unknown;
}

// Replace with your React i18n hook when ready
function t(key: string, params?: Record<string, string | number | undefined>): string {
    if (key === 'Home.WelcomeBack' && params?.username) {
        return `Welcome back, ${params.username}`;
    }
    return key;
}

function getRecipeImageSrc(imageUrl?: string | null): string | null {
    const raw = imageUrl?.trim();
    if (!raw) return null;
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;

    const clean = raw
        .replace(/^\/+/, '')
        .replace(/^(public\/|storage\/)+/, '');

    return clean ? `/storage/${clean}` : null;
}

export default function Welcome() {
    const { props } = usePage<PageProps>();
    const user = props.auth?.user ?? null;
    const isAuthenticated = Boolean(user);

    const [recentRecipes, setRecentRecipes] = useState<RecipeItem[]>(
        props.recentRecipes ?? [],
    );
    const [isLoading, setIsLoading] = useState<boolean>(!props.recentRecipes);

    useEffect(() => {
        if (props.recentRecipes) {
            setRecentRecipes(props.recentRecipes);
            setIsLoading(false);
            return;
        }

        let cancelled = false;

        async function loadRecentRecipes() {
            try {
                // Adjust endpoint to match your Rust backend route (e.g. /api/recipes/recent)
                const res = await fetch('/api/recipes?limit=4');
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data.recipes ?? data.data ?? []);
                if (!cancelled) {
                    setRecentRecipes(list.slice(0, 4));
                }
            } catch (err) {
                console.error('Failed to fetch recent recipes:', err);
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        loadRecentRecipes();
        return () => {
            cancelled = true;
        };
    }, [props.recentRecipes]);

    return (
        <div className="space-y-12 pb-10">
            {isAuthenticated ? (
                <section className="space-y-12">
                    <div className="flex flex-col gap-2">
                        <div className="mb-2 inline-flex w-fit items-center rounded-full border bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                            {t('Home.BadgeNew')} 🚀
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
                            {"WelcomeBack"+user?.username } 🍳
                        </h1>
                        <p className="max-w-2xl text-lg text-muted-foreground">
                            Ready To Cook
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        <Card className="group cursor-pointer border-primary/20 bg-primary/5 transition-all hover:scale-[1.02] hover:bg-primary/10">
                            <Link href="/recipes/create" className="block h-full">
                                <CardHeader>
                                    <div className="mb-2 w-fit rounded-lg bg-primary p-2 text-primary-foreground">
                                        <Plus className="h-6 w-6" />
                                    </div>
                                    <CardTitle>Create Recipe</CardTitle>
                                    <CardDescription>
                                        Share a new culinary masterpiece with the world.
                                    </CardDescription>
                                </CardHeader>
                            </Link>
                        </Card>

                        <Card className="cursor-pointer transition-all hover:scale-[1.02] hover:bg-accent">
                            <Link href="/recipes" className="block h-full">
                                <CardHeader>
                                    <div className="mb-2 w-fit rounded-lg bg-orange-500 p-2 text-white">
                                        <BookOpen className="h-6 w-6" />
                                    </div>
                                    <CardTitle>My Library</CardTitle>
                                    <CardDescription>
                                        Browse the recipes you've saved and created.
                                    </CardDescription>
                                </CardHeader>
                            </Link>
                        </Card>

                        <Card className="cursor-pointer transition-all hover:scale-[1.02] hover:bg-accent">
                            <Link href="/recipes" className="block h-full">
                                <CardHeader>
                                    <div className="mb-2 w-fit rounded-lg bg-blue-500 p-2 text-white">
                                        <Search className="h-6 w-6" />
                                    </div>
                                    <CardTitle>Explore</CardTitle>
                                    <CardDescription>
                                        Discover trending recipes from other home chefs.
                                    </CardDescription>
                                </CardHeader>
                            </Link>
                        </Card>
                    </div>

                    <div className="pt-4">
                        <div className="mb-6 flex items-center justify-between border-b pb-4">
                            <h2 className="text-2xl font-semibold tracking-tight">
                                Recently Added
                            </h2>
                            <Button
                                variant="ghost"
                                className="text-primary hover:text-primary"
                                render={<Link href="/recipes" />}
                            >
                                View All →
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {isLoading ? (
                                Array.from({ length: 4 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="animate-pulse rounded-xl border bg-card p-2"
                                    >
                                        <div className="mb-3 aspect-video rounded-lg bg-muted" />
                                        <div className="space-y-2 px-2">
                                            <div className="h-4 w-3/4 rounded bg-muted" />
                                            <div className="h-3 w-1/2 rounded bg-muted" />
                                        </div>
                                    </div>
                                ))
                            ) : (
                                recentRecipes.map((recipe) => {
                                    const imgSrc = getRecipeImageSrc(recipe.image_url);
                                    const totalMinutes =
                                        (recipe.prep_time_minutes ?? 0) +
                                        (recipe.cook_time_minutes ?? 0);

                                    return (
                                        <Link
                                            key={recipe.id}
                                            href={`/recipes/${recipe.id}`}
                                            className="group relative rounded-xl border bg-card p-2 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
                                        >
                                            <div className="mb-3 aspect-video overflow-hidden rounded-lg bg-muted">
                                                {imgSrc ? (
                                                    <img
                                                        src={imgSrc}
                                                        alt={recipe.title}
                                                        className="h-full w-full object-cover transition-transform group-hover:scale-110"
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                                                        <Utensils className="h-10 w-10" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="px-2 pb-2">
                                                <h3 className="mb-2 truncate font-medium leading-none">
                                                    {recipe.title}
                                                </h3>
                                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />
                                                        {totalMinutes}m
                                                    </span>
                                                    {recipe.servings != null && (
                                                        <span className="flex items-center gap-1">
                                                            <Flame className="h-3 w-3" />
                                                            {recipe.servings}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    <div className="mt-16 rounded-3xl border border-dashed bg-muted/30 p-8">
                        <h3 className="mb-8 text-center text-lg font-medium uppercase tracking-widest text-muted-foreground">
                            {t('Home.FeaturesTitle') || 'Discover More'}
                        </h3>
                        <div className="grid grid-cols-1 gap-12 sm:grid-cols-3">
                            <div className="flex flex-col items-center space-y-3 text-center">
                                <div className="rounded-2xl border bg-background p-3 shadow-sm">
                                    <Users className="h-6 w-6 text-primary" />
                                </div>
                                <h4 className="font-bold">{t('Home.Feature1Title')}</h4>
                                <p className="text-sm text-muted-foreground">
                                    {t('Home.Feature1Desc')}
                                </p>
                            </div>
                            <div className="flex flex-col items-center space-y-3 text-center">
                                <div className="rounded-2xl border bg-background p-3 shadow-sm">
                                    <Flame className="h-6 w-6 text-orange-500" />
                                </div>
                                <h4 className="font-bold">{t('Home.Feature2Title')}</h4>
                                <p className="text-sm text-muted-foreground">
                                    {t('Home.Feature2Desc')}
                                </p>
                            </div>
                            <div className="flex flex-col items-center space-y-3 text-center">
                                <div className="rounded-2xl border bg-background p-3 shadow-sm">
                                    <Clock className="h-6 w-6 text-blue-500" />
                                </div>
                                <h4 className="font-bold">{t('Home.Feature3Title')}</h4>
                                <p className="text-sm text-muted-foreground">
                                    {t('Home.Feature3Desc')}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            ) : (
                <section className="flex flex-col items-center justify-center px-4 py-20 text-center">
                    <div className="mb-6 inline-flex items-center rounded-full border bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground transition-colors">
                        New: Version 2.0 is live! 🚀
                    </div>
                    <h1 className="mb-6 bg-linear-to-r from-primary to-orange-600 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl">
                        Home Recipes
                    </h1>
                    <p className="mb-10 max-w-2xl text-xl leading-relaxed text-muted-foreground">
                        Browse delicious homemade recipes and manage your own cookbook.
                    </p>

                    <div className="flex w-full flex-col justify-center gap-4 sm:flex-row">
                        <Button
                            size="lg"
                            className="h-12 w-full px-10 text-lg sm:w-auto"
                            render={<Link href="/login" />}
                        >
                            Login
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="h-12 w-full px-10 text-lg sm:w-auto"
                            render={<Link href="/register" />}
                        >
                            Register
                        </Button>
                    </div>

                    <div className="mt-24 grid w-full max-w-4xl grid-cols-1 gap-8 border-t pt-12 text-left sm:grid-cols-3">
                        <div className="space-y-2">
                            <Users className="h-8 w-8 text-primary" />
                            <h3 className="font-bold">Community Driven</h3>
                            <p className="text-sm text-muted-foreground">
                                Join thousands of home cooks sharing their family secrets.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Flame className="h-8 w-8 text-orange-500" />
                            <h3 className="font-bold">Scale & Save</h3>
                            <p className="text-sm text-muted-foreground">
                                Automatically adjust portions and save recipes for offline use.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Clock className="h-8 w-8 text-blue-500" />
                            <h3 className="font-bold">Meal Planning</h3>
                            <p className="text-sm text-muted-foreground">
                                Organize your week with our drag-and-drop recipe planner.
                            </p>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
}

Welcome.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;