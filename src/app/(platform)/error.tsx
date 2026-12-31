"use client";
export default function ErrorPage({reset}:{reset:()=>void}){return <div className="location-empty"><h1>Sahifani yuklab bo‘lmadi</h1><p>Qayta urinib ko‘ring.</p><button className="ui-button ui-button--primary" onClick={reset}>Qayta yuklash</button></div>}
