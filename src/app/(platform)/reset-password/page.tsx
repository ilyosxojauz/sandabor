import { ResetPasswordForm } from '@/features/auth/ResetPasswordForm';
export const metadata={referrer:'no-referrer' as const,robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{token?:string}>}){const {token}=await searchParams;return <ResetPasswordForm token={typeof token==='string'&&token.length<=512?token:''}/>}
