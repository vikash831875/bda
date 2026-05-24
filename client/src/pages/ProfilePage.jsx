import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../redux/slices/authSlice.js';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Profile</h1>
        <p className="text-slate-500">Manage your account and settings.</p>
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-lg">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Name</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{user?.name}</p>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Email</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{user?.email}</p>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Role</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{user?.role}</p>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => dispatch(logoutUser())}
              className="rounded-2xl bg-red-600 px-5 py-3 text-white hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
