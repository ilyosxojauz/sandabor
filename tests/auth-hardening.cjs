/* eslint-disable @typescript-eslint/no-require-imports -- Local integration harness. */
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {Client}=require('pg');
const {loadEnvConfig}=require('@next/env');
loadEnvConfig(process.cwd());
if(process.env.RESEND_API_KEY||process.env.EMAIL_FROM)throw new Error('This local test requires email delivery to be unconfigured; no external emails are sent.');
const base='http://localhost:3109';const connection=new URL(process.env.DATABASE_URL||'postgres://invalid/invalid');
if(connection.hostname!=='127.0.0.1'||connection.port!=='55432'||connection.pathname!=='/sandabor')throw new Error('Only the isolated local database is allowed.');
const db=new Client({connectionString:connection.toString()});const id=crypto.randomUUID(),accountId=crypto.randomUUID(),email=`test-${crypto.randomUUID()}@example.invalid`,password=crypto.randomBytes(24).toString('hex');
const json={'content-type':'application/json',origin:base};
const decode=s=>s.replace(/&quot;/g,'"').replace(/&#x27;|&#39;/g,"'").replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
function actionFields(html){const form=new FormData();for(const input of html.match(/<input[^>]+>/g)||[]){const name=input.match(/name="([^"]+)"/),value=input.match(/value="([^"]*)"/);if(name&&name[1].startsWith('$ACTION_'))form.append(decode(name[1]),decode(value?.[1]||''))}return form}
async function main(){
 await db.connect();try{
  const {hashPassword}=await import('better-auth/crypto');const hash=await hashPassword(password);
  await db.query('INSERT INTO "User" (id,email,"emailVerified",name,"updatedAt") VALUES ($1,$2,false,$3,now())',[id,email,'Tekshiruv hisobi']);
  await db.query('INSERT INTO "Account" (id,"accountId","providerId","userId",password,"updatedAt") VALUES ($1,$2,$3,$4,$5,now())',[accountId,id,'credential',id,hash]);
  const guest=await fetch(`${base}/`);assert.equal(guest.status,200,'guest browse');
  for(const path of ['/sign-up/email','/request-password-reset','/send-verification-email']){const r=await fetch(`${base}/api/auth${path}`,{method:'POST',headers:json,body:JSON.stringify({email,password,name:'Sinov'})});assert.equal(r.status,503,`missing email provider ${path}`)}
  const invalidVerification=await fetch(`${base}/api/auth/verify-email?token=invalid-test-token`);assert.ok(!invalidVerification.ok,'invalid verification token rejected');
  const invalidReset=await fetch(`${base}/api/auth/reset-password`,{method:'POST',headers:json,body:JSON.stringify({token:'invalid-test-token',newPassword:'new-test-password-1234'})});assert.ok(!invalidReset.ok,'invalid reset token rejected');
  const invalid=[];for(const username of [email,`unknown-${crypto.randomUUID()}@example.invalid`]){const r=await fetch(`${base}/api/auth/sign-in/email`,{method:'POST',headers:json,body:JSON.stringify({email:username,password:'incorrect-password'})});invalid.push([r.status,await r.text()])}assert.deepEqual(invalid[0],invalid[1],'generic sign-in errors');
  const signin=await fetch(`${base}/api/auth/sign-in/email`,{method:'POST',headers:json,body:JSON.stringify({email,password})});assert.equal(signin.status,200,'sign in');const setCookie=signin.headers.getSetCookie();const sessionCookie=setCookie.find(c=>c.includes('session_token='));assert.ok(sessionCookie&&/;\s*httponly/i.test(sessionCookie)&&/;\s*secure/i.test(sessionCookie)&&/;\s*samesite=lax/i.test(sessionCookie),'cookie attributes');const cookie=setCookie.map(c=>c.split(';')[0]).join('; ');
  const unverified=await fetch(`${base}/create/barter`,{headers:{cookie}});const unverifiedHtml=await unverified.text();assert.ok(unverifiedHtml.includes('Emailni tasdiqlang'),'unverified UI gate');
  await db.query('UPDATE "User" SET "emailVerified"=true WHERE id=$1',[id]);const verified=await fetch(`${base}/create/barter`,{headers:{cookie}});const html=await verified.text();assert.ok(html.includes('exchangeWanted'),'verified create form');const form=actionFields(html);for(const [key,value] of Object.entries({type:'BARTER',title:'Sinov noutbuki',description:'Bu faqat avtomatik tekshiruv uchun sinov buyumidir.',category:'Elektronika',locationId:'UZB001',condition:'GOOD',exchangeWanted:'Telefon'}))form.set(key,value);
  await db.query('UPDATE "User" SET "emailVerified"=false WHERE id=$1',[id]);await fetch(`${base}/create/barter`,{method:'POST',headers:{cookie,origin:base},body:form,redirect:'manual'});const rows=await db.query('SELECT count(*)::int AS total FROM "Listing" WHERE "ownerId"=$1',[id]);assert.equal(rows.rows[0].total,0,'unverified server action gate');
  const cross=await fetch(`${base}/api/auth/sign-in/email`,{method:'POST',headers:{'content-type':'application/json',origin:'https://untrusted.invalid'},body:JSON.stringify({email,password})});assert.ok(!cross.ok&&!cross.headers.getSetCookie().some(c=>c.includes('session_token=')),'cross-origin rejected');
  const second=await fetch(`${base}/api/auth/sign-in/email`,{method:'POST',headers:json,body:JSON.stringify({email,password})});assert.equal(second.status,200,'second session');const secondCookie=second.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');
  const nextPassword=crypto.randomBytes(24).toString('hex');const changed=await fetch(`${base}/api/auth/change-password`,{method:'POST',headers:{...json,cookie},body:JSON.stringify({currentPassword:password,newPassword:nextPassword,revokeOtherSessions:false})});assert.equal(changed.status,200,'change password');const currentCookie=changed.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');assert.ok(currentCookie,'renewed session cookie');const revoked=await fetch(`${base}/api/auth/get-session`,{headers:{cookie:secondCookie}});assert.equal((await revoked.json())?.user,undefined,'other sessions revoked on password change');
  const out=await fetch(`${base}/api/auth/sign-out`,{method:'POST',headers:{cookie:currentCookie,origin:base}});assert.equal(out.status,200,'sign out');const after=await fetch(`${base}/api/auth/get-session`,{headers:{cookie:currentCookie}});assert.equal((await after.json())?.user,undefined,'sign out revoked session');
  let limited=false;for(let i=0;i<15;i++){const r=await fetch(`${base}/api/auth/sign-in/email`,{method:'POST',headers:json,body:JSON.stringify({email:'not-a-user@example.invalid',password:'incorrect-password'})});if(r.status===429){limited=true;break}}assert.ok(limited,'sign-in rate limit');
  let resetLimited=false;for(let i=0;i<8;i++){const r=await fetch(`${base}/api/auth/reset-password`,{method:'POST',headers:json,body:JSON.stringify({token:'invalid-test-token',newPassword:'new-test-password-1234'})});if(r.status===429){resetLimited=true;break}}assert.ok(resetLimited,'reset rate limit');
  let verifyLimited=false;for(let i=0;i<18;i++){const r=await fetch(`${base}/api/auth/verify-email?token=invalid-test-token`);if(r.status===429){verifyLimited=true;break}}assert.ok(verifyLimited,'verification rate limit');
  console.log('Guest browse, missing mail, generic sign-in, unverified action gate, cookie attributes, origin rejection, password-change session revocation, sign out and sign-in/reset/verification rate limits passed.');
 }finally{await db.query('DELETE FROM "Listing" WHERE "ownerId"=$1',[id]);await db.query('DELETE FROM "User" WHERE id=$1',[id]);await db.end()}
}
main().catch(error=>{console.error('Authentication test failed:',error.message);process.exitCode=1});
