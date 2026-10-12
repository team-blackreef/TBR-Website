/** The Team Black Reef badge in the brand colour (white), drawn as a mask so it follows --brand. */
export function BrandMark({ className, glow = true }: { className?: string; glow?: boolean }) {
  return <span className={`brand-mark ${glow ? "brand-mark-glow" : ""} ${className ?? ""}`} aria-hidden="true" />;
}
