import mongoose from 'mongoose';

const communicationSchema = new mongoose.Schema(
  {
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
    type: { type: String, enum: ['Call', 'Email', 'Meeting', 'WhatsApp', 'SMS', 'Other'], default: 'Call' },
    notes: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 },
    date: { type: Date, default: Date.now },
    duration: { type: Number, default: 0 }, // In minutes
    outcome: { type: String, enum: ['Positive', 'Neutral', 'Negative', 'No Contact'], default: 'Neutral' },
    
    // Audit trail
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Indexes for faster queries
communicationSchema.index({ leadId: 1 });
communicationSchema.index({ createdBy: 1 });
communicationSchema.index({ date: -1 });
communicationSchema.index({ type: 1 });

const Communication = mongoose.model('Communication', communicationSchema);
export default Communication;
