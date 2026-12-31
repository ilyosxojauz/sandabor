import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDatabase } from '@/lib/database';
import { getSession } from '@/features/auth/session';
import { publicListingWhere } from '@/features/listings/public-data';
import { getLocation } from '@/features/location/locations';
import { Avatar } from '@/components/ui/Avatar';
import { BlockControl } from '@/features/settings/SettingsForms';

export default async function PublicProfile({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const db=getDatabase();if(!db)notFound();
 const viewer=(await getSession())?.user.id;
 const profile=await db.user.findFirst({where:{id,suspended:false,emailVerified:true,settings:{is:{profilePublic:true}}},select:{name:true,image:true,settings:{select:{displayName:true,bio:true,phone:true,locationId:true,phonePublic:true,locationPublic:true,blockedIds:true}},listings:{where:publicListingWhere,select:{id:true,title:true},take:20,orderBy:[{createdAt:'desc'},{id:'desc'}]}}});
 if(!profile?.settings||viewer&&profile.settings.blockedIds.includes(viewer))notFound();
 const {settings}=profile;
 const viewerSettings=viewer?await db.userSettings.findUnique({where:{userId:viewer},select:{blockedIds:true}}):null;
 return <div className="activity-page"><article className="activity-card"><Avatar src={profile.image??undefined}/><h1 className="page-title">{settings.displayName||profile.name}</h1><p>Email tasdiqlangan</p>{settings.bio&&<p>{settings.bio}</p>}{settings.phonePublic&&settings.phone&&<a href={'tel:'+settings.phone}>{settings.phone}</a>}{settings.locationPublic&&<p>{getLocation(settings.locationId)?.label}</p>}{viewer&&viewer!==id&&<BlockControl id={id} blocked={viewerSettings?.blockedIds.includes(id)}/>}</article><h2>Faol e’lonlar</h2>{profile.listings.length?profile.listings.map(x=><article className="activity-card" key={x.id}><Link href={'/listing/'+x.id}>{x.title}</Link></article>):<p>Faol e’lon yo‘q.</p>}</div>;
}
