import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/features/admin/access';
import { AccountAction } from '@/features/admin/AccountAction';
import type { Prisma } from '@/generated/prisma/client';
export const dynamic='force-dynamic';
const tabs=[['overview','Umumiy'],['barter','Barter'],['kerak','Kerak'],['ijara','Ijara'],['users','Foydalanuvchilar'],['moderation','Moderatsiya'],['audit','Audit tarixi']] as const;
export default async function AdminPage({searchParams}:{searchParams:Promise<{section?:string;q?:string;status?:string;page?:string}>}){
 let access;try{access=await requireAdmin()}catch{notFound()}const {db}=access;const p=await searchParams;const section=tabs.some(t=>t[0]===p.section)?p.section!:'overview';const q=(p.q??'').trim().slice(0,100);const page=Math.max(1,Math.min(10000,Number.parseInt(p.page??'1',10)||1));const size=20;const skip=(page-1)*size;
 const params=new URLSearchParams({section,...(q?{q}:{}),...(p.status?{status:p.status}:{})});const link=(n:number)=>'/admin?'+new URLSearchParams({...Object.fromEntries(params),page:String(n)});
 const type=section==='barter'?'BARTER':section==='kerak'?'REQUEST':'RENTAL';
 const statusList=['DRAFT','PENDING_REVIEW','ACTIVE','PAUSED','REJECTED','ARCHIVED','COMPLETED'] as const;const status=statusList.find(s=>s===p.status);
 const where:Prisma.ListingWhereInput={type,...(status?{status}:{}),...(q?{title:{contains:q,mode:'insensitive'}}:{})};
 const [counts,items,users,audits,agreements]=await Promise.all([
  section==='overview'?Promise.all([db.listing.count(),db.user.count(),db.dispute.count({where:{status:{in:['OPEN','IN_REVIEW']}}})]):null,
  ['barter','kerak','ijara'].includes(section)?db.listing.findMany({where,select:{id:true,title:true,status:true,createdAt:true,owner:{select:{name:true}}},orderBy:[{createdAt:'desc'},{id:'desc'}],skip,take:size+1}):[],
  section==='users'?db.user.findMany({where:{...(q?{OR:[{name:{contains:q,mode:'insensitive'}},{email:{contains:q,mode:'insensitive'}}]}:{}),...(p.status==='suspended'?{suspended:true}:p.status==='active'?{suspended:false}:{})},select:{id:true,name:true,email:true,emailVerified:true,isModerator:true,isAdmin:true,suspended:true,createdAt:true},orderBy:[{createdAt:'desc'},{id:'desc'}],skip,take:size+1}):[],
  section==='audit'?db.adminAudit.findMany({where:q?{OR:[{action:{contains:q,mode:'insensitive'}},{targetId:{contains:q,mode:'insensitive'}},{actorId:{contains:q,mode:'insensitive'}}]}:{},orderBy:[{createdAt:'desc'},{id:'desc'}],skip,take:size+1}):[],
  section==='ijara'?db.agreement.findMany({where:{offer:{kind:'RENTAL',...(q?{listing:{title:{contains:q,mode:'insensitive'}}}:{})}},select:{id:true,status:true,createdAt:true,offer:{select:{listing:{select:{title:true}}}}},orderBy:[{createdAt:'desc'},{id:'desc'}],skip,take:size+1}):[]]);
 const extra=items.length>size||users.length>size||audits.length>size||agreements.length>size;const date=(d:Date)=>d.toLocaleDateString('uz-UZ');
 return <div className="activity-page"><h1 className="page-title">Boshqaruv</h1><p>Faqat ruxsatli administratorlar uchun. Ma’lumotlar PostgreSQL bazasidan olinadi.</p><nav className="admin-nav" aria-label="Boshqaruv bo‘limlari">{tabs.map(([key,label])=><Link aria-current={section===key?'page':undefined} key={key} href={'/admin?section='+key}>{label}</Link>)}</nav>
 {counts&&<div className="activity-card"><h2>Umumiy holat</h2><p>E’lonlar: {counts[0]}</p><p>Foydalanuvchilar: {counts[1]}</p><p>Ochiq nizolar: {counts[2]}</p></div>}
 {section==='moderation'&&<div className="activity-card"><h2>Ko‘rib chiqish</h2><p>Moderatorlarning mavjud ish jarayonidan foydalaning.</p><p><Link className="text-action" href="/moderation">E’lonlarni tekshirish</Link></p><p><Link className="text-action" href="/moderation/disputes">Nizolar va qarorlar</Link></p></div>}
 {!['overview','moderation'].includes(section)&&<form className="admin-search"><input type="hidden" name="section" value={section}/><label>Qidirish <input className="ui-input" name="q" defaultValue={q}/></label>{['barter','kerak','ijara'].includes(section)&&<label>Holat <select name="status" defaultValue={status??''}><option value="">Barcha holatlar</option>{statusList.map(s=><option key={s} value={s}>{s}</option>)}</select></label>}{section==='users'&&<label>Holat <select name="status" defaultValue={p.status??''}><option value="">Barcha hisoblar</option><option value="active">Faol</option><option value="suspended">To‘xtatilgan</option></select></label>}<button className="ui-button ui-button--secondary">Qidirish</button></form>}
 {items.slice(0,size).map(x=><article className="activity-card" key={x.id}><h2>{x.title}</h2><p>{x.status} · {x.owner.name} · {date(x.createdAt)}</p>{x.status==='ACTIVE'&&<Link className="text-action" href={'/listing/'+x.id}>E’lonni ko‘rish</Link>}</article>)}
 {users.slice(0,size).map(u=><article className="activity-card" key={u.id}><h2>{u.name}</h2><p>{u.email} · {u.emailVerified?'Tasdiqlangan':'Tasdiqlanmagan'} · {u.suspended?'To‘xtatilgan':'Faol'}</p><p>{u.isAdmin?'Administrator':u.isModerator?'Moderator':'Foydalanuvchi'} · {date(u.createdAt)}</p>{!u.isAdmin&&<AccountAction id={u.id} suspended={u.suspended}/>}</article>)}
 {audits.slice(0,size).map(a=><article className="activity-card" key={a.id}><h2>{a.action}</h2><p>Kim: {a.actorId} · Obyekt: {a.targetId} · {date(a.createdAt)}</p><p>{a.reason}</p></article>)}
 {section==='ijara'&&<><h2>Ijara kelishuvlari</h2>{agreements.slice(0,size).map(a=><article className="activity-card" key={a.id}><h3>{a.offer.listing.title}</h3><p>{a.status} · {date(a.createdAt)}</p></article>)}</>}
 {!['overview','moderation'].includes(section)&&<nav className="catalog-pagination" aria-label="Sahifalar">{page>1&&<Link href={link(page-1)}>Oldingi</Link>}{extra&&<Link href={link(page+1)}>Keyingi</Link>}</nav>}
 </div>;
}
