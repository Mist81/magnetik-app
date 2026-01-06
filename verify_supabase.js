const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Manually parse .env for this test script
const envPath = path.resolve(__dirname, '.env');
const envConfig = fs.readFileSync(envPath, 'utf8');
const envVars = {};
envConfig.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) {
        envVars[key.trim()] = value.trim();
    }
});

const url = envVars.EXPO_PUBLIC_SUPABASE_URL;
const key = envVars.EXPO_PUBLIC_SUPABASE_ANON_KEY;

console.log(`Checking connection to: ${url}`);

if (!url || !key || url.includes('YOUR_SUPABASE_URL')) {
    console.error("❌ Error: Invalid credentials in .env file.");
    process.exit(1);
}

const supabase = createClient(url, key);

async function checkConnection() {
    try {
        // Just try to fetch root or a public table. authentication check is better.
        // We'll try to get the session/config, or a simple query.
        // querying a non-existent table usually returns a specific error (404-ish) or 200 with empty.
        // But basic auth check:
        const { data, error } = await supabase.from('profiles').select('count', { count: 'exact', head: true });

        // Even if 'profiles' doesn't exist, a 42P01 error means we connected to the DB!
        // A network error would be different.

        if (error) {
            if (error.code === '42P01' || error.message.includes('relation "public.profiles" does not exist')) {
                console.log("✅ Connection Successful! (Database accessible, but 'profiles' table missing - which is expected)");
            } else {
                console.log(`⚠️  Connected, but received error: ${error.message}`);
                console.log("This usually means credentials are correct but database schema needs setup.");
            }
        } else {
            console.log("✅ Connection Successful!");
        }
    } catch (err) {
        console.error("❌ Connection Failed:", err.message);
    }
}

checkConnection();
