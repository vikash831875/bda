import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAnalytics } from '../redux/slices/analyticsSlice.js';

const TeamPerformancePage = () => {
  const dispatch = useDispatch();
  const { stats, loading } = useSelector((state) => state.analytics);

  useEffect(() => {
    dispatch(fetchAnalytics());
  }, [dispatch]);

  if (loading || !stats) {
    return <div className="rounded-3xl bg-white p-8 shadow-lg">Loading performance...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Team Performance</h1>
        <p className="text-slate-500">Evaluate employee contributions and conversion impact.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {stats.teamPerformance.map((member) => (
          <div key={member._id} className="rounded-3xl bg-white p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-slate-900">{member.name}</h2>
            <p className="mt-2 text-slate-500">Role: {member.role}</p>
            <div className="mt-4 space-y-2 text-slate-700">
              <p>Total leads: {member.totalLeads}</p>
              <p>Conversion rate: {Math.round(member.conversionRate)}%</p>
              <p>Revenue: ${member.revenueGenerated.toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TeamPerformancePage;
