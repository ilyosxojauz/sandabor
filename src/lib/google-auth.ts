import 'server-only';
import type { GoogleOptions } from '@better-auth/core/social-providers';

export function googleAuthOptions(): GoogleOptions | undefined {
 const clientId=process.env.GOOGLE_CLIENT_ID?.trim();
 const clientSecret=process.env.GOOGLE_CLIENT_SECRET?.trim();
 if(!clientId||!clientSecret)return undefined;
 return {
  clientId,clientSecret,disableDefaultScope:true,scope:['openid','email','profile'],
  accessType:'online',includeGrantedScopes:false,prompt:'select_account',
  disableIdTokenSignIn:true,requireEmailVerification:true,
  mapProfileToUser:profile=>({emailVerified:profile.email_verified===true}),
 };
}
