const Card = ({ title, children, className = '' }) => {
  return (
    <div className={`rounded-3xl bg-white p-6 shadow-lg ${className}`}>
      {title && <h2 className="text-lg font-semibold text-slate-900">{title}</h2>}
      {children}
    </div>
  );
};

export default Card;
