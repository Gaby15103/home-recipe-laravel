import { useState } from 'react';
import { i18n } from '@lingui/core';
import { Check, Edit3, Plus, StickyNote, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { IngredientGroupCreate, Unit } from '@/types/RecipeCreate';

interface IngredientsEditorProps {
    value: IngredientGroupCreate[];
    onChange: (next: IngredientGroupCreate[]) => void;
    units: Unit[];
}

export function IngredientsEditor({ value, onChange, units }: IngredientsEditorProps) {
    const [editingKey, setEditingKey] = useState<string | null>(null);
    const locale = i18n.locale === 'fr' ? 'fr' : 'en';

    function updateGroup(gIdx: number, updater: (g: IngredientGroupCreate) => IngredientGroupCreate) {
        onChange(value.map((g, i) => (i === gIdx ? updater(g) : g)));
    }

    function addGroup() {
        onChange([
            ...value,
            {
                position: value.length,
                title: '',
                ingredients: [],
            },
        ]);
    }

    function addIngredient(gIdx: number) {
        updateGroup(gIdx, (g) => ({
            ...g,
            ingredients: [
                ...g.ingredients,
                {
                    position: g.ingredients.length,
                    quantity: 0,
                    unit_id: units[0]?.id ?? '',
                    data: '',
                    note: '',
                },
            ],
        }));
    }

    return (
        <div className="space-y-6">
            {value.map((group, gIdx) => (
                <div key={gIdx} className="relative rounded-2xl border bg-card p-5 shadow-sm">
                    <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 h-7 w-7 rounded-full"
                        onClick={() => onChange(value.filter((_, i) => i !== gIdx))}
                    >
                        <X className="h-3.5 w-3.5" />
                    </Button>

                    <Input
                        value={group.title}
                        placeholder={i18n._('Group name')}
                        className="mb-4 max-w-sm font-semibold"
                        onChange={(e) => {
                            const title = e.target.value;
                            updateGroup(gIdx, (g) => ({ ...g, title }));
                        }}
                    />

                    <div className="space-y-3">
                        {group.ingredients.map((ing, iIdx) => {
                            const key = `${gIdx}-${iIdx}`;
                            const isEditing = editingKey === key;
                            const selectedUnit = units.find((u) => u.id === ing.unit_id);
                            const unitLabel = selectedUnit
                                ? `${locale === 'fr' ? selectedUnit.name_fr : selectedUnit.name_en} (${selectedUnit.symbol})`
                                : i18n._('Unit');

                            const updateIngredient = (
                                patch: Partial<(typeof group.ingredients)[number]>,
                            ) => {
                                updateGroup(gIdx, (g) => ({
                                    ...g,
                                    ingredients: g.ingredients.map((item, idx) =>
                                        idx === iIdx ? { ...item, ...patch } : item,
                                    ),
                                }));
                            };

                            return (
                                <div key={key} className="rounded-xl border bg-muted/20 p-3">
                                    {!isEditing ? (
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                <div className="text-sm font-medium">
                                                    <span className="font-mono font-bold">
                                                        {ing.quantity}
                                                    </span>{' '}
                                                    <span className="text-muted-foreground">
                                                        {selectedUnit?.symbol ?? ''}
                                                    </span>{' '}
                                                    <span>{ing.data || i18n._('Ingredient')}</span>
                                                </div>
                                                {ing.note && (
                                                    <p className="mt-1 flex items-center gap-1 text-xs italic text-muted-foreground">
                                                        <StickyNote className="h-3 w-3" />
                                                        {ing.note}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex gap-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => setEditingKey(key)}
                                                >
                                                    <Edit3 className="h-3.5 w-3.5" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() =>
                                                        updateGroup(gIdx, (g) => ({
                                                            ...g,
                                                            ingredients: g.ingredients.filter(
                                                                (_, idx) => idx !== iIdx,
                                                            ),
                                                        }))
                                                    }
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                                                <Input
                                                    type="number"
                                                    value={ing.quantity}
                                                    onChange={(e) =>
                                                        updateIngredient({
                                                            quantity: Number(e.target.value) || 0,
                                                        })
                                                    }
                                                />

                                                <Select
                                                    value={ing.unit_id}
                                                    onValueChange={(unitId) => {
                                                        if (!unitId) return;
                                                        updateIngredient({ unit_id: unitId });
                                                    }}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={i18n._('Unit')}>{unitLabel}</SelectValue>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {units.map((u) => (
                                                            <SelectItem key={u.id} value={u.id}>
                                                                {locale === 'fr' ? u.name_fr : u.name_en} (
                                                                {u.symbol})
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <Input
                                                    className="sm:col-span-2"
                                                    value={ing.data}
                                                    placeholder={i18n._('Ingredient name')}
                                                    onChange={(e) =>
                                                        updateIngredient({ data: e.target.value })
                                                    }
                                                />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Input
                                                    value={ing.note ?? ''}
                                                    placeholder={i18n._('Note (optional)')}
                                                    onChange={(e) =>
                                                        updateIngredient({ note: e.target.value })
                                                    }
                                                />
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    onClick={() => setEditingKey(null)}
                                                >
                                                    <Check className="mr-1 h-3.5 w-3.5" />
                                                    {i18n._('Done')}
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        className="mt-4 w-full border-dashed"
                        onClick={() => addIngredient(gIdx)}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        {i18n._('Add Ingredient')}
                    </Button>
                </div>
            ))}

            <Button
                type="button"
                variant="secondary"
                className="h-14 w-full border-2 border-dashed"
                onClick={addGroup}
            >
                <Plus className="mr-2 h-4 w-4" />
                {i18n._('Add Ingredient Group')}
            </Button>
        </div>
    );
}