import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
    const startedAt = Date.now();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    let databaseStatus: 'connected' | 'unconfigured' | 'degraded' = 'unconfigured';

    if (supabaseUrl && supabaseKey) {
        try {
            const supabase = createClient(supabaseUrl, supabaseKey);
            const pingPromise = supabase.from('profiles').select('id').limit(1);
            const timeoutPromise = new Promise<never>((_, reject) =>
                setTimeout(() => reject(new Error('timeout')), 2000)
            );
            const { error } = (await Promise.race([pingPromise, timeoutPromise])) as { error: unknown };
            databaseStatus = error ? 'degraded' : 'connected';
        } catch {
            databaseStatus = 'degraded';
        }
    }

    const latencyMs = Date.now() - startedAt;
    const isHealthy = databaseStatus !== 'degraded';

    return NextResponse.json(
        {
            status: isHealthy ? 'ok' : 'degraded',
            service: 'arly-portfolio-api',
            database: databaseStatus,
            latency_ms: latencyMs,
            timestamp: new Date().toISOString(),
        },
        {
            status: isHealthy ? 200 : 503,
            headers: {
                'Cache-Control': 'no-store',
            },
        }
    );
}
