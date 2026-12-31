import { z } from 'zod';
import { categories } from '@/features/discovery/data';
import { getLocation } from '@/features/location/locations';

const text = (min:number,max:number) => z.string().trim().min(min).max(max);
const common = {
 title: text(5,120), description: text(20,5000),
 category: z.string().refine(value=>categories.includes(value), 'Kategoriyani tanlang.'),
 locationId: z.string().refine(value=>Boolean(getLocation(value)), 'Hududni tanlang.'),
 condition: z.enum(['NEW','GOOD','USED']),
 imageUrls: z.array(z.string().regex(/^\/api\/uploads\/[a-f0-9]{64}-[a-f0-9-]{36}\.webp$/i)).max(8).refine(v=>new Set(v).size===v.length),
};
const money=z.number().int().nonnegative().max(1_000_000_000);
export const listingInputSchema=z.discriminatedUnion('type',[
 z.object({...common,type:z.literal('BARTER'),exchangeWanted:text(3,500),acceptsOther:z.boolean()}),
 z.object({...common,type:z.literal('REQUEST'),fulfillmentTypes:z.array(z.enum(['BARTER','RENTAL'])).min(1).max(2).refine(values=>new Set(values).size===values.length),requestedPeriod:z.string().trim().max(120).optional()}),
 z.object({...common,type:z.literal('RENTAL'),rentalPrice:money.positive(),rentalPeriod:z.enum(['HOURLY','DAILY','WEEKLY','MONTHLY']),refundableDeposit:money.optional(),productValue:money.optional(),returnTerms:text(10,2000),availability:text(3,500)}),
]);
export type ListingInput=z.infer<typeof listingInputSchema>;

export const ownerMutationSchema=z.object({id:z.string().cuid(), action:z.enum(['EDIT','PAUSE','ARCHIVE'])});
