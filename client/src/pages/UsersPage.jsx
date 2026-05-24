import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchUsers, deleteUser } from '../redux/slices/usersSlice.js';
import Button from '../components/ui/Button.jsx';
import Loader from '../components/ui/Loader.jsx';

const roles = ['admin', 'manager', 'employee'];

const UsersPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { users, loading, page, pages } = useSelector((state) => state.users);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  useEffect(() => {
    dispatch(fetchUsers({ search, role }));
  }, [dispatch, search, role]);

  const handleDelete = (id) => {
    if (window.confirm('Delete this user?')) {
      dispatch(deleteUser(id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Team Users</h1>
          <p className="text-slate-500">Admin panel for user management and role assignments.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => navigate('/users/new')}>Add user</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users"
          className="rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
        >
          <option value="">All roles</option>
          {roles.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
        <table className="min-w-full table-auto text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                  <Loader label="Loading users..." />
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-slate-500">No users found</td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user._id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-6 py-4">{user.name}</td>
                  <td className="px-6 py-4">{user.email}</td>
                  <td className="px-6 py-4 capitalize">{user.role}</td>
                  <td className="px-6 py-4">{user.department || 'Sales'}</td>
                  <td className="px-6 py-4 space-x-2">
                    <Link to={`/users/${user._id}/edit`} className="rounded-full border border-brand-600 px-4 py-2 text-sm text-brand-600 hover:bg-brand-50">
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(user._id)}
                      className="rounded-full border border-red-500 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between rounded-3xl bg-white p-6 shadow-lg">
        <p className="text-sm text-slate-500">Showing {users.length} users</p>
        <div className="flex gap-2">
          <button
            onClick={() => dispatch(fetchUsers({ search, role, page: Math.max(1, page - 1) }))}
            disabled={page <= 1}
            className="rounded-2xl border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-50"
          >
            Previous
          </button>
          <button
            onClick={() => dispatch(fetchUsers({ search, role, page: page + 1 }))}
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

export default UsersPage;
