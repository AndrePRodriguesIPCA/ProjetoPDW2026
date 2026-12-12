export default function Panel({children, className = ''}) {
  return (
    <section className={`game-panel ${className}`}>
      {children}
    </section>
  )
}