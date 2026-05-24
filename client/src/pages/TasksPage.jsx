import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchTasks } from '../redux/slices/tasksSlice.js';
import Button from '../components/ui/Button.jsx';
import Loader from '../components/ui/Loader.jsx';

const statuses = ['All', 'Pending', 'In Progress', 'Completed'];
const priorities = ['All', 'Low', 'Medium', 'High'];

const TasksPage = () => {
  const dispatch = useDispatch();
  const { tasks, loading } = useSelector((state) => state.tasks);
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (statusFilter !== 'All' && task.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;
      if (search && !task.title.toLowerCase().includes(search.toLowerCase()) && !task.description?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [tasks, statusFilter, priorityFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Tasks</h1>
          <p className="text-slate-500">Monitor action items, priorities, and due dates for the team.</p>
        </div>
        <Link to="/tasks/new">
          <Button>Add Task</Button>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks"
          className="rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
        >
          {statuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
        >
          {priorities.map((priority) => (
            <option key={priority} value={priority}>{priority}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {['Pending', 'In Progress', 'Completed'].map((status) => (
          <div key={status} className="rounded-3xl bg-white p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-slate-900">{status}</h2>
            <p className="mt-2 text-3xl font-bold text-brand-600">
              {tasks.filter((task) => task.status === status).length}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
        <table className="min-w-full table-auto text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Assigned</th>
              <th className="px-6 py-4">Priority</th>
              <th className="px-6 py-4">Due Date</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                  <Loader label="Loading tasks..." />
                </td>
              </tr>
            ) : filteredTasks.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-slate-500">No matching tasks</td>
              </tr>
            ) : (
              filteredTasks.map((task) => (
                <tr key={task._id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-6 py-4">{task.title}</td>
                  <td className="px-6 py-4">{task.assignedTo?.name || 'TBD'}</td>
                  <td className="px-6 py-4">{task.priority}</td>
                  <td className="px-6 py-4">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</td>
                  <td className="px-6 py-4">{task.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TasksPage;
