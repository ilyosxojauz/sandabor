import 'server-only';
import { listingInputSchema, ownerMutationSchema, type ListingInput } from './validation';

// The caller must obtain the user ID from a verified server-side session.
export type ListingRepository = {
 findOwned:(id:string,ownerId:string)=>Promise<{id:string;status:string}|null>;
 updateOwned:(id:string,ownerId:string,expectedStatus:string,data:ListingInput|{status:'PAUSED'|'ARCHIVED'})=>Promise<number>;
};

export async function mutateOwnedListing(repository:ListingRepository, verifiedUserId:string, input:unknown, data?:unknown) {
 if (!verifiedUserId) throw new Error('UNAUTHENTICATED');
 const operation=ownerMutationSchema.parse(input);
 const record=await repository.findOwned(operation.id,verifiedUserId);
 if(!record) throw new Error('NOT_FOUND');
 if(record.status==='ARCHIVED') throw new Error('INVALID_STATE');
 if(operation.action==='PAUSE'&&record.status!=='ACTIVE') throw new Error('INVALID_STATE');
 if(operation.action==='EDIT'&&!['DRAFT','ACTIVE','PAUSED'].includes(record.status)) throw new Error('INVALID_STATE');
 const update=operation.action==='EDIT'?listingInputSchema.parse(data):{status:operation.action==='PAUSE'?'PAUSED' as const:'ARCHIVED' as const};
 if(await repository.updateOwned(operation.id,verifiedUserId,record.status,update)!==1) throw new Error('CONFLICT');
}
