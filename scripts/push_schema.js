const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// Read the connection string from args or env
const connectionString = process.env.DATABASE_URL || process.argv[2];

if (!connectionString) {
    console.error("❌ Error: Please provide the DATABASE_URL connection string.");
    console.error("Usage: node scripts/push_schema.js <postgresql://...>");
    process.exit(1);
}

const client = new Client({
    connectionString: connectionString,
    ssl: {
        rejectUnauthorized: false,
    },
});

async function runMigration() {
    try {
        await client.connect();
        console.log("✅ Connected to Database");

        const schemaPath = path.join(__dirname, '../supabase/schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log("🚀 executing schema.sql...");

        // Split commands by semicolon would be safer for some drivers, 
        // but pg driver often handles multi-statement if simple.
        // However, for complex PL/pgSQL blocks ($$), simple splitting fails.
        // We will try running it as one block first.

        await client.query(schemaSql);

        console.log("✅ Schema successfully applied!");
    } catch (err) {
        console.error("❌ Migration Failed:", err);
    } finally {
        await client.end();
    }
}

runMigration();
