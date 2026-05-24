import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAnalytics } from '../redux/slices/analyticsSlice.js';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, CartesianGrid } from 'recharts';

const COLORS = ['#6366F1', '#4F46E5', '#2563EB', '#1D4ED8', '#4338CA'];

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { stats, loading } = useSelector((state) => state.analytics);

  useEffect(() => {
    dispatch(fetchAnalytics());
  }, [dispatch]);

  if (loading || !stats) {
    return <div className="rounded-3xl bg-white p-8 shadow-lg">Loading dashboard...</div>;
  }

  const leadStatusData = [
    { name: 'Converted', value: stats.convertedLeads },
    { name: 'Lost', value: stats.lostLeads },
    { name: 'Pending', value: stats.pendingFollowUps },
  ];

  const revenueData = stats.monthlyRevenue.map((item) => ({ month: item._id, revenue: item.revenue }));
  const performanceData = stats.teamPerformance.map((item) => ({ name: item.name, leads: item.totalLeads }));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-4 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Total Leads</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{stats.totalLeads}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Converted</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{stats.convertedLeads}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Lost leads</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{stats.lostLeads}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Revenue</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">${stats.revenueGenerated.toLocaleString()}</p>
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-3 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-900">Leads status</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={leadStatusData} dataKey="value" outerRadius={100} fill="#8884d8" label>
                  {leadStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-900">Monthly revenue</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData} margin={{ top: 20, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fill: '#64748B' }} />
                <YAxis tick={{ fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#4F46E5" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-900">Team performance</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData} margin={{ top: 20, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fill: '#64748B' }} />
                <YAxis tick={{ fill: '#64748B' }} />
                <Tooltip />
                <Line type="monotone" dataKey="leads" stroke="#2563EB" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
