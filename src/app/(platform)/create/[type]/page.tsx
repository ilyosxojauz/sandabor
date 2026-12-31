import { notFound, redirect } from "next/navigation";
import { createPageKeys } from "@/config/listing-types";
import { getSession } from '@/features/auth/session';
import { CreateForm } from '@/features/listings/CreateForm';
import { VerifyNotice } from '@/features/auth/VerifyNotice';
import { mailConfigured } from '@/lib/mail';

export default async function CreatePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!Object.hasOwn(createPageKeys, type)) notFound();

  const session=await getSession();
  if(!session?.user)redirect(`/login?returnTo=${encodeURIComponent(`/create/${type}`)}`);
  const names={barter:'Barter e’loni',request:'Kerak so‘rovi',rental:'Ijara e’loni'} as const;
  const types={barter:'BARTER',request:'REQUEST',rental:'RENTAL'} as const;
  const key=type as keyof typeof names;
  if(!session.user.emailVerified)return <div className="create-page"><h1 className="page-title">{names[key]}</h1><VerifyNotice email={session.user.email} returnTo={`/create/${type}`} mailAvailable={mailConfigured()}/></div>;
  return <div className="create-page"><h1 className="page-title">{names[key]}</h1><p>E’lon faqat tekshiruvdan keyin ko‘rinadi.</p><CreateForm type={types[key]}/></div>;
}
