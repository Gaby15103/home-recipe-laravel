import { Mail, Globe } from 'lucide-react';
import Github from '@/../images/GitHub.svg';
import { Link } from '@inertiajs/react';
import ApiStatus from '@/components/navigation/ApiStatus';

export default function Footer() {
    const currentYear = new Date().getFullYear();
    return (
        <footer className="w-full border-t bg-card mt-auto">
            <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="col-span-1 sm:col-span-2 lg:col-span-1">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="text-xl font-bold tracking-tight text-primary">
                                Home<span className="text-muted-foreground">Recipes</span>
                            </span>
                        </div>
                        <p className="text-sm text-muted-foreground max-w-xs">Description</p>
                        <div className="flex gap-4 mt-6">
                            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                                <img src={Github} alt="github" className="h-5 w-auto opacity-80 dark:invert" />
                            </a>
                            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                                <Mail className="h-5 w-5" />
                            </a>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
                            Navigation
                        </h3>
                        <ul className="space-y-2">
                            <li>
                                <Link
                                    href="/"
                                    className="text-sm text-muted-foreground hover:text-primary
                                transition-colors"
                                >
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/recipes"
                                    className="text-sm text-muted-foreground hover:text-primary
                            transition-colors"
                                >
                                    Recipes
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">Legal</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link
                                    href="/privacy"
                                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                                >
                                    Privacy
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/terms"
                                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                                >
                                    Terms
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/contact"
                                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                                >
                                    Contact
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <ApiStatus />
                </div>

                <div className="mt-10 border-t pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-xs text-muted-foreground">&copy; {currentYear} HomeRecipes. Rights</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Globe className="h-3 w-3" /> Made in Canada
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
