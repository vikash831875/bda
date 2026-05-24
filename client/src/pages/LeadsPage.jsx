import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchLeads } from '../redux/slices/leadsSlice.js';
import Button from '../components/ui/Button.jsx';
import Loader from '../components/ui/Loader.jsx';

const statuses = ['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost'];

const LeadsPage = () => {
  const dispatch = useDispatch();
  const { leads = [], loading, total, page, pages } = useSelector((state) => state.leads);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('createdAt');
  const apiUrl = import.meta.env.VITE_API_URL || '';

  useEffect(() => {
    dispatch(fetchLeads({ status: filter, search, sort, page: 1 }));
  }, [dispatch, filter, search, sort]);

  const handlePage = (nextPage) => {
    if (nextPage < 1 || nextPage > pages) return;
    dispatch(fetchLeads({ status: filter, search, sort, page: nextPage }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Leads</h1>
          <p className="text-slate-500">Track and manage every opportunity in your sales funnel.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={`${apiUrl}/api/leads/export`}
            className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-white transition hover:bg-slate-800"
          >
            Export CSV
          </a>
          <Link to="/leads/new">
            <Button>Add Lead</Button>
          </Link>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search leads"
          className="rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
        >
          <option value="">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
        >
          <option value="createdAt">Newest</option>
          <option value="dealValue">Deal value</option>
        </select>
      </div>
      <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
        <table className="min-w-full table-auto text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-6 py-4">Client</th>
              <th className="px-6 py-4">Company</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Assigned</th>
              <th className="px-6 py-4">Deal value</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                  <Loader label="Loading leads..." />
                </td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-slate-500">No leads found</td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead._id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-6 py-4">{lead.clientName}</td>
                  <td className="px-6 py-4">{lead.companyName}</td>
                  <td className="px-6 py-4">{lead.status}</td>
                  <td className="px-6 py-4">{lead.assignedTo?.name || 'Unassigned'}</td>
                  <td className="px-6 py-4">${Number(lead.dealValue).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <Link to={`/leads/${lead._id}`} className="text-brand-600 hover:underline">View</Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between rounded-3xl bg-white p-6 shadow-lg">
        <p className="text-sm text-slate-500">Showing {leads.length} of {total} leads</p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePage(page - 1)}
            disabled={page <= 1}
            className="rounded-2xl border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-50"
          >
            Previous
          </button>
          <span className="text-sm text-slate-500">Page {page} of {pages}</span>
          <button
            onClick={() => handlePage(page + 1)}
            disabled={page >= pages}
            className="rounded-2xl border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeadsPage;
