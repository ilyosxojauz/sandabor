import { locationDistricts, locationRegions } from './locations';

const normalize = (value:string) => value.toLocaleLowerCase().replace(/[‘’'ʻʼ`]/g,'').replace(/[^a-z0-9]/g,'').replace(/(viloyati|viloyat|region|respublikasi|republic|shahri|shahar|city|tumani|tuman|district|province|oblast)$/g,'');

export function resolveAdministrativeArea(address:Record<string,unknown>) {
  if (String(address.country_code ?? '').toLowerCase() !== 'uz') return null;
  const values = (keys:string[]) => keys.map(key => typeof address[key] === 'string' ? normalize(address[key] as string) : '').filter(Boolean);
  const regionNames = values(['state','province','region']);
  const cityNames = values(['city','town','municipality']);
  const stateText=typeof address.state==='string'?address.state.toLocaleLowerCase():'';
  const isTashkent = regionNames.includes('toshkent') || regionNames.includes('tashkent');
  const isTashkentCity = /shah|city|город/.test(stateText) || (!/viloyat|region|oblast|област/.test(stateText) && (cityNames.includes('toshkent') || cityNames.includes('tashkent')));
  const region = isTashkent ? locationRegions.find(r=>r.id===(isTashkentCity?'UZB010':'UZB011')) : locationRegions.find(r => regionNames.includes(normalize(r.name)) || (r.legacy && regionNames.includes(normalize(r.legacy)))) ?? (isTashkentCity ? locationRegions.find(r=>r.id==='UZB010') : undefined);
  if (!region) return null;
  const candidates=values(['city_district','district','county','municipality','city','town']);
  const match=locationDistricts.find(d=>d.regionId===region.id && candidates.includes(normalize(d.name)));
  return match?.id ?? region.id;
}
