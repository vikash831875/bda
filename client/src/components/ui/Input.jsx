const Input = ({ label, error, className = '', ...props }) => {
  return (
    <label className="block">
      {label && <span className="text-sm font-medium text-slate-700">{label}</span>}
      <input
        {...props}
        className={`mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 transition focus:border-brand-500 focus:ring-brand-500 ${className}`}
      />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </label>
  );
};

export default Input;
