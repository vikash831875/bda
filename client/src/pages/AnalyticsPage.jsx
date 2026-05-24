import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAnalytics } from '../redux/slices/analyticsSlice.js';

const AnalyticsPage = () => {
  const dispatch = useDispatch();
  const { stats, loading } = useSelector((state) => state.analytics);

  useEffect(() => {
    dispatch(fetchAnalytics());
  }, [dispatch]);

  if (loading || !stats) {
    return <div className="rounded-3xl bg-white p-8 shadow-lg">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Analytics</h1>
        <p className="text-slate-500">Insights into lead and sales performance.</p>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-900">Lead performance</h2>
          <div className="mt-5 space-y-4 text-slate-700">
            <p>Total leads: {stats.totalLeads}</p>
            <p>Converted leads: {stats.convertedLeads}</p>
            <p>Lost leads: {stats.lostLeads}</p>
            <p>Pending follow-ups: {stats.pendingFollowUps}</p>
          </div>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-900">Revenue summary</h2>
          <div className="mt-5 space-y-4 text-slate-700">
            <p>Current revenue: ${stats.revenueGenerated.toLocaleString()}</p>
            <p>Monthly activity points: {stats.monthlyRevenue.length}</p>
          </div>
        </div>
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-slate-900">Tasks by status</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {stats.tasks.map((item) => (
            <div key={item._id} className="rounded-3xl bg-slate-50 p-5">
              <p className="font-semibold text-slate-900">{item._id}</p>
              <p className="mt-2 text-3xl font-bold text-brand-600">{item.count}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
