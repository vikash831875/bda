const Button = ({ children, className = '', ...props }) => {
  return (
    <button
      {...props}
      className={
        'inline-flex items-center justify-center rounded-2xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-400 ' +
        className
      }
    >
      {children}
    </button>
  );
};

export default Button;
