import { Outlet, NavLink } from 'react-router-dom';
import { FiHome, FiUsers, FiClipboard, FiBarChart2, FiSettings, FiUser, FiMenu, FiSun, FiMoon } from 'react-icons/fi';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import NotificationBell from '../components/NotificationBell.jsx';

const DashboardLayout = () => {
  const [open, setOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const user = useSelector((state) => state.auth.user);

  const navItems = useMemo(
    () => [
      { label: 'Dashboard', to: '/', icon: FiHome },
      { label: 'Leads', to: '/leads', icon: FiClipboard },
      { label: 'Tasks', to: '/tasks', icon: FiUsers },
      { label: 'Team', to: '/team', icon: FiBarChart2 },
      { label: 'Analytics', to: '/analytics', icon: FiBarChart2 },
      { label: 'Profile', to: '/profile', icon: FiUser },
      ...(user?.role === 'admin' ? [{ label: 'Users', to: '/users', icon: FiUsers }] : []),
      { label: 'Settings', to: '/settings', icon: FiSettings },
    ],
    [user]
  );

  useEffect(() => {
    const stored = localStorage.getItem('theme-mode');
    setDarkMode(stored === 'dark');
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme-mode', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme-mode', 'light');
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex">
        <aside className="hidden md:block w-72 bg-slate-950 text-slate-100 min-h-screen shadow-xl">
          <div className="px-6 py-8">
            <div className="text-2xl font-bold text-brand-200">Manufacturing BDA CRM</div>
            <p className="mt-2 text-slate-400">Team management dashboard</p>
          </div>
          <nav className="px-4 py-6 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                      isActive ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>
        <div className="flex-1">
          <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-4 shadow-sm dark:bg-slate-900 dark:border-slate-800 md:px-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-4">
                <button onClick={() => setOpen(!open)} className="md:hidden rounded-xl bg-slate-100 p-2 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <FiMenu size={20} />
                </button>
                <div>
                  <h1 className="text-xl font-semibold">Welcome back, {user?.name || 'Team'}.</h1>
                  <p className="text-slate-500 dark:text-slate-400">Manage leads, tasks, and performance in one place.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setDarkMode((value) => !value)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  {darkMode ? <FiSun size={16} /> : <FiMoon size={16} />}
                  {darkMode ? 'Light' : 'Dark'} mode
                </button>
                <NotificationBell />
                <div className="h-10 w-10 rounded-full bg-brand-500 text-white grid place-items-center">{user?.name?.[0] || 'A'}</div>
              </div>
            </div>
          </header>

          {open && (
            <aside className="md:hidden bg-slate-950 text-slate-100 px-4 py-6">
              <nav className="space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-200 hover:bg-slate-800"
                      onClick={() => setOpen(false)}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </aside>
          )}

          <main className="px-4 py-6 md:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
