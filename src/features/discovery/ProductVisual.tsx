export function ProductVisual({ index, label }: { index:number; label:string }) {
  return <div role="img" aria-label={label} className="product-visual" style={{backgroundPosition:`${(index%4)*100/3}% ${Math.floor(index/4)*100/3}%`}} />;
}
