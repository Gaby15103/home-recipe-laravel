import { useEffect, useState } from 'react';
import { getHealth } from '@/lib/api';
import { cn } from '@/../lib/utils';
export default function ApiStatus(){
    const [isOnline, setIsOnline] = useState(true)
    const [version, setVersion] = useState('1.0.0');

    useEffect(() => {
        let active = true;

        getHealth()
            .then((health) => {
                if (!active) return;
                setIsOnline(health.status === 'healthy')
                if (health.version) {
                    setVersion(health.version)
                }
            }).catch(()=>{
                if (!active) return;
                setIsOnline(false);
        });

        return () => {
            active = false;
        }
    }, []);

    return(
        <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-foreground">
                System
            </h3>
            <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span
                        className={cn(
                            'h-2 w-2 rounded-full transition-colors duration-500',
                            isOnline
                                ? 'animate-pulse bg-green-500'
                                : 'bg-destructive',
                        )}
                    />
                    {isOnline ? 'All systems operational' : 'Service unavailable'}
                </li>
                <li className="font-mono text-xs italic text-muted-foreground/60">
                    v{version}
                </li>
            </ul>
        </div>
    )
}