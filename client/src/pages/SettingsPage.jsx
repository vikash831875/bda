const SettingsPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Settings</h1>
        <p className="text-slate-500">Configure your workspace preferences.</p>
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-lg">
        <div className="space-y-4 text-slate-700">
          <div className="flex items-center justify-between rounded-3xl bg-slate-50 p-5">
            <div>
              <p className="font-semibold text-slate-900">Dark mode</p>
              <p className="text-sm text-slate-500">Enable a darker theme across the dashboard.</p>
            </div>
            <button className="rounded-full bg-brand-600 px-4 py-2 text-white">Enable</button>
          </div>
          <div className="flex items-center justify-between rounded-3xl bg-slate-50 p-5">
            <div>
              <p className="font-semibold text-slate-900">Notifications</p>
              <p className="text-sm text-slate-500">Manage alert delivery for leads and tasks.</p>
            </div>
            <button className="rounded-full bg-slate-900 px-4 py-2 text-white">Manage</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
