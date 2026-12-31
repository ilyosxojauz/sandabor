// End dates are date-only. The deadline is the end of that day in Uzbekistan (UTC+5).
export function isOverdue(status:string,kind:string,end:Date|null,now=Date.now(),returned=false){
 return !returned&&kind==='RENTAL'&&['RENTAL_ACTIVE','RETURN_PENDING','DISPUTED'].includes(status)&&Boolean(end&&now>=end.getTime()+19*60*60*1000);
}
