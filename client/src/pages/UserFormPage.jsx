import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api.js';
import { createUser, updateUser } from '../redux/slices/usersSlice.js';
import { useToast } from '../components/ui/ToastProvider.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';

const roles = ['admin', 'manager', 'employee'];

const UserFormPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'employee',
    department: 'Sales',
    phone: '',
    password: '',
  });

  useEffect(() => {
    if (!id) return;
    const loadUser = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/users/${id}`, { withCredentials: true });
        setFormData({
          name: data.name,
          email: data.email,
          role: data.role,
          department: data.department || 'Sales',
          phone: data.phone || '',
          password: '',
        });
      } catch (error) {
        addToast(error.response?.data?.message || error.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, [id, addToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (!payload.password) {
        delete payload.password;
      }

      if (id) {
        await dispatch(updateUser({ id, data: payload })).unwrap();
        addToast('User updated successfully');
      } else {
        await dispatch(createUser(payload)).unwrap();
        addToast('User created successfully');
      }
      navigate('/users');
    } catch (error) {
      addToast(error, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{id ? 'Edit user' : 'Add new user'}</h1>
        <p className="text-slate-500">{id ? 'Update team member permissions and contact details.' : 'Create a new team member with a role and login access.'}</p>
      </div>
      <form onSubmit={handleSubmit} className="grid gap-6 rounded-3xl bg-white p-8 shadow-lg lg:grid-cols-2">
        <Input
          label="Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
        <Select label="Role" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
          {roles.map((roleOption) => (
            <option key={roleOption} value={roleOption}>{roleOption}</option>
          ))}
        </Select>
        <Input
          label="Phone"
          type="text"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        />
        <Input
          label="Department"
          value={formData.department}
          onChange={(e) => setFormData({ ...formData, department: e.target.value })}
        />
        <Input
          label="Password"
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          placeholder={id ? 'Leave blank to keep password' : 'Set a password'}
        />
        <div className="lg:col-span-2 flex justify-end gap-4">
          <Button type="button" className="bg-slate-200 text-slate-800 hover:bg-slate-300" onClick={() => navigate('/users')}>
            Cancel
          </Button>
          <Button type="submit">{loading ? 'Saving...' : id ? 'Update user' : 'Create user'}</Button>
        </div>
      </form>
    </div>
  );
};

export default UserFormPage;
