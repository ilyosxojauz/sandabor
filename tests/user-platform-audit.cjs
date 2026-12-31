/* eslint-disable @typescript-eslint/no-require-imports -- Isolated HTTP audit harness. */
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const {Client}=require('pg');
const base='http://localhost:3116';
const db=new Client({connectionString:'postgresql://sandabor_audit@127.0.0.1:55433/postgres'});
const owner=randomUUID(),other=randomUUID(),password=randomUUID(),listing='c'+randomUUID().replaceAll('-','').slice(0,24);
const email=owner+'@example.invalid',match='c'+randomUUID().replaceAll('-','').slice(0,24);
const decode=value=>value.replace(/&quot;/g,'"').replace(/&#x27;|&#39;/g,"'").replace(/&amp;/g,'&');
function formFrom(html,section,marker){
 const tags=html.match(/<form\b[^>]*>[\s\S]*?<\/form>/g)||[];
 const fragment=tags.find(tag=>tag.includes(marker||'name="section" value="'+section+'"'));
 assert.ok(fragment,section+' form');
 const form=new FormData();
 for(const input of fragment.match(/<input[^>]+>/g)||[]){
  const name=input.match(/name="([^"]+)"/)?.[1];
  if(name?.startsWith('$ACTION_'))form.append(decode(name),decode(input.match(/value="([^"]*)"/)?.[1]||''));
 }
 assert.ok([...form.keys()].length,'server action metadata');
 if(section)form.set('section',section);return form;
}
async function request(path,options={}){return fetch(base+path,{signal:AbortSignal.timeout(45_000),...options})}
async function main(){
 await db.connect();
 try{
  const {hashPassword}=await import('better-auth/crypto');
  for(const id of [owner,other])await db.query('INSERT INTO "User" (id,email,"emailVerified",name,"updatedAt") VALUES ($1,$2,true,$3,now())',[id,id+'@example.invalid','Sinov profili']);
  await db.query('INSERT INTO "Account" (id,"accountId","userId","providerId",password,"updatedAt") VALUES ($1,$2,$2,\'credential\',$3,now())',[randomUUID(),owner,await hashPassword(password)]);
  await db.query('INSERT INTO "Listing" (id,"ownerId",type,status,title,description,category,"locationId",condition,"imageUrls","fulfillmentTypes","updatedAt") VALUES ($1,$2,\'BARTER\',\'ACTIVE\',\'Sinov quloqchin\',\'Izolyatsiyalangan sinov yozuvi\',\'Elektronika\',\'UZB001\',\'GOOD\',ARRAY[]::text[],ARRAY[]::"FulfillmentType"[],now())',[listing,owner]);
  await db.query('INSERT INTO "Listing" (id,"ownerId",type,status,title,description,category,"locationId",condition,"imageUrls","fulfillmentTypes","updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,ARRAY[]::text[],ARRAY[$10]::"FulfillmentType"[],now())',[match,other,'REQUEST','ACTIVE','Sinov barter so‘rovi','Sinov','Elektronika','UZB001','GOOD','BARTER']);
  const catalog=await (await request('/api/listings?category=0&subcategory=Quloqchin&tab=Barter')).json();
  assert.equal(catalog.items[0]?.id,listing);
  for(const query of ['category=1','category=0&subcategory=Karnay','category=0&tab=Ijara']){
   const response=await (await request('/api/listings?'+query)).json();assert.equal(response.items.length,0);
  }
  for(const path of ['/','/barter','/kerak','/ijara','/nearby','/categories','/favorites','/help','/about','/listing/'+listing])assert.equal((await request(path)).status,200,path);
  const categories=(await (await request('/categories?category=0')).text());
  for(let i=0;i<16;i++)assert.ok(categories.includes('href="/categories?category='+i+'"'),'category '+i);
  for(const path of ['/settings','/profile','/matches','/my-listings','/offers','/my-rentals','/messages','/notifications']){
   const response=await request(path,{redirect:'manual'});if(response.status===307)assert.ok(response.headers.get('location').startsWith('/login?'));else {assert.equal(response.status,200,path);const html=await response.text();assert.ok(html.includes('NEXT_REDIRECT')&&html.includes('/login?returnTo='),path);}
  }
  const login=await request('/api/auth/sign-in/email',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify({email,password})});
  assert.equal(login.status,200,'credential login');
  const cookie=login.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');
  const matchingHtml=await (await request('/matches',{headers:{cookie}})).text();
  assert.ok(matchingHtml.includes('/listing/'+match),'real compatible request matched');
  const extra=await request('/api/auth/sign-in/email',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify({email,password})});
  assert.equal(extra.status,200,'second session');
  const secondaryCookie=extra.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');
  const sessionId=(await (await request('/api/auth/get-session',{headers:{cookie:secondaryCookie}})).json()).session.id;

  const unavailableMail=await request('/api/auth/change-email',{method:'POST',headers:{cookie,origin:base,'content-type':'application/json'},body:JSON.stringify({newEmail:other+'@example.invalid',callbackURL:'/settings'})});
  assert.equal(unavailableMail.status,503,'email change unavailable without delivery configuration');
  const settings=await request('/settings',{headers:{cookie}});
  assert.equal(settings.status,200);const html=await settings.text();
  assert.ok(html.includes('Faol seanslar'));
  const russian=(await (await request('/settings',{headers:{cookie:cookie+'; sandabor-locale=ru'}})).text());
  assert.ok(russian.includes('\u0410\u043a\u0442\u0438\u0432\u043d\u044b\u0435 \u0441\u0435\u0430\u043d\u0441\u044b'));
  assert.ok((await (await request('/categories',{headers:{cookie:'sandabor-locale=ru'}})).text()).includes('\u042d\u043b\u0435\u043a\u0442\u0440\u043e\u043d\u0438\u043a\u0430'));
  const revoke=formFrom(html,null,'value="'+sessionId+'"');revoke.set('id',sessionId);
  await request('/settings',{method:'POST',headers:{cookie,origin:base},body:revoke});
  assert.equal((await db.query('SELECT 1 FROM "Session" WHERE id=$1',[sessionId])).rowCount,0,'remote logout invalidates the other session');
  const profile=formFrom(html,'profile');
  for(const [key,value] of Object.entries({name:'Sinov ismi',displayName:'Sinov nomi',phone:'+998900000000',bio:'Sinov tarjimai holi',locationId:'UZB001'}))profile.set(key,value);
  await request('/settings',{method:'POST',headers:{cookie,origin:base},body:profile});
  const saved=(await db.query('SELECT * FROM "UserSettings" WHERE "userId"=$1',[owner])).rows[0];
  assert.equal(saved?.displayName,'Sinov nomi');assert.equal(saved.profilePublic,false);
  const privacy=formFrom(html,'privacy');privacy.set('profilePublic','on');
  await request('/settings',{method:'POST',headers:{cookie,origin:base},body:privacy});
  const publicProfile=await (await request('/people/'+owner)).text();assert.ok(publicProfile.includes('Sinov nomi'));assert.ok(!publicProfile.includes('+998900000000'));assert.ok(!publicProfile.includes(email));
  const notifications=formFrom(html,'notifications');notifications.set('offer','on');
  await request('/settings',{method:'POST',headers:{cookie,origin:base},body:notifications});
  const muted=(await db.query('SELECT "mutedEvents" FROM "UserSettings" WHERE "userId"=$1',[owner])).rows[0].mutedEvents;
  assert.ok(muted.includes('message'));assert.ok(!muted.includes('offer'));
  for(const path of ['/profile','/matches','/my-listings','/offers','/my-rentals','/messages','/notifications'])assert.equal((await request(path,{headers:{cookie}})).status,200,path);
  const close=formFrom(html,null,'name="password"');close.set('confirm','on');close.set('password','invalid-test-password');
  await request('/settings',{method:'POST',headers:{cookie,origin:base},body:close});
  assert.equal((await db.query('SELECT suspended FROM "User" WHERE id=$1',[owner])).rows[0].suspended,false,'wrong password rejected');
  close.set('password',password);
  await request('/settings',{method:'POST',headers:{cookie,origin:base},body:close,redirect:'manual'});
  const closed=(await db.query('SELECT suspended,email FROM "User" WHERE id=$1',[owner])).rows[0];
  assert.ok(closed.suspended);assert.notEqual(closed.email,email);
  assert.equal((await db.query('SELECT count(*)::int AS n FROM "Session" WHERE "userId"=$1',[owner])).rows[0].n,0);
  await db.query('DELETE FROM "RateLimit" WHERE key=$1',['close-account:'+owner]);
  console.log('Isolated PostgreSQL HTTP audit passed: categories, guest routes, protected routes, sign-in, profile persistence, privacy, notification settings, matching, session revocation and password-confirmed account closure.');
 }finally{
  await db.query('DELETE FROM "RateLimit" WHERE key=$1',['close-account:'+owner]);
  await db.query('DELETE FROM "Listing" WHERE id=ANY($1::text[])',[[listing,match]]);
  await db.query('DELETE FROM "User" WHERE id=ANY($1::text[])',[[owner,other]]);
  await db.end();
 }
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
