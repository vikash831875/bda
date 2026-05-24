import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="rounded-3xl bg-white p-10 shadow-xl text-center">
        <h1 className="text-5xl font-bold text-slate-900">404</h1>
        <p className="mt-4 text-slate-600">Page not found. The CRM route you requested does not exist.</p>
        <Link to="/" className="mt-8 inline-flex rounded-2xl bg-brand-600 px-6 py-3 text-white hover:bg-brand-700">
          Return to dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
