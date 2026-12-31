import { useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import { i18n } from '@lingui/core';
import {
    ArrowDown,
    ArrowUp,
    ChevronDown,
    ChevronRight,
    MessageSquare,
    MoreHorizontal,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

export interface RecipeComment {
    id: string;
    author_name: string;
    author_id?: string | null;
    is_author?: boolean;
    body: string;
    created_at: string;
    score: number;
    user_vote?: -1 | 0 | 1;
    parent_id?: string | null;
    replies?: RecipeComment[];
}

interface RecipeCommentsProps {
    recipeId: string | number;
    comments: RecipeComment[];
    currentUserId?: string | null;
    totalCount?: number;
}

type SortMode = 'top' | 'new' | 'old';

function countComments(list: RecipeComment[]): number {
    return list.reduce(
        (sum, c) => sum + 1 + countComments(c.replies ?? []),
        0,
    );
}

function sortComments(list: RecipeComment[], mode: SortMode): RecipeComment[] {
    const copy = [...list].sort((a, b) => {
        if (mode === 'top') return b.score - a.score;
        if (mode === 'new')
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });

    return copy.map((c) => ({
        ...c,
        replies: c.replies ? sortComments(c.replies, mode) : [],
    }));
}

interface CommentNodeProps {
    comment: RecipeComment;
    recipeId: string | number;
    depth?: number;
}

function CommentNode({ comment, recipeId, depth = 0 }: CommentNodeProps) {
    const [collapsed, setCollapsed] = useState(false);
    const [replying, setReplying] = useState(false);
    const [replyBody, setReplyBody] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [vote, setVote] = useState<-1 | 0 | 1>(comment.user_vote ?? 0);
    const [score, setScore] = useState(comment.score);

    const replies = comment.replies ?? [];

    function handleVote(next: -1 | 1) {
        const toggled: -1 | 0 | 1 = vote === next ? 0 : next;
        const delta = toggled - vote;
        setVote(toggled);
        setScore((prev) => prev + delta);

        router.post(
            `/recipe/${recipeId}/comments/${comment.id}/vote`,
            { value: toggled },
            { preserveScroll: true, preserveState: true },
        );
    }

    function handleReplySubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!replyBody.trim()) return;
        setSubmitting(true);
        router.post(
            `/recipe/${recipeId}/comments`,
            {
                body: replyBody.trim(),
                parent_id: comment.id,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setReplyBody('');
                    setReplying(false);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    }

    return (
        <div className={depth > 0 ? 'mt-3 pl-4 border-l-2 border-border/70 hover:border-border transition-colors' : 'py-3'}>
            <div className="space-y-1.5">
                {/* Header */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                    <button
                        type="button"
                        onClick={() => setCollapsed((v) => !v)}
                        className="font-semibold text-foreground hover:underline"
                    >
                        {comment.author_name}
                    </button>
                    {comment.is_author && (
                        <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                            {i18n._('Auteur')}
                        </Badge>
                    )}
                    <span className="text-muted-foreground">·</span>
                    <span className="text-muted-foreground">{comment.created_at}</span>
                </div>

                {collapsed ? (
                    <button
                        type="button"
                        onClick={() => setCollapsed(false)}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                    >
                        <ChevronRight className="h-3.5 w-3.5" />
                        {i18n._('Afficher le commentaire')}
                        {replies.length > 0 && ` (${countComments(replies)})`}
                    </button>
                ) : (
                    <>
                        {/* Body */}
                        <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-line">
                            {comment.body}
                        </p>

                        {/* Actions */}
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
                            <div className="inline-flex items-center gap-1 rounded-full border bg-muted/30 px-1.5 py-0.5">
                                <button
                                    type="button"
                                    onClick={() => handleVote(1)}
                                    className={`p-0.5 transition-colors hover:text-[var(--accent)] ${
                                        vote === 1 ? 'text-[var(--accent)] font-semibold' : ''
                                    }`}
                                    aria-label={i18n._('Vote positif')}
                                >
                                    <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <span className="min-w-[1.25rem] text-center font-mono text-foreground">
                                    {score}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleVote(-1)}
                                    className={`p-0.5 transition-colors hover:text-destructive ${
                                        vote === -1 ? 'text-destructive font-semibold' : ''
                                    }`}
                                    aria-label={i18n._('Vote négatif')}
                                >
                                    <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={() => setReplying((v) => !v)}
                                className="inline-flex items-center gap-1 font-medium hover:text-foreground"
                            >
                                <MessageSquare className="h-3.5 w-3.5" />
                                {i18n._('Répondre')}
                            </button>

                            <button
                                type="button"
                                onClick={() => setCollapsed(true)}
                                className="inline-flex items-center gap-1 hover:text-foreground"
                            >
                                <ChevronDown className="h-3.5 w-3.5" />
                                {i18n._('Replier')}
                            </button>

                            <button
                                type="button"
                                className="hover:text-foreground"
                                aria-label={i18n._('Plus d’options')}
                            >
                                <MoreHorizontal className="h-3.5 w-3.5" />
                            </button>
                        </div>

                        {/* Inline Reply Form */}
                        {replying && (
                            <form onSubmit={handleReplySubmit} className="mt-3 space-y-2">
                                <Textarea
                                    value={replyBody}
                                    onChange={(e) => setReplyBody(e.target.value)}
                                    placeholder={i18n._('Écrire une réponse...')}
                                    rows={2}
                                    autoFocus
                                />
                                <div className="flex items-center gap-2">
                                    <Button type="submit" size="sm" disabled={submitting}>
                                        {submitting ? i18n._('Envoi...') : i18n._('Répondre')}
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => {
                                            setReplying(false);
                                            setReplyBody('');
                                        }}
                                    >
                                        {i18n._('Annuler')}
                                    </Button>
                                </div>
                            </form>
                        )}

                        {/* Nested Replies */}
                        {replies.length > 0 && (
                            <div className="mt-2">
                                {replies.map((reply) => (
                                    <CommentNode
                                        key={reply.id}
                                        comment={reply}
                                        recipeId={recipeId}
                                        depth={depth + 1}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export function RecipeComments({
                                   recipeId,
                                   comments,
                                   totalCount,
                               }: RecipeCommentsProps) {
    const [sort, setSort] = useState<SortMode>('top');
    const [body, setBody] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const sorted = useMemo(() => sortComments(comments, sort), [comments, sort]);
    const total = totalCount ?? countComments(comments);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!body.trim()) return;
        setSubmitting(true);
        router.post(
            `/recipe/${recipeId}/comments`,
            { body: body.trim(), parent_id: null },
            {
                preserveScroll: true,
                onSuccess: () => setBody(''),
                onFinish: () => setSubmitting(false),
            },
        );
    }

    return (
        <section id="discussion" className="rounded-2xl border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl font-semibold">
                    {i18n._('Discussion')} ({total})
                </h2>

                <Select value={sort} onValueChange={(v) => setSort((v as SortMode) ?? 'top')}>
                    <SelectTrigger className="w-44">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="top">{i18n._('Les mieux notés')}</SelectItem>
                        <SelectItem value="new">{i18n._('Plus récents')}</SelectItem>
                        <SelectItem value="old">{i18n._('Plus anciens')}</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* New top-level comment */}
            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                <Textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={i18n._('Poser une question ou partager votre résultat...')}
                    rows={2}
                    className="flex-1"
                />
                <Button type="submit" disabled={submitting || !body.trim()}>
                    {submitting ? i18n._('Envoi...') : i18n._('Commenter')}
                </Button>
            </form>

            {/* Thread List */}
            <div className="mt-5 divide-y">
                {sorted.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                        {i18n._('Aucun commentaire pour le moment.')}
                    </p>
                ) : (
                    sorted.map((comment) => (
                        <CommentNode
                            key={comment.id}
                            comment={comment}
                            recipeId={recipeId}
                        />
                    ))
                )}
            </div>
        </section>
    );
}