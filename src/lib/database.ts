import 'server-only';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

const globalDatabase=globalThis as typeof globalThis & { sandaborDatabase?:PrismaClient; sandaborSchemaVersion?:string };
export function getDatabase():PrismaClient|null {
 const connectionString=process.env.DATABASE_URL;
 if(!connectionString)return null;
 if(!globalDatabase.sandaborDatabase||globalDatabase.sandaborSchemaVersion!=='admin-v1'){
  const adapter=new PrismaPg({connectionString});
  globalDatabase.sandaborDatabase=new PrismaClient({adapter});
  globalDatabase.sandaborSchemaVersion='admin-v1';
 }
 return globalDatabase.sandaborDatabase;
}
