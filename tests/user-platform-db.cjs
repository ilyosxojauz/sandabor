/* eslint-disable @typescript-eslint/no-require-imports -- Isolated database integration runner. */
const assert=require('node:assert/strict');
const {registerHooks}=require('node:module');
const {pathToFileURL,fileURLToPath}=require('node:url');
const {resolve}=require('node:path');
const {existsSync}=require('node:fs');
const {randomUUID}=require('node:crypto');
process.env.DATABASE_URL='postgresql://sandabor_audit@127.0.0.1:55433/postgres';
registerHooks({resolve(name,context,next){
 if(name==='server-only')return {url:'data:text/javascript,export%20{}',shortCircuit:true};
 if(name.startsWith('@/'))name=pathToFileURL(resolve('src',name.slice(2))).href;
 if(context.parentURL?.startsWith('file:')&&(name.startsWith('file:')||name.startsWith('.'))){
  const url=new URL(name,context.parentURL);
  if(existsSync(fileURLToPath(url)+'.ts'))return next(url.href+'.ts',context);
  if(url.pathname.endsWith('.json')&&!context.importAttributes?.type)return next(url.href,{...context,importAttributes:{type:'json'}});
 }
 return next(name,context);
},load(url,context,next){
 if(url.endsWith('/districts.json'))return next(url,{...context,importAttributes:{type:'json'}});
 return next(url,context);
}});
async function main(){
 const {getDatabase}=await import('../src/lib/database.ts');const db=getDatabase();
 const {publicListings}=await import('../src/features/listings/public-data.ts');
 const {notify}=await import('../src/features/notifications/store.ts');
 const {canContact}=await import('../src/features/settings/contact.ts');
 const {categoryIndex,subcategoryTerm}=await import('../src/features/discovery/categories.ts');
 const a=randomUUID(),b=randomUUID();
 const marker='audit'+randomUUID().replaceAll('-','');
 try{
  for(const id of [a,b])await db.user.create({data:{id,name:'Sinov',email:id+'@example.invalid',emailVerified:true}});
  await db.userSettings.create({data:{userId:a,mutedEvents:['message']}});
  assert.equal(await canContact(db,a,b),true);
  await db.userSettings.update({where:{userId:a},data:{blockedIds:[b]}});
  assert.equal(await canContact(db,b,a),false);
  await db.$transaction(async tx=>{await notify(tx,a,'Sinov xabari','/messages','message');await notify(tx,a,'Sinov taklifi','/offers','offer','barter')});
  assert.deepEqual((await db.notification.findMany({where:{userId:a},select:{href:true}})).map(x=>x.href),['/offers']);
  const base={ownerId:a,title:marker+' Quloqchin',description:'Sinov',category:'Elektronika',locationId:'UZB001',condition:'GOOD',imageUrls:[],fulfillmentTypes:[],type:'BARTER',status:'ACTIVE'};
  await db.listing.createMany({data:Array.from({length:15},(_,i)=>({...base,title:base.title+' '+i}))});
  await db.listing.create({data:{...base,title:marker+' Smartfon',category:'Telefonlar'}});
  const q=new URLSearchParams({category:'0',subcategory:'Quloqchin',q:marker,tab:'Barter'});
  const page=await publicListings(q);
  assert.equal(page.unavailable,false);assert.equal(page.items.length,12);assert.ok(page.next);
  const next=await publicListings(new URLSearchParams([...q,['after',page.next]]));
  assert.equal(next.items.length,3);assert.equal(new Set([...page.items,...next.items].map(i=>i.id)).size,15);
  for(const query of [{category:'1'},{subcategory:'Karnay'},{tab:'Ijara'}]){
   const result=await publicListings(new URLSearchParams({...Object.fromEntries(q),...query}));
   assert.equal(result.items.length,query.category?1:0);
  }
  assert.equal(categoryIndex(''),null);assert.equal(categoryIndex('0'),0);assert.equal(subcategoryTerm(1,'Quloqchin'),'');
  await db.user.update({where:{id:a},data:{suspended:true}});
  assert.equal((await publicListings(q)).items.length,0);
  console.log('PostgreSQL integration passed: filter and cursor, visibility, server-side blocking, in-app delivery preferences.');
 }finally{
  await db.listing.deleteMany({where:{ownerId:a}});
  await db.user.deleteMany({where:{id:{in:[a,b]}}});await db.$disconnect();
 }
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
