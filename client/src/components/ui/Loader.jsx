const Loader = ({ label = 'Loading...' }) => {
  return (
    <div className="flex items-center justify-center rounded-3xl bg-white p-8 shadow-lg">
      <div className="flex items-center gap-4 text-slate-600">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
        <span>{label}</span>
      </div>
    </div>
  );
};

export default Loader;
