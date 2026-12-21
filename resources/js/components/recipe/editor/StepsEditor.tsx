import { useState } from 'react';
import { i18n } from '@lingui/core';
import { Check, Edit3, Plus, Timer, Trash2, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { StepGroupCreate } from '@/types/RecipeCreate';

interface StepsEditorProps {
    value: StepGroupCreate[];
    onChange: (next: StepGroupCreate[]) => void;
}

export function StepsEditor({ value, onChange }: StepsEditorProps) {
    const [editingKey, setEditingKey] = useState<string | null>(null);

    function updateGroup(gIdx: number, updater: (g: StepGroupCreate) => StepGroupCreate) {
        onChange(value.map((g, i) => (i === gIdx ? updater(g) : g)));
    }

    function addGroup() {
        onChange([
            ...value,
            {
                position: value.length,
                title: '',
                steps: [],
            },
        ]);
    }

    function addStep(gIdx: number) {
        updateGroup(gIdx, (g) => ({
            ...g,
            steps: [
                ...g.steps,
                {
                    position: g.steps.length,
                    duration_minutes: null,
                    image_url: null,
                    instruction: '',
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
                        placeholder={i18n._('Preparation steps')}
                        className="mb-4 max-w-sm font-semibold"
                        onChange={(e) => {
                            const title = e.target.value;
                            updateGroup(gIdx, (g) => ({ ...g, title }));
                        }}
                    />

                    <div className="space-y-3">
                        {group.steps.map((step, sIdx) => {
                            const key = `${gIdx}-${sIdx}`;
                            const isEditing = editingKey === key;
                            const previewSrc =
                                step.image_url instanceof File
                                    ? URL.createObjectURL(step.image_url)
                                    : step.image_url;

                            const updateStep = (patch: Partial<(typeof group.steps)[number]>) => {
                                updateGroup(gIdx, (g) => ({
                                    ...g,
                                    steps: g.steps.map((st, idx) =>
                                        idx === sIdx ? { ...st, ...patch } : st,
                                    ),
                                }));
                            };

                            return (
                                <div key={key} className="rounded-xl border bg-muted/20 p-3">
                                    {!isEditing ? (
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 flex-1 gap-3">
                                                <span className="font-mono text-lg font-black opacity-30">
                                                    {sIdx + 1}
                                                </span>
                                                {previewSrc && (
                                                    <img
                                                        src={previewSrc}
                                                        alt=""
                                                        className="h-16 w-16 shrink-0 rounded-lg object-cover"
                                                    />
                                                )}
                                                <div className="min-w-0 flex-1">
                                                    {step.duration_minutes != null && (
                                                        <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs">
                                                            <Timer className="h-3 w-3" />
                                                            {step.duration_minutes}m
                                                        </span>
                                                    )}
                                                    <p className="text-sm italic text-foreground/80">
                                                        {step.instruction || i18n._('No instruction...')}
                                                    </p>
                                                </div>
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
                                                            steps: g.steps.filter(
                                                                (_, idx) => idx !== sIdx,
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
                                            <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                                                <div className="space-y-2">
                                                    <label className="relative flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed bg-background">
                                                        {previewSrc ? (
                                                            <img
                                                                src={previewSrc}
                                                                alt=""
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <Upload className="h-5 w-5 text-muted-foreground" />
                                                        )}
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={(e) => {
                                                                const file =
                                                                    e.target.files?.[0] ?? null;
                                                                if (!file) return;
                                                                updateStep({ image_url: file });
                                                            }}
                                                        />
                                                    </label>
                                                    <Input
                                                        type="number"
                                                        placeholder={i18n._('Minutes')}
                                                        value={step.duration_minutes ?? ''}
                                                        onChange={(e) => {
                                                            const raw = e.target.value;
                                                            updateStep({
                                                                duration_minutes:
                                                                    raw === ''
                                                                        ? null
                                                                        : Number(raw),
                                                            });
                                                        }}
                                                    />
                                                </div>
                                                <Textarea
                                                    className="min-h-32 md:col-span-3"
                                                    value={step.instruction}
                                                    placeholder={i18n._('Describe this step...')}
                                                    onChange={(e) =>
                                                        updateStep({ instruction: e.target.value })
                                                    }
                                                />
                                            </div>
                                            <div className="flex justify-end">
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
                        onClick={() => addStep(gIdx)}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        {i18n._('Add Step')}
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
                {i18n._('Add Step Group')}
            </Button>
        </div>
    );
}