import Link from 'next/link';
import { ArrowLeft, LockKeyhole, UserRound } from 'lucide-react';
import { safeReturnTo } from '@/features/auth/return-to';
import { getAuth } from '@/lib/auth';
import { AuthForm } from '@/features/auth/AuthForm';
import { mailConfigured } from '@/lib/mail';
import { googleAuthOptions } from '@/lib/google-auth';

export default async function LoginPage({searchParams}:{searchParams:Promise<{returnTo?:string;mode?:string;oauth?:string}>}) {
 const params=await searchParams;const returnTo=safeReturnTo(params.returnTo);const register=params.mode==='register';
 const browseTo=returnTo.startsWith('/listing/')?returnTo.split('?')[0]:'/';
 return <div className="auth-page"><div className="auth-panel"><span className="auth-icon"><UserRound size={25}/></span><p className="auth-eyebrow">SANDABOR HISOBI</p><h1>{register?'SandaBor hisobini yarating':'Hisobingizga kiring'}</h1><p>E’lon berish, taklif yuborish va shaxsiy muloqot uchun hisob kerak bo‘ladi.</p>{getAuth()?<AuthForm key={`${register}-${returnTo}-${params.oauth}`} returnTo={returnTo} mailAvailable={mailConfigured()} googleAvailable={Boolean(googleAuthOptions())} register={register} oauthFailed={params.oauth==='failed'}/>:<div className="auth-unavailable"><LockKeyhole size={20}/><div><strong>Kirish xizmati hali sozlanmagan</strong><p>Ro‘yxatdan o‘tish va kirish hozircha mavjud emas. E’lonlarni mehmon sifatida ko‘rishingiz mumkin.</p></div></div>}<Link href={browseTo} className="auth-home"><ArrowLeft size={15}/> Ko‘rishga qaytish</Link></div></div>;
}
