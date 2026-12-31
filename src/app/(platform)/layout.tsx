import { AppShell } from "@/components/layout/AppShell";
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const session=await getSession();
  const db=getDatabase();let notifications:{text:string;href:string;unread:boolean}[]=[];let unread=0;let unavailable=false;
  if(session?.user&&db){try{const [items,count]=await Promise.all([db.notification.findMany({where:{userId:session.user.id},orderBy:{createdAt:'desc'},take:4}),db.notification.count({where:{userId:session.user.id,readAt:null}})]);notifications=items.map(x=>({text:x.text,href:x.href,unread:!x.readAt}));unread=count}catch{unavailable=true}}
  else if(session?.user)unavailable=true;
  return <AppShell user={session?.user?{displayName:session.user.name,avatarUrl:session.user.image??undefined}:undefined} notifications={notifications} unreadNotifications={unread} notificationsUnavailable={unavailable}>{children}</AppShell>;
}
