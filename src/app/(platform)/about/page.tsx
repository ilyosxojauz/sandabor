import Link from 'next/link';
export default function About(){
 return <div className="activity-page"><h1 className="page-title">Biz haqimizda</h1><p>SandaBor — O‘zbekistonda buyumlarni almashtirish, so‘rash va vaqtincha foydalanish platformasi.</p><article className="activity-card"><h2>Buyumga yangi imkoniyat</h2><p>Barter orqali buyum almashtiring, Kerak bo‘limida ehtiyojingizni bildiring yoki Ijara orqali kerakli muddatga buyum toping.</p><div className="category-subnav"><Link href="/barter">Barter</Link><Link href="/kerak">Kerak</Link><Link href="/ijara">Ijara</Link><Link href="/help">Yordam markazi</Link></div></article></div>;
}
