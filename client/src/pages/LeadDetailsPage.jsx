import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api.js';

const LeadDetailsPage = () => {
  const { id } = useParams();
  const [lead, setLead] = useState(null);
  const [communications, setCommunications] = useState([]);

  useEffect(() => {
    const loadLead = async () => {
      const { data } = await api.get(`/leads/${id}`, { withCredentials: true });
      setLead(data.lead);
      setCommunications(data.communications);
    };
    loadLead();
  }, [id]);

  if (!lead) {
    return <div className="rounded-3xl bg-white p-8 shadow-lg">Loading lead details...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{lead.clientName}</h1>
          <p className="text-slate-500">{lead.companyName} • {lead.industry}</p>
        </div>
        <Link to="/leads" className="rounded-2xl bg-slate-900 px-5 py-3 text-white hover:bg-slate-800">Back to leads</Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-900">Lead overview</h2>
          <div className="mt-5 space-y-4 text-slate-700">
            <p><span className="font-semibold">Email:</span> {lead.email}</p>
            <p><span className="font-semibold">Phone:</span> {lead.phone}</p>
            <p><span className="font-semibold">Status:</span> {lead.status}</p>
            <p><span className="font-semibold">Assigned to:</span> {lead.assignedTo?.name || 'Unassigned'}</p>
            <p><span className="font-semibold">Deal value:</span> ${lead.dealValue.toLocaleString()}</p>
            <p><span className="font-semibold">Notes:</span> {lead.notes || 'No notes yet'}</p>
          </div>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-900">Communication timeline</h2>
          <div className="mt-5 space-y-4">
            {communications.length === 0 ? (
              <p className="text-slate-500">No records found.</p>
            ) : communications.map((item) => (
              <div key={item._id} className="rounded-3xl border border-slate-200 p-4">
                <p className="font-semibold text-slate-900">{item.type}</p>
                <p className="mt-1 text-sm text-slate-500">{new Date(item.date).toLocaleDateString()}</p>
                <p className="mt-3 text-slate-700">{item.notes}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetailsPage;
