export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
      <path d="M35 10H17.5a7.5 7.5 0 0 0 0 15H27" stroke="#103B2B" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 38h17.5a7.5 7.5 0 0 0 0-15H21" stroke="#16A34A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
