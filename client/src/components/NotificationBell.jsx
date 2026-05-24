import { useEffect, useState } from 'react';
import { FiBell } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications } from '../redux/slices/notificationsSlice.js';

const NotificationBell = () => {
  const dispatch = useDispatch();
  const { notifications } = useSelector((state) => state.notifications);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  return (
    <div className="relative">
      <button onClick={() => setOpen((value) => !value)} className="rounded-2xl bg-slate-100 p-2 text-slate-700 hover:bg-slate-200">
        <FiBell size={20} />
        {notifications.length > 0 && <span className="absolute -right-1 -top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] text-white">{notifications.length}</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-3 w-80 rounded-3xl bg-white p-4 shadow-2xl">
          <p className="text-sm font-semibold text-slate-900">Notifications</p>
          <div className="mt-4 space-y-3 max-h-72 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-sm text-slate-500">No recent alerts.</p>
            ) : (
              notifications.map((item) => (
                <div key={item.id} className="rounded-3xl border border-slate-200 p-3 hover:bg-slate-50">
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.detail}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
