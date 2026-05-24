import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';

const AddLeadPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    clientName: '',
    companyName: '',
    email: '',
    phone: '',
    industry: '',
    source: 'Website',
    status: 'New',
    dealValue: 0,
    notes: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/leads', formData, { withCredentials: true });
    navigate('/leads');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Add Lead</h1>
        <p className="text-slate-500">Create a new lead record for the pipeline.</p>
      </div>
      <form onSubmit={handleSubmit} className="grid gap-6 rounded-3xl bg-white p-8 shadow-lg lg:grid-cols-2">
        {[
          { label: 'Client Name', name: 'clientName', type: 'text' },
          { label: 'Company Name', name: 'companyName', type: 'text' },
          { label: 'Email', name: 'email', type: 'email' },
          { label: 'Phone', name: 'phone', type: 'text' },
          { label: 'Industry', name: 'industry', type: 'text' },
        ].map((field) => (
          <label key={field.name} className="block">
            <span className="text-sm font-medium text-slate-700">{field.label}</span>
            <input
              type={field.type}
              value={formData[field.name]}
              onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
              required
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
            />
          </label>
        ))}
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Source</span>
          <select
            value={formData.source}
            onChange={(e) => setFormData({ ...formData, source: e.target.value })}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
          >
            <option>Website</option>
            <option>Referral</option>
            <option>Email</option>
            <option>Call</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Status</span>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
          >
            {['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost'].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label className="block lg:col-span-2">
          <span className="text-sm font-medium text-slate-700">Notes</span>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
          />
        </label>
        <button type="submit" className="col-span-2 rounded-2xl bg-brand-600 px-6 py-3 text-white hover:bg-brand-700">
          Save lead
        </button>
      </form>
    </div>
  );
};

export default AddLeadPage;
