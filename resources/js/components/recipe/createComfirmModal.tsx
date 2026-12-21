import { useEffect, useState } from 'react';
import { i18n } from '@lingui/core';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { Language } from '@/types/RecipeCreate';

interface CreateConfirmModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    primaryLanguage: string;
    availableLanguages: Language[];
    submitting: boolean;
    onConfirm: (options: { autoTranslate: boolean; targetLocales: string[] }) => void;
}

export function CreateConfirmModal({
                                       open,
                                       onOpenChange,
                                       primaryLanguage,
                                       availableLanguages,
                                       submitting,
                                       onConfirm,
                                   }: CreateConfirmModalProps) {
    const targetLocales = availableLanguages
        .map((l) => l.code)
        .filter((code) => code !== primaryLanguage);

    const [autoTranslate, setAutoTranslate] = useState(targetLocales.length > 0);

    useEffect(() => {
        if (open) setAutoTranslate(targetLocales.length > 0);
    }, [open, targetLocales.length]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{i18n._('Confirm recipe creation')}</DialogTitle>
                    <DialogDescription>
                        {i18n._(
                            'Saved in {lang}. Optionally generate missing translations via LibreTranslate.',
                            { lang: primaryLanguage.toUpperCase() },
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex items-center justify-between rounded-xl border p-4">
                    <div className="space-y-0.5">
                        <Label className="font-semibold">
                            {i18n._('Auto-translate with LibreTranslate')}
                        </Label>
                        <p className="text-xs text-muted-foreground">
                            {targetLocales.length > 0
                                ? targetLocales.map((c) => c.toUpperCase()).join(', ')
                                : i18n._('No secondary languages configured')}
                        </p>
                    </div>
                    <Switch
                        checked={autoTranslate && targetLocales.length > 0}
                        disabled={targetLocales.length === 0 || submitting}
                        onCheckedChange={setAutoTranslate}
                    />
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={submitting}
                        onClick={() => onOpenChange(false)}
                    >
                        {i18n._('Cancel')}
                    </Button>
                    <Button
                        type="button"
                        disabled={submitting}
                        onClick={() =>
                            onConfirm({
                                autoTranslate: autoTranslate && targetLocales.length > 0,
                                targetLocales: autoTranslate ? targetLocales : [],
                            })
                        }
                    >
                        {submitting ? i18n._('Creating...') : i18n._('Create recipe')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}