import Lead from '../models/Lead.js';
import Task from '../models/Task.js';
import User from '../models/User.js';

export const getAnalytics = async (req, res) => {
  const totalLeads = await Lead.countDocuments();
  const convertedLeads = await Lead.countDocuments({ status: 'Converted' });
  const lostLeads = await Lead.countDocuments({ status: 'Lost' });
  const pendingFollowUps = await Lead.countDocuments({ status: { $in: ['New', 'Contacted', 'Interested', 'Negotiation'] } });
  const revenueGenerated = await Lead.aggregate([
    { $match: { status: 'Converted' } },
    { $group: { _id: null, total: { $sum: '$dealValue' } } },
  ]);

  const monthlyRevenue = await Lead.aggregate([
    { $match: { status: 'Converted' } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$updatedAt' } },
        revenue: { $sum: '$dealValue' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const teamPerformance = await User.aggregate([
    {
      $lookup: {
        from: 'leads',
        localField: '_id',
        foreignField: 'assignedTo',
        as: 'leads',
      },
    },
    {
      $project: {
        name: 1,
        role: 1,
        totalLeads: { $size: '$leads' },
        conversionRate: {
          $cond: [
            { $eq: [{ $size: '$leads' }, 0] },
            0,
            {
              $multiply: [
                { $divide: [{ $size: { $filter: { input: '$leads', as: 'item', cond: { $eq: ['$$item.status', 'Converted'] } } } }, { $size: '$leads' }] },
                100,
              ],
            },
          ],
        },
        revenueGenerated: {
          $sum: {
            $map: {
              input: '$leads',
              in: {
                $cond: [ { $eq: ['$$this.status', 'Converted'] }, '$$this.dealValue', 0 ]
              }
            }
          }
        }
      },
    },
  ]);

  const tasks = await Task.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } } ,
  ]);

  res.json({
    totalLeads,
    convertedLeads,
    lostLeads,
    revenueGenerated: revenueGenerated[0]?.total || 0,
    pendingFollowUps,
    monthlyRevenue,
    teamPerformance,
    tasks,
  });
};
