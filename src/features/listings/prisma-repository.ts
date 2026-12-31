import 'server-only';
import type { ListingInput } from './validation';
import type { ListingRepository } from './authorization';

// Narrow interface allows a generated Prisma client to be injected after the
// database driver and verified-session provider are configured.
type ListingDelegate = {
 findFirst(args:{where:{id:string;ownerId:string};select:{id:true;status:true}}):Promise<{id:string;status:string}|null>;
 updateMany(args:{where:{id:string;ownerId:string;status:string};data:Record<string,unknown>}):Promise<{count:number}>;
};

function toData(input:ListingInput):Record<string,unknown> {
 const common={title:input.title,description:input.description,category:input.category,locationId:input.locationId,condition:input.condition,imageUrls:input.imageUrls,type:input.type};
 const cleared={exchangeWanted:null,acceptsOther:null,fulfillmentTypes:[],requestedPeriod:null,rentalPrice:null,rentalPeriod:null,refundableDeposit:null,productValue:null,returnTerms:null,availability:null};
 if(input.type==='BARTER') return {...common,...cleared,exchangeWanted:input.exchangeWanted,acceptsOther:input.acceptsOther};
 if(input.type==='REQUEST') return {...common,...cleared,fulfillmentTypes:input.fulfillmentTypes,requestedPeriod:input.requestedPeriod??null};
 return {...common,...cleared,rentalPrice:input.rentalPrice,rentalPeriod:input.rentalPeriod,refundableDeposit:input.refundableDeposit??null,productValue:input.productValue??null,returnTerms:input.returnTerms,availability:input.availability};
}

export function createListingRepository(listing:ListingDelegate):ListingRepository {
 return {
  findOwned:(id,ownerId)=>listing.findFirst({where:{id,ownerId},select:{id:true,status:true}}),
  updateOwned:async(id,ownerId,expectedStatus,data)=>{
   const values='status' in data?data:{...toData(data),...(expectedStatus==='ACTIVE'?{status:'PENDING_REVIEW'}:{})};
   const result=await listing.updateMany({where:{id,ownerId,status:expectedStatus},data:values});
   return result.count;
  },
 };
}
