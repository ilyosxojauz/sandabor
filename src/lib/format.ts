// Deterministic formatting avoids differences between server and browser ICU data.
export function formatAmount(value:number|null|undefined):string {
 return value==null?'':String(value).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
}
export function formatDate(value:string):string {
 const [year,month,day]=value.slice(0,10).split('-');
 return `${day}.${month}.${year}`;
}
