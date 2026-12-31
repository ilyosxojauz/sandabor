/* eslint-disable @typescript-eslint/no-require-imports -- Standalone CommonJS bootstrap. */
// One-time bootstrap for the isolated development cluster only. The schema and
// Prisma migration record are committed atomically; existing schemas are refused.
const fs=require('node:fs');
const crypto=require('node:crypto');
const {Client}=require('pg');
const {loadEnvConfig}=require('@next/env');
loadEnvConfig(process.cwd());
async function main(){
 const connectionString=process.env.DATABASE_URL;
 if(!connectionString)throw new Error('DATABASE_URL missing');
 const url=new URL(connectionString);
 if(url.hostname!=='127.0.0.1'||url.port!=='55432'||url.pathname!=='/sandabor')throw new Error('Only the isolated local SandaBor database may be bootstrapped.');
 const client=new Client({connectionString});await client.connect();
 try{
  await client.query('BEGIN');
  const existing=await client.query("SELECT tablename FROM pg_tables WHERE schemaname='public'");
  if(existing.rowCount)throw new Error('Database is not empty; bootstrap refused.');
  const sql=fs.readFileSync('prisma/migrations/202612290001_initial/migration.sql','utf8');
  await client.query(sql);
  await client.query(`CREATE TABLE "_prisma_migrations" (id VARCHAR(36) PRIMARY KEY NOT NULL, checksum VARCHAR(64) NOT NULL, finished_at TIMESTAMPTZ, migration_name VARCHAR(255) NOT NULL, logs TEXT, rolled_back_at TIMESTAMPTZ, started_at TIMESTAMPTZ NOT NULL DEFAULT now(), applied_steps_count INTEGER NOT NULL DEFAULT 0)`);
  await client.query('INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, applied_steps_count) VALUES ($1,$2,now(),$3,1)',[crypto.randomUUID(),crypto.createHash('sha256').update(sql).digest('hex'),'202612290001_initial']);
  await client.query('COMMIT');console.log('Initial migration applied to the isolated local database.');
 }catch(error){await client.query('ROLLBACK');throw error}finally{await client.end()}
}
main().catch(error=>{console.error('Local migration failed:',error.message);process.exitCode=1});
