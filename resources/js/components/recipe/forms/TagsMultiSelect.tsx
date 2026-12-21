import { useEffect, useMemo, useState } from 'react';
import { i18n } from '@lingui/core';
import { Check, ChevronsUpDown, Plus, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/../lib/utils';
import type { InputTag } from '@/types/RecipeCreate';

export interface TagItem {
    id: string | number;
    name: string;
}

interface TagsMultiSelectProps {
    value: InputTag[];
    onChange: (next: InputTag[]) => void;
    allTags: TagItem[];
}

export function TagsMultiSelect({ value, onChange, allTags }: TagsMultiSelectProps) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (allTags.length === 0) return;
        let changed = false;
        const synced = value.map((item) => {
            if (item.type === 'New') {
                const match = allTags.find(
                    (t) => t.name.toLowerCase() === item.name.toLowerCase(),
                );
                if (match) {
                    changed = true;
                    return { type: 'Existing' as const, id: match.id };
                }
            }
            return item;
        });
        if (changed) onChange(synced);
    }, [allTags, value, onChange]);

    const filteredTags = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return allTags;
        return allTags.filter((t) => t.name.toLowerCase().includes(q));
    }, [allTags, search]);

    const canCreate = useMemo(() => {
        const term = search.trim();
        if (!term) return false;
        const inDb = allTags.some((t) => t.name.toLowerCase() === term.toLowerCase());
        const inSelected = value.some(
            (t) => t.type === 'New' && t.name.toLowerCase() === term.toLowerCase(),
        );
        return !inDb && !inSelected;
    }, [allTags, search, value]);

    function getLabel(item: InputTag): string {
        if (item.type === 'New') return item.name;
        return allTags.find((t) => t.id === item.id)?.name ?? i18n._('Loading...');
    }

    function toggleExisting(tag: TagItem) {
        const exists = value.some((t) => t.type === 'Existing' && t.id === tag.id);
        const next = exists
            ? value.filter((t) => !(t.type === 'Existing' && t.id === tag.id))
            : [...value, { type: 'Existing' as const, id: tag.id }];
        onChange(next);
        setSearch('');
    }

    function addNewTag() {
        const name = search.trim();
        if (!name) return;
        onChange([...value, { type: 'New', name }]);
        setSearch('');
        setOpen(false);
    }

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
                {value.map((tag, idx) => (
                    <Badge key={idx} variant="secondary" className="gap-1">
                        {getLabel(tag)}
                        <button
                            type="button"
                            onClick={() => onChange(value.filter((_, i) => i !== idx))}
                            aria-label={i18n._('Remove tag')}
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                ))}
            </div>

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger
                    render={
                        <Button type="button" variant="outline" className="w-full justify-between">
                            {value.length > 0
                                ? i18n._('{count} selected', { count: value.length })
                                : i18n._('Select tags')}
                            <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                        </Button>
                    }
                />
                <PopoverContent className="w-80 p-2" align="start">
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={i18n._('Search or create tag...')}
                        className="mb-2 h-9"
                    />
                    <div className="max-h-56 space-y-1 overflow-y-auto">
                        {filteredTags.map((tag) => {
                            const selected = value.some(
                                (t) => t.type === 'Existing' && t.id === tag.id,
                            );
                            return (
                                <button
                                    key={tag.id}
                                    type="button"
                                    onClick={() => toggleExisting(tag)}
                                    className={cn(
                                        'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted',
                                        selected && 'font-medium',
                                    )}
                                >
                                    <Check
                                        className={cn('h-4 w-4', selected ? 'opacity-100' : 'opacity-0')}
                                    />
                                    {tag.name}
                                </button>
                            );
                        })}
                        {canCreate && (
                            <button
                                type="button"
                                onClick={addNewTag}
                                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm font-medium text-primary hover:bg-muted"
                            >
                                <Plus className="h-4 w-4" />
                                {i18n._('Create "{name}"', { name: search.trim() })}
                            </button>
                        )}
                        {!canCreate && filteredTags.length === 0 && (
                            <p className="px-2 py-3 text-center text-xs text-muted-foreground">
                                {i18n._('No tags found.')}
                            </p>
                        )}
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}