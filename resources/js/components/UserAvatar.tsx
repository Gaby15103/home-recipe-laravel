interface AvatarUser {
    username: string;
    avatar_url?: string | null;
}

export function UserAvatar({ user }: { user: AvatarUser }) {
    if (!user.avatar_url) {
        return (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase">
                {user.username.slice(0, 2)}
            </div>
        );
    }

    return (
        <img
            src={user.avatar_url}
            alt={`${user.username}'s avatar`}
            className="h-9 w-9 rounded-full object-cover"
        />
    );
}