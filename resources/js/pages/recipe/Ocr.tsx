import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { i18n } from '@lingui/core';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Code2,
    Loader2,
    RefreshCw,
    RotateCcw,
    Sparkles,
    Trash2,
    Upload,
    Wifi,
    WifiOff,
} from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';
import type { BreadcrumbItem, NavItem } from '@/types/NavItem';
import { IngredientsEditor } from '@/components/recipe/editor/IngredientsEditor';
import { StepsEditor } from '@/components/recipe/editor/StepsEditor';
import { TagsMultiSelect, type TagItem } from '@/components/recipe/forms/TagsMultiSelect';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { Language, RecipeCreate, Unit } from '@/types/RecipeCreate';

type OcrTab = 'prep' | 'refine' | 'draft';
type EngineMode = 'hermes' | 'classic' | 'gemini';
type JobStatus = 'idle' | 'queued' | 'ocr' | 'hermes' | 'refining' | 'completed' | 'failed';
type RemakeTarget = 'all' | 'title' | 'ingredients' | 'units' | 'steps' | 'times';

export interface OcrJobEvent {
    job_id: string;
    status: Exclude<JobStatus, 'idle'>;
    stage_label?: string;
    progress?: number;
    raw_text?: string;
    draft?: Partial<RecipeCreate>;
    warnings?: string[];
    error?: string;
}

export interface OcrPageProps {
    languages?: Language[];
    units?: Unit[];
    tags?: TagItem[];
    context?: 'admin' | 'studio';
    submitUrl?: string;
    destinationLabel?: string;
    wsUrl?: string;
}

interface SharedAuthProps {
    auth?: { user?: { id?: string } | null };
    [key: string]: unknown;
}

const DRAFT_STORAGE_KEY = 'home_recipe_ocr_draft_v1';
const REMAKE_TARGETS: { id: RemakeTarget; label: string }[] = [
    { id: 'all', label: 'Everything' },
    { id: 'title', label: 'Title' },
    { id: 'ingredients', label: 'Ingredients' },
    { id: 'units', label: 'Units' },
    { id: 'steps', label: 'Steps' },
    { id: 'times', label: 'Times & servings' },
];

function getCsrfToken(): string {
    return document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';
}

function toErrorText(err: unknown, fallback: string): string {
    if (typeof err === 'string' && err.trim()) return err;
    if (err instanceof Error && err.message) return err.message;
    return fallback;
}

export default function RecipeOcrPage({
                                          languages = [],
                                          units = [],
                                          tags = [],
                                          context = 'studio',
                                          submitUrl,
                                          destinationLabel,
                                          wsUrl,
                                      }: OcrPageProps) {
    const { props } = usePage<SharedAuthProps>();
    const isStudio = context === 'studio';
    const targetSubmitUrl = submitUrl ?? (isStudio ? '/studio/recipe' : '/admin/recipe');
    const destination =
        destinationLabel ?? (isStudio ? i18n._('My recipes') : i18n._('Catalog'));

    const defaultLang =
        languages.find((l) => l.is_default)?.code ?? languages[0]?.code ?? 'FR';

    const [activeTab, setActiveTab] = useState<OcrTab>('prep');
    const [engine, setEngine] = useState<EngineMode>('hermes');
    const [files, setFiles] = useState<File[]>([]);
    const [activePreviewIdx, setActivePreviewIdx] = useState(0);

    // Job & transport state (survives Cloudflare request timeouts)
    const [jobId, setJobId] = useState<string | null>(null);
    const [jobStatus, setJobStatus] = useState<JobStatus>('idle');
    const [stageLabel, setStageLabel] = useState<string>('');
    const [socketConnected, setSocketConnected] = useState(false);
    const [warnings, setWarnings] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);

    // Raw OCR text + Hermes correction loop
    const [rawText, setRawText] = useState('');
    const [remakeTargets, setRemakeTargets] = useState<RemakeTarget[]>(['ingredients', 'units']);
    const [correctionNote, setCorrectionNote] = useState('');

    // Draft + optional upfront hints
    const [draft, setDraft] = useState<RecipeCreate>(() => ({
        title: '',
        description: '',
        image_url: null,
        primary_language: defaultLang,
        servings: 1,
        prep_time_minutes: 0,
        cook_time_minutes: 0,
        author: null,
        author_id: null,
        is_private: true,
        tags: [],
        ingredient_groups: [],
        step_groups: [],
    }));

    const [submitting, setSubmitting] = useState(false);
    const [jsonOpen, setJsonOpen] = useState(false);

    const pollTimerRef = useRef<number | null>(null);
    const wsRef = useRef<WebSocket | null>(null);

    const previews = useMemo(
        () => files.map((file, idx) => ({ idx, name: file.name, url: URL.createObjectURL(file) })),
        [files],
    );

    useEffect(() => {
        return () => {
            previews.forEach((p) => URL.revokeObjectURL(p.url));
        };
    }, [previews]);

    const isBusy =
        jobStatus === 'queued' ||
        jobStatus === 'ocr' ||
        jobStatus === 'hermes' ||
        jobStatus === 'refining';

    const applyJobEvent = useCallback((ev: OcrJobEvent) => {
        setJobId(ev.job_id);
        setJobStatus(ev.status);
        if (ev.stage_label) setStageLabel(ev.stage_label);
        if (typeof ev.raw_text === 'string') setRawText(ev.raw_text);
        if (ev.warnings) setWarnings(ev.warnings);

        if (ev.draft) {
            const d = ev.draft;
            setDraft((prev) => ({
                ...prev,
                ...d,
                title: d.title ?? prev.title,
                description: d.description ?? prev.description,
                primary_language: d.primary_language ?? prev.primary_language,
                servings: d.servings ?? prev.servings,
                prep_time_minutes: d.prep_time_minutes ?? prev.prep_time_minutes,
                cook_time_minutes: d.cook_time_minutes ?? prev.cook_time_minutes,
                tags: d.tags ?? prev.tags,
                ingredient_groups: d.ingredient_groups ?? prev.ingredient_groups,
                step_groups: d.step_groups ?? prev.step_groups,
            }));
        }

        if (ev.status === 'failed') {
            setError(toErrorText(ev.error, i18n._('Hermes processing failed.')));
        }
    }, []);

    const stopTransport = useCallback(() => {
        if (pollTimerRef.current !== null) {
            window.clearInterval(pollTimerRef.current);
            pollTimerRef.current = null;
        }
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
        setSocketConnected(false);
    }, []);

    useEffect(() => () => stopTransport(), [stopTransport]);

    const attachJobStream = useCallback(
        (id: string) => {
            stopTransport();

            const pollOnce = async () => {
                try {
                    const res = await fetch(`/api/ocr/jobs/${encodeURIComponent(id)}`, {
                        credentials: 'same-origin',
                        headers: { Accept: 'application/json' },
                    });
                    if (!res.ok) return;
                    const ev = (await res.json()) as OcrJobEvent;
                    applyJobEvent(ev);
                    if (ev.status === 'completed' || ev.status === 'failed') {
                        stopTransport();
                    }
                } catch {
                    // transient network blip; keep polling
                }
            };

            // Always run a fallback poll loop so a dropped socket never stalls the UI
            void pollOnce();
            pollTimerRef.current = window.setInterval(() => void pollOnce(), 2500);

            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const targetWs =
                wsUrl ?? `${protocol}//${window.location.host}/ws/ocr/${encodeURIComponent(id)}`;

            try {
                const socket = new WebSocket(targetWs);
                wsRef.current = socket;

                socket.onopen = () => setSocketConnected(true);
                socket.onclose = () => setSocketConnected(false);
                socket.onerror = () => setSocketConnected(false);
                socket.onmessage = (event) => {
                    try {
                        const ev = JSON.parse(String(event.data)) as OcrJobEvent;
                        applyJobEvent(ev);
                        if (ev.status === 'completed' || ev.status === 'failed') {
                            stopTransport();
                        }
                    } catch {
                        // ignore non-JSON keepalive frames
                    }
                };
            } catch {
                setSocketConnected(false);
            }
        },
        [applyJobEvent, stopTransport, wsUrl],
    );

    function handleAddFiles(fileList: FileList | null) {
        if (!fileList || fileList.length === 0) return;
        const added = Array.from(fileList);
        setFiles((prev) => {
            const next = [...prev, ...added];
            setDraft((d) => ({ ...d, image_url: d.image_url ?? next[0] ?? null }));
            return next;
        });
        setError(null);
    }

    function removeFile(index: number) {
        setFiles((prev) => prev.filter((_, i) => i !== index));
        setActivePreviewIdx((prev) => Math.max(0, prev === index ? 0 : prev - 1));
    }

    async function startInitialJob() {
        if (files.length === 0) {
            setError(i18n._('Add at least one image in Prep first.'));
            return;
        }

        setError(null);
        setWarnings([]);
        setJobStatus('queued');
        setStageLabel(i18n._('Uploading images & queuing Hermes...'));
        setActiveTab('refine');

        try {
            const formData = new FormData();
            files.forEach((f) => formData.append('files[]', f));
            formData.append('engine', engine);
            formData.append('language', draft.primary_language);
            formData.append(
                'hints',
                JSON.stringify({
                    title: draft.title.trim() || null,
                    servings: draft.servings || null,
                    prep_time_minutes: draft.prep_time_minutes || null,
                    cook_time_minutes: draft.cook_time_minutes || null,
                }),
            );

            const csrf = getCsrfToken();
            const res = await fetch('/api/ocr/jobs', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    ...(csrf ? { 'X-CSRF-TOKEN': csrf } : {}),
                },
                body: formData,
            });

            if (!res.ok) {
                const body = (await res.json().catch(() => ({}))) as { message?: string };
                throw new Error(toErrorText(body.message, i18n._('Failed to start OCR job.')));
            }

            const started = (await res.json()) as { job_id: string };
            setJobId(started.job_id);
            attachJobStream(started.job_id);
        } catch (e) {
            setJobStatus('failed');
            setError(toErrorText(e, i18n._('Failed to start OCR job.')));
        }
    }

    function toggleRemakeTarget(target: RemakeTarget) {
        if (target === 'all') {
            setRemakeTargets(['all']);
            return;
        }
        setRemakeTargets((prev) => {
            const withoutAll = prev.filter((t) => t !== 'all');
            if (withoutAll.includes(target)) {
                const next = withoutAll.filter((t) => t !== target);
                return next.length > 0 ? next : ['ingredients'];
            }
            return [...withoutAll, target];
        });
    }

    async function requestHermesRemake() {
        if (!jobId && !rawText.trim()) {
            setError(i18n._('Run an initial extraction before asking Hermes to remake parts.'));
            return;
        }

        setError(null);
        setJobStatus('refining');
        setStageLabel(i18n._('Hermes is re-evaluating your corrections...'));

        try {
            const csrf = getCsrfToken();
            const res = await fetch('/api/ocr/refine', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...(csrf ? { 'X-CSRF-TOKEN': csrf } : {}),
                },
                body: JSON.stringify({
                    job_id: jobId,
                    engine: 'hermes',
                    language: draft.primary_language,
                    raw_text: rawText,
                    targets: remakeTargets,
                    correction_note: correctionNote.trim(),
                    current_draft: draft,
                    hints: {
                        title: draft.title.trim() || null,
                        servings: draft.servings || null,
                        prep_time_minutes: draft.prep_time_minutes || null,
                        cook_time_minutes: draft.cook_time_minutes || null,
                    },
                }),
            });

            if (!res.ok) {
                const body = (await res.json().catch(() => ({}))) as { message?: string };
                throw new Error(toErrorText(body.message, i18n._('Remake request failed.')));
            }

            const data = (await res.json()) as { job_id?: string } & OcrJobEvent;
            if (data.job_id) {
                attachJobStream(data.job_id);
            } else {
                applyJobEvent({ ...data, job_id: jobId ?? 'local', status: 'completed' });
            }
        } catch (e) {
            setJobStatus('failed');
            setError(toErrorText(e, i18n._('Remake request failed.')));
        }
    }

    function openInEditor() {
        try {
            window.localStorage.setItem(
                DRAFT_STORAGE_KEY,
                JSON.stringify({
                    ...draft,
                    image_url: typeof draft.image_url === 'string' ? draft.image_url : null,
                }),
            );
        } catch {
            // ignore storage errors
        }
        router.visit(
            isStudio ? '/studio/recipe/create?from=ocr' : '/admin/recipe/create?from=ocr',
        );
    }

    function createDraft() {
        setSubmitting(true);
        setError(null);
        const payload: RecipeCreate = {
            ...draft,
            is_private: true,
            author_id: isStudio ? (props.auth?.user?.id ?? null) : draft.author_id,
        };
        router.post(targetSubmitUrl, payload as never, {
            forceFormData: true,
            onError: () => setError(i18n._('Failed to save draft.')),
            onFinish: () => setSubmitting(false),
        });
    }

    function resetAll() {
        stopTransport();
        setFiles([]);
        setActivePreviewIdx(0);
        setJobId(null);
        setJobStatus('idle');
        setStageLabel('');
        setRawText('');
        setCorrectionNote('');
        setWarnings([]);
        setError(null);
        setActiveTab('prep');
    }

    const breadcrumbs: BreadcrumbItem[] = isStudio
        ? [{ title: i18n._('Studio'), href: '/studio' }, { title: i18n._('OCR Import') }]
        : [
            { title: i18n._('Admin'), href: '/admin' },
            { title: i18n._('Recipes'), href: '/admin/recipe' },
            { title: i18n._('OCR Import') },
        ];

    const activePhoto = previews[activePreviewIdx] ?? previews[0] ?? null;

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <div className="space-y-5">
                {/* Header */}
                <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {isStudio ? i18n._('Studio / OCR') : i18n._('Administration / OCR')}
                        </p>
                        <h1 className="font-serif text-3xl font-semibold tracking-tight">
                            {i18n._('OCR Pipeline')}
                        </h1>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                                {socketConnected ? (
                                    <Wifi className="h-3.5 w-3.5 text-[var(--accent)]" />
                                ) : (
                                    <WifiOff className="h-3.5 w-3.5" />
                                )}
                                {socketConnected
                                    ? i18n._('Live socket')
                                    : i18n._('Polling fallback')}
                            </span>
                            {jobId && <span className="font-mono">job:{jobId.slice(0, 8)}</span>}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button type="button" variant="outline" onClick={resetAll}>
                            <RotateCcw className="mr-1.5 h-4 w-4" />
                            {i18n._('Reset')}
                        </Button>
                        <Button type="button" variant="outline" onClick={openInEditor}>
                            {i18n._('Open in editor')}
                            <ArrowRight className="ml-1.5 h-4 w-4" />
                        </Button>
                        <Button type="button" disabled={submitting} onClick={createDraft}>
                            {submitting && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                            {i18n._('Create draft')}
                        </Button>
                    </div>
                </div>

                {/* 3 Functional Workflow Tabs */}
                <div role="tablist" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {(
                        [
                            ['prep', '01', i18n._('Prep & photos')],
                            ['refine', '02', i18n._('Analyze & Hermes remake')],
                            ['draft', '03', i18n._('Final draft')],
                        ] as [OcrTab, string, string][]
                    ).map(([id, num, label]) => {
                        const active = activeTab === id;
                        return (
                            <button
                                key={id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setActiveTab(id)}
                                className={`flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${
                                    active
                                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                                        : 'border-border bg-card text-muted-foreground hover:bg-muted/40'
                                }`}
                            >
                                <span className="font-mono text-xs">{num}</span>
                                <span>{label}</span>
                                {id === 'refine' && isBusy && (
                                    <Loader2 className="ml-auto h-4 w-4 animate-spin" />
                                )}
                                {id === 'refine' && !isBusy && jobStatus === 'completed' && (
                                    <CheckCircle2 className="ml-auto h-4 w-4 text-[var(--accent)]" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Background Spinner Banner (never blocks tab switching) */}
                {isBusy && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent)]">
                        <div className="flex items-center gap-2.5">
                            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                            <span>
                                {stageLabel || i18n._('Hermes is working in the background...')}
                            </span>
                        </div>
                        <span className="text-xs opacity-80">
                            {i18n._('Safe across tunnel disconnects')}
                        </span>
                    </div>
                )}

                {error && (
                    <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                        {error}
                    </div>
                )}

                {warnings.length > 0 && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <ul className="list-disc pl-4 text-xs space-y-0.5">
                            {warnings.map((w, i) => (
                                <li key={i}>{w}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* TAB 01: PREP & UPLOAD */}
                {activeTab === 'prep' && (
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="text-base">{i18n._('Image staging')}</CardTitle>
                                <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-medium hover:bg-muted/50">
                                    <RefreshCw className="h-3.5 w-3.5" />
                                    {i18n._('Add / reselect')}
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => handleAddFiles(e.target.files)}
                                    />
                                </label>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {activePhoto ? (
                                    <div className="overflow-hidden rounded-2xl border bg-muted/30">
                                        <img
                                            src={activePhoto.url}
                                            alt={activePhoto.name}
                                            className="max-h-[30rem] w-full object-contain"
                                        />
                                    </div>
                                ) : (
                                    <label className="flex min-h-72 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed bg-muted/20 p-6 text-center">
                                        <Upload className="h-7 w-7 text-muted-foreground" />
                                        <span className="text-sm font-medium">
                                            {i18n._('Drop or choose recipe photos')}
                                        </span>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => handleAddFiles(e.target.files)}
                                        />
                                    </label>
                                )}

                                {previews.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                        {previews.map((p) => (
                                            <div
                                                key={`${p.name}-${p.idx}`}
                                                className={`relative flex items-center gap-1.5 rounded-xl border p-1.5 ${
                                                    p.idx === activePreviewIdx
                                                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50'
                                                        : 'bg-card'
                                                }`}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => setActivePreviewIdx(p.idx)}
                                                    className="flex items-center gap-2 text-left"
                                                >
                                                    <img
                                                        src={p.url}
                                                        alt={p.name}
                                                        className="h-10 w-10 rounded-lg object-cover"
                                                    />
                                                    <span className="max-w-28 truncate text-xs">
                                                        {p.name}
                                                    </span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => removeFile(p.idx)}
                                                    className="rounded p-1 text-muted-foreground hover:text-destructive"
                                                    aria-label={i18n._('Remove')}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Optional upfront hints for Hermes */}
                        <Card className="h-fit">
                            <CardHeader>
                                <CardTitle className="text-base">
                                    {i18n._('Hints & engine')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">{i18n._('Engine')}</Label>
                                    <Select
                                        value={engine}
                                        onValueChange={(v) => setEngine((v as EngineMode) || 'hermes')}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="hermes">Hermes (local LLM)</SelectItem>
                                            <SelectItem value="classic">Classic OCR</SelectItem>
                                            <SelectItem value="gemini">Gemini</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">{i18n._('Language')}</Label>
                                    <Select
                                        value={draft.primary_language}
                                        onValueChange={(v) => {
                                            if (v) setDraft((d) => ({ ...d, primary_language: v }));
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {languages.map((l) => (
                                                <SelectItem key={l.code} value={l.code}>
                                                    {l.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">
                                        {i18n._('Recipe name hint (optional)')}
                                    </Label>
                                    <Input
                                        value={draft.title}
                                        onChange={(e) =>
                                            setDraft((d) => ({ ...d, title: e.target.value }))
                                        }
                                        placeholder={i18n._('Helps Hermes identify dish')}
                                    />
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">{i18n._('Qty/serv')}</Label>
                                        <Input
                                            type="number"
                                            min={1}
                                            value={draft.servings}
                                            onChange={(e) =>
                                                setDraft((d) => ({
                                                    ...d,
                                                    servings: Number(e.target.value) || 1,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">{i18n._('Prep m')}</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={draft.prep_time_minutes}
                                            onChange={(e) =>
                                                setDraft((d) => ({
                                                    ...d,
                                                    prep_time_minutes: Number(e.target.value) || 0,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">{i18n._('Cook m')}</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={draft.cook_time_minutes}
                                            onChange={(e) =>
                                                setDraft((d) => ({
                                                    ...d,
                                                    cook_time_minutes: Number(e.target.value) || 0,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    className="w-full"
                                    disabled={isBusy || files.length === 0}
                                    onClick={() => void startInitialJob()}
                                >
                                    {isBusy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                                    {i18n._('Start OCR + Hermes job')}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* TAB 02: ANALYZE & HERMES REMAKE */}
                {activeTab === 'refine' && (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">{i18n._('Raw OCR text')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Textarea
                                    value={rawText}
                                    onChange={(e) => setRawText(e.target.value)}
                                    placeholder={i18n._(
                                        'Raw text from OCR appears here; edit typos before asking Hermes to remake.',
                                    )}
                                    className="min-h-80 font-mono text-xs"
                                />
                                <p className="text-xs text-muted-foreground">
                                    {i18n._('Kept alongside the draft so Hermes can re-parse cleanly.')}
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="h-fit">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                                    {i18n._('Hermes remake & corrections')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label className="text-xs">
                                        {i18n._('What should Hermes redo?')}
                                    </Label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {REMAKE_TARGETS.map((t) => {
                                            const selected = remakeTargets.includes(t.id);
                                            return (
                                                <button
                                                    key={t.id}
                                                    type="button"
                                                    onClick={() => toggleRemakeTarget(t.id)}
                                                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                                                        selected
                                                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                                                            : 'border-border text-muted-foreground'
                                                    }`}
                                                >
                                                    {i18n._(t.label)}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs">
                                        {i18n._('Correction notes for Hermes')}
                                    </Label>
                                    <Textarea
                                        value={correctionNote}
                                        onChange={(e) => setCorrectionNote(e.target.value)}
                                        placeholder={i18n._(
                                            'e.g. "c. à c." is teaspoon, split frosting ingredients into their own group, baking temp is 180°C.',
                                        )}
                                        className="min-h-32 text-sm"
                                    />
                                </div>

                                <div className="flex flex-wrap justify-between gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setActiveTab('draft')}
                                    >
                                        {i18n._('Review draft')}
                                    </Button>
                                    <Button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => void requestHermesRemake()}
                                    >
                                        {isBusy && (
                                            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                                        )}
                                        {i18n._('Remake with Hermes')}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* TAB 03: FINAL DRAFT */}
                {activeTab === 'draft' && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Switch
                                    checked={draft.is_private}
                                    onCheckedChange={(v) =>
                                        setDraft((d) => ({ ...d, is_private: v }))
                                    }
                                />
                                <span className="text-sm text-muted-foreground">
                                    {draft.is_private
                                        ? i18n._('Private draft')
                                        : i18n._('Public on save')}
                                </span>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setJsonOpen(true)}
                            >
                                <Code2 className="mr-1.5 h-4 w-4" />
                                {i18n._('View JSON')}
                            </Button>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">{i18n._('Details')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Input
                                    value={draft.title}
                                    onChange={(e) =>
                                        setDraft((d) => ({ ...d, title: e.target.value }))
                                    }
                                    placeholder={i18n._('Recipe title')}
                                />
                                <Textarea
                                    value={draft.description}
                                    onChange={(e) =>
                                        setDraft((d) => ({ ...d, description: e.target.value }))
                                    }
                                    placeholder={i18n._('Description')}
                                />
                                <div className="grid grid-cols-3 gap-3">
                                    <Input
                                        type="number"
                                        value={draft.servings}
                                        onChange={(e) =>
                                            setDraft((d) => ({
                                                ...d,
                                                servings: Number(e.target.value) || 1,
                                            }))
                                        }
                                    />
                                    <Input
                                        type="number"
                                        value={draft.prep_time_minutes}
                                        onChange={(e) =>
                                            setDraft((d) => ({
                                                ...d,
                                                prep_time_minutes: Number(e.target.value) || 0,
                                            }))
                                        }
                                    />
                                    <Input
                                        type="number"
                                        value={draft.cook_time_minutes}
                                        onChange={(e) =>
                                            setDraft((d) => ({
                                                ...d,
                                                cook_time_minutes: Number(e.target.value) || 0,
                                            }))
                                        }
                                    />
                                </div>
                                <TagsMultiSelect
                                    value={draft.tags}
                                    onChange={(next) => setDraft((d) => ({ ...d, tags: next }))}
                                    allTags={tags}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">{i18n._('Ingredients')}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <IngredientsEditor
                                    value={draft.ingredient_groups}
                                    onChange={(next) =>
                                        setDraft((d) => ({ ...d, ingredient_groups: next }))
                                    }
                                    units={units}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">{i18n._('Steps')}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <StepsEditor
                                    value={draft.step_groups}
                                    onChange={(next) =>
                                        setDraft((d) => ({ ...d, step_groups: next }))
                                    }
                                />
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Bottom Status Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card px-4 py-3 text-xs text-muted-foreground">
                    <span>
                        {i18n._(
                            'Draft stays private until saved. You can still finish notes and tags in the editor.',
                        )}
                    </span>
                    <span>
                        {i18n._('Destination: {dest}', { dest: destination })}
                    </span>
                </div>
            </div>

            <Dialog open={jsonOpen} onOpenChange={setJsonOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{i18n._('Draft JSON')}</DialogTitle>
                    </DialogHeader>
                    <pre className="max-h-[65vh] overflow-auto rounded-xl border bg-muted/40 p-4 font-mono text-xs">
                        {JSON.stringify({ raw_text: rawText, draft }, null, 2)}
                    </pre>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}