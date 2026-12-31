/* eslint-disable @typescript-eslint/no-require-imports -- Standalone local migration. */
const fs=require('node:fs');const crypto=require('node:crypto');const {Client}=require('pg');const {loadEnvConfig}=require('@next/env');
loadEnvConfig(process.cwd());
async function main(){
 const url=new URL(process.env.DATABASE_URL||'postgres://invalid/invalid');
 if(url.hostname!=='127.0.0.1'||url.port!=='55432'||url.pathname!=='/sandabor')throw new Error('Only the isolated local database is permitted.');
 const client=new Client({connectionString:url.toString()});await client.connect();
 try{await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(202612290003)');
  const previous=await client.query('SELECT 1 FROM "_prisma_migrations" WHERE migration_name=$1 AND finished_at IS NOT NULL AND rolled_back_at IS NULL',['202612290002_auth_rate_limit']);if(previous.rowCount!==1)throw new Error('Previous migration is missing.');
  const name='202612290003_listing_lifecycle';const sql=fs.readFileSync(`prisma/migrations/${name}/migration.sql`,'utf8');const checksum=crypto.createHash('sha256').update(sql).digest('hex');
  const done=await client.query('SELECT checksum FROM "_prisma_migrations" WHERE migration_name=$1 AND finished_at IS NOT NULL AND rolled_back_at IS NULL',[name]);
  if(done.rowCount){if(done.rowCount!==1||done.rows[0].checksum!==checksum)throw new Error('Migration history mismatch.');console.log('Local listing migration already applied.');}
  else{const existing=await client.query("SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='User' AND column_name='isModerator'");if(existing.rowCount)throw new Error('Schema exists without migration record.');await client.query(sql);await client.query('INSERT INTO "_prisma_migrations" (id,checksum,finished_at,migration_name,applied_steps_count) VALUES ($1,$2,now(),$3,1)',[crypto.randomUUID(),checksum,name]);console.log('Local listing migration applied.');}
  await client.query('COMMIT');
 }catch(error){await client.query('ROLLBACK');throw error}finally{await client.end()}
}
main().catch(error=>{console.error('Local migration failed:',error.message);process.exitCode=1});
