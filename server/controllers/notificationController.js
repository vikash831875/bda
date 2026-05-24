import Lead from '../models/Lead.js';
import Task from '../models/Task.js';

export const getNotifications = async (req, res) => {
  const followUps = await Lead.find({ status: { $in: ['New', 'Contacted', 'Interested', 'Negotiation'] } })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('clientName companyName status createdAt');
  const upcomingTasks = await Task.find({ dueDate: { $gte: new Date() } })
    .sort({ dueDate: 1 })
    .limit(5)
    .populate('assignedTo', 'name');

  res.json({
    notifications: [
      ...followUps.map((item) => ({
        id: item._id,
        type: 'Lead Follow-up',
        title: `${item.clientName} needs follow-up`,
        detail: `${item.companyName} is currently ${item.status}`,
        date: item.createdAt,
      })),
      ...upcomingTasks.map((item) => ({
        id: item._id,
        type: 'Task Reminder',
        title: item.title,
        detail: `Due ${new Date(item.dueDate).toLocaleDateString()}`,
        date: item.dueDate,
      })),
    ].sort((a, b) => new Date(b.date) - new Date(a.date)),
  });
};
