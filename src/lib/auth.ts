import 'server-only';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { getDatabase } from './database';
import { mailConfigured, sendAuthMail } from './mail';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { googleAuthOptions } from './google-auth';

type Auth = ReturnType<typeof createAuth>;
let instance:Auth|undefined;
function createAuth(database:NonNullable<ReturnType<typeof getDatabase>>,secret:string,baseURL:string){
 const google=googleAuthOptions();
 return betterAuth({
  database:prismaAdapter(database,{provider:'postgresql',transaction:true}),secret,baseURL,
  trustedOrigins:[new URL(baseURL).origin],
  socialProviders:google?{google}:{},
  account:{accountLinking:{enabled:false,allowDifferentEmails:false},encryptOAuthTokens:true},
  user:{changeEmail:{enabled:true,updateEmailWithoutVerification:false,sendChangeEmailConfirmation:async({user,url})=>sendAuthMail({to:user.email,url,kind:'change-email'})}},
  databaseHooks:{session:{create:{before:async session=>{const user=await database.user.findUnique({where:{id:session.userId},select:{suspended:true}});if(!user||user.suspended)throw new APIError('FORBIDDEN',{message:'Kirish amalga oshmadi.'});return {data:session};}}}},
  emailAndPassword:{enabled:true,minPasswordLength:10,maxPasswordLength:128,autoSignIn:false,resetPasswordTokenExpiresIn:900,revokeSessionsOnPasswordReset:true,sendResetPassword:async({user,url})=>sendAuthMail({to:user.email,url,kind:'reset'})},
  emailVerification:{sendOnSignUp:true,sendOnSignIn:false,autoSignInAfterVerification:false,expiresIn:3600,sendVerificationEmail:async({user,url})=>sendAuthMail({to:user.email,url,kind:'verify'})},
  rateLimit:{enabled:true,storage:'database',window:60,max:100,customRules:{'/sign-in/social':{window:60,max:10},'/callback/*':{window:60,max:20},'/sign-up/email':{window:60,max:5},'/sign-in/email':{window:60,max:10},'/send-verification-email':{window:60,max:5},'/verify-email':{window:60,max:15},'/request-password-reset':{window:60,max:5},'/reset-password':{window:60,max:5},'/change-email':{window:60,max:5}}},
  advanced:{ipAddress:{ipAddressHeaders:[]},useSecureCookies:process.env.NODE_ENV==='production'||new URL(baseURL).protocol==='https:',defaultCookieAttributes:{httpOnly:true,sameSite:'lax'}},
  hooks:{before:createAuthMiddleware(async ctx=>{
   if(ctx.path==='/sign-in/social'){
    if(!google)throw new APIError('SERVICE_UNAVAILABLE',{message:'Google orqali kirish hozir mavjud emas.'});
    if(ctx.body?.provider!=='google'||ctx.body?.scopes||ctx.body?.additionalParams||ctx.body?.idToken)throw new APIError('BAD_REQUEST',{message:'Kirish so‘rovi bajarilmadi.'});
   }
   if(['/sign-up/email','/send-verification-email','/request-password-reset','/change-email'].includes(ctx.path)&&!mailConfigured())throw new APIError('SERVICE_UNAVAILABLE',{message:'Email xizmati sozlanmagan.'});
   if(ctx.path==='/change-password')return {context:{...ctx,body:{...ctx.body,revokeOtherSessions:true}}};
  })},
  plugins:[nextCookies()],
 });
}
export function getAuth():Auth|null {
 const database=getDatabase();const secret=process.env.BETTER_AUTH_SECRET;const baseURL=process.env.BETTER_AUTH_URL;
 if(!database||!secret||secret.length<32||secret==='GENERATE_A_UNIQUE_RANDOM_SECRET_AT_LEAST_32_CHARACTERS'||!baseURL)return null;
 try{const url=new URL(baseURL);if(url.username||url.password||url.search||url.hash||url.pathname!=='/')return null;if(process.env.NODE_ENV==='production'&&url.protocol!=='https:')return null;if(url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname)))return null;}catch{return null}
 return instance??=createAuth(database,secret,baseURL);
}
