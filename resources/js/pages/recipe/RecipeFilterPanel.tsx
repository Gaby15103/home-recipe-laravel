import { useState } from "react";
import {
    Calendar,
    ChefHat,
    ChevronDown,
    Clock,
    RotateCcw,
    Search,
    SlidersHorizontal,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { RecipeFilter } from "@/types/Recipe";

interface RecipeFilterPanelProps {
    value: RecipeFilter;
    onChange: (next: RecipeFilter) => void;
    onSearch: () => void;
    onReset: () => void;
}

function parseOptionalInt(raw: string): number | null {
    if (raw.trim() === "") return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
}

export function RecipeFilterPanel({
                                      value,
                                      onChange,
                                      onSearch,
                                      onReset,
                                  }: RecipeFilterPanelProps) {
    const [open, setOpen] = useState(false);

    const ingredientText = (value.ingredient ?? []).join(", ");

    const activeAdvancedCount = [
        Boolean(value.tags?.trim()),
        value.min_prep != null || value.max_prep != null,
        value.min_cook != null || value.max_cook != null,
        value.min_steps != null || value.max_steps != null,
        Boolean(value.date_from) || Boolean(value.date_to),
    ].filter(Boolean).length;

    function patch(partial: Partial<RecipeFilter>) {
        onChange({ ...value, ...partial });
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row">
                <div className="relative flex-1">
                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={value.search ?? ""}
                        onChange={(e) => patch({ search: e.target.value })}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") onSearch();
                        }}
                        placeholder="Search recipes..."
                        className="h-11 w-full bg-background pl-10 shadow-sm focus-visible:ring-primary"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
                    <Input
                        value={ingredientText}
                        onChange={(e) =>
                            patch({
                                ingredient: e.target.value
                                    .split(",")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                            })
                        }
                        placeholder="Ingredients (comma-separated)"
                        className="h-11 min-w-[200px] flex-1 bg-background md:w-64"
                    />

                    <div className="flex w-full gap-2 md:w-auto">
                        <Button
                            type="button"
                            onClick={onSearch}
                            className="h-11 flex-1 bg-primary font-bold text-primary-foreground shadow-md hover:bg-primary/90 md:flex-none md:px-6"
                        >
                            <Search className="mr-2 h-4 w-4" />
                            <span>Search</span>
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={onReset}
                            className="h-11 border-input px-3 text-muted-foreground hover:bg-muted"
                            title="Reset"
                        >
                            <RotateCcw className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            <div className="overflow-hidden rounded-xl border bg-muted/30">
                <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between px-4 py-6 hover:bg-muted/50"
                >
                    <div className="flex items-center gap-2 text-foreground/80">
                        <SlidersHorizontal className="h-4 w-4 text-primary" />
                        <span className="text-sm font-semibold">Advanced filters</span>
                        {activeAdvancedCount > 0 && (
                            <Badge variant="secondary" className="ml-2 border-none bg-primary/10 text-primary">
                                {activeAdvancedCount}
                            </Badge>
                        )}
                    </div>
                    <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    />
                </Button>

                {open && (
                    <div className="px-4 pt-2 pb-6">
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                            <div className="space-y-4 rounded-lg border border-transparent bg-background/50 p-3 transition-colors hover:border-primary/10">
                                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-primary uppercase">
                                    <Clock className="h-4 w-4" />
                                    Time
                                </div>
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="ml-1 text-[10px] font-bold text-muted-foreground/70 uppercase">
                                                Prep min
                                            </Label>
                                            <Input
                                                type="number"
                                                value={value.min_prep ?? ""}
                                                onChange={(e) => patch({ min_prep: parseOptionalInt(e.target.value) })}
                                                placeholder="Min"
                                                className="h-9 bg-background text-sm"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="ml-1 text-[10px] font-bold text-muted-foreground/70 uppercase">
                                                Prep max
                                            </Label>
                                            <Input
                                                type="number"
                                                value={value.max_prep ?? ""}
                                                onChange={(e) => patch({ max_prep: parseOptionalInt(e.target.value) })}
                                                placeholder="Max"
                                                className="h-9 bg-background text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="ml-1 text-[10px] font-bold text-muted-foreground/70 uppercase">
                                                Cook min
                                            </Label>
                                            <Input
                                                type="number"
                                                value={value.min_cook ?? ""}
                                                onChange={(e) => patch({ min_cook: parseOptionalInt(e.target.value) })}
                                                placeholder="Min"
                                                className="h-9 bg-background text-sm"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="ml-1 text-[10px] font-bold text-muted-foreground/70 uppercase">
                                                Cook max
                                            </Label>
                                            <Input
                                                type="number"
                                                value={value.max_cook ?? ""}
                                                onChange={(e) => patch({ max_cook: parseOptionalInt(e.target.value) })}
                                                placeholder="Max"
                                                className="h-9 bg-background text-sm"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 rounded-lg border border-transparent bg-background/50 p-3 transition-colors hover:border-primary/10">
                                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-primary uppercase">
                                    <ChefHat className="h-4 w-4" />
                                    Complexity
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <Label className="ml-1 text-[10px] font-bold text-muted-foreground/70 uppercase">
                                            Steps min
                                        </Label>
                                        <Input
                                            type="number"
                                            value={value.min_steps ?? ""}
                                            onChange={(e) => patch({ min_steps: parseOptionalInt(e.target.value) })}
                                            placeholder="Min"
                                            className="h-9 bg-background text-sm"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="ml-1 text-[10px] font-bold text-muted-foreground/70 uppercase">
                                            Steps max
                                        </Label>
                                        <Input
                                            type="number"
                                            value={value.max_steps ?? ""}
                                            onChange={(e) => patch({ max_steps: parseOptionalInt(e.target.value) })}
                                            placeholder="Max"
                                            className="h-9 bg-background text-sm"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="ml-1 text-[10px] font-bold text-muted-foreground/70 uppercase">
                                        Tags (comma-separated)
                                    </Label>
                                    <Input
                                        value={value.tags ?? ""}
                                        onChange={(e) => patch({ tags: e.target.value })}
                                        placeholder="quick, dinner, soup"
                                        className="h-9 bg-background text-sm"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4 rounded-lg border border-transparent bg-background/50 p-3 transition-colors hover:border-primary/10">
                                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-primary uppercase">
                                    <Calendar className="h-4 w-4" />
                                    Dates
                                </div>
                                <div className="space-y-3">
                                    <div className="space-y-1.5">
                                        <Label className="ml-1 text-[10px] font-bold text-muted-foreground/70 uppercase">
                                            From
                                        </Label>
                                        <Input
                                            type="date"
                                            value={value.date_from ?? ""}
                                            onChange={(e) => patch({ date_from: e.target.value || null })}
                                            className="h-9 w-full bg-background text-sm"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="ml-1 text-[10px] font-bold text-muted-foreground/70 uppercase">
                                            To
                                        </Label>
                                        <Input
                                            type="date"
                                            value={value.date_to ?? ""}
                                            onChange={(e) => patch({ date_to: e.target.value || null })}
                                            className="h-9 w-full bg-background text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}