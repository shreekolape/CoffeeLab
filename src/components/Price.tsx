/** ₹ price. The rupee sign uses the body font (the display face has no ₹ glyph). */
export function Price({ value, className = '' }: { value: number; className?: string }) {
  return (
    <span className={`tabular-nums ${className}`}>
      <span className="font-sans">₹</span>
      {value.toLocaleString('en-IN')}
    </span>
  )
}
