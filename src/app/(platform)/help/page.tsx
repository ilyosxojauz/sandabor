import Link from 'next/link';
export default function Help(){
 return <div className="activity-page"><h1 className="page-title">Yordam markazi</h1>
 <details className="activity-card"><summary>E’lon qanday beriladi?</summary><p>Hisobga kiring, emailingizni tasdiqlang va buyum turiga mos shaklni to‘ldiring. E’lon tekshiruvdan keyin hammaga ko‘rinadi.</p><Link href="/create/barter" className="text-action">Barter e’loni</Link><Link href="/create/request" className="text-action">Kerak so‘rovi</Link><Link href="/create/rental" className="text-action">Ijara e’loni</Link></details>
 <details className="activity-card"><summary>Ijara shartlari va garov</summary><p>Taklifni tasdiqlashdan avval narx, muddat, garov va qaytarish shartlarini tekshiring. SandaBor to‘lov yoki garovni saqlamaydi va zararni qoplashni kafolatlamaydi.</p><Link href="/my-rentals" className="text-action">Ijaralarim</Link></details>
 <details className="activity-card"><summary>Kelishuvda muammo bo‘lsa nima qilaman?</summary><p>Kelishuv sahifasidan nizo oching va dalilni yuboring. Uni ishtirokchilar va moderator ko‘ra oladi.</p><Link href="/offers" className="text-action">Takliflarim</Link></details>
 <details className="activity-card"><summary>Hisob va parol</summary><p>Profil va maxfiylikni Sozlamalarda boshqaring. Parolni eslay olmasangiz, email orqali tiklashni so‘rang.</p><Link href="/settings" className="text-action">Sozlamalar</Link><Link href="/forgot-password" className="text-action">Parolni tiklash</Link></details></div>;
}
