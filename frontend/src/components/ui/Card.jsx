function Card({ children, className = "p-4" }) {
  return (
    <div className={`rounded-xl border border-ink/10 bg-paper ${className}`}>
      {children}
    </div>
  );
}

export default Card;
