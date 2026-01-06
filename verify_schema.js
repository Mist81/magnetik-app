const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Manually parse .env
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

const supabase = createClient(url, key);

async function checkSchema() {
    console.log("🔍 Checking Schema...");
    try {
        // Try to select from the 'users' table which is central to our schema
        const { data, error } = await supabase.from('users').select('count', { count: 'exact', head: true });

        if (error) {
            console.error("❌ Schema Verification Failed:", error.message);
            if (error.code === '42P01') {
                console.error("   Reason: The 'users' table does not exist yet.");
            }
        } else {
            console.log("✅ Schema Verification Successful!");
            console.log("   The 'users' table exists and is accessible.");
        }
    } catch (err) {
        console.error("❌ Unexpected Error:", err.message);
    }
}

checkSchema();
