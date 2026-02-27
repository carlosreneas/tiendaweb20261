// Supabase configuration
const SUPABASE_URL = 'https://cgqsstknhyzzejmlguek.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNncXNzdGtuaHl6emVqbWxndWVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyMDAwNDMsImV4cCI6MjA4Nzc3NjA0M30.Kb4shghRlrErmpez2-FO_bgNl49JlDSMzxs7OvSpAoY';

async function supabaseFetch(table, options = {}) {
    const url = `${SUPABASE_URL}/rest/v1/${table}`;
    const headers = {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': options.prefer || 'return=representation'
    };

    const response = await fetch(url, {
        method: options.method || 'GET',
        headers: headers,
        body: options.body ? JSON.stringify(options.body) : null
    });

    if (!response.ok) {
        const error = await response.json();
        console.error('Supabase error:', error);
        throw error;
    }

    return await response.json();
}

// Export functions for other scripts to use
window.api = {
    supabaseFetch,
    baseUrl: SUPABASE_URL
};
