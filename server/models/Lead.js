import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    companyName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    industry: { type: String, required: true },
    source: { type: String, default: 'Website' },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost'],
      default: 'New',
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    dealValue: { type: Number, default: 0, min: 0 },
    notes: { type: String, default: '' },
    createdDate: { type: Date, default: Date.now },
    
    // Audit trail
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Indexes for faster queries
leadSchema.index({ assignedTo: 1 });
leadSchema.index({ status: 1 });
leadSchema.index({ createdAt: -1 });
leadSchema.index({ email: 1 });

const Lead = mongoose.model('Lead', leadSchema);
export default Lead;
