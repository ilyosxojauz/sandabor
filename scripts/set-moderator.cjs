/* eslint-disable @typescript-eslint/no-require-imports -- Explicit operator-only database command. */
const {Client}=require('pg');const {loadEnvConfig}=require('@next/env');loadEnvConfig(process.cwd());
async function main(){
 const [operation,email]=process.argv.slice(2);
 if(!['grant','revoke'].includes(operation)||!email||!process.env.DATABASE_URL)throw new Error('Usage: node scripts/set-moderator.cjs grant|revoke EMAIL (DATABASE_URL required).');
 const client=new Client({connectionString:process.env.DATABASE_URL});await client.connect();
 try{const result=await client.query('UPDATE "User" SET "isModerator"=$1 WHERE email=$2 RETURNING id',[operation==='grant',email]);console.log(result.rowCount===1?'Moderator permission updated.':'Account not found.');if(!result.rowCount)process.exitCode=1}finally{await client.end()}
}
main().catch(()=>{console.error('Moderator permission could not be updated.');process.exitCode=1});
