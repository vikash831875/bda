import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /.+\@.+\..+/ },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['admin', 'manager', 'employee'], default: 'employee' },
    avatar: { type: String, default: '' },
    phone: { type: String, default: '' },
    department: { type: String, default: 'Sales' },
    
    // Security fields
    isActive: { type: Boolean, default: true },
    refreshToken: { type: String, default: null },
    lastTokenRefresh: { type: Date, default: null },
    lastLogin: { type: Date, default: null },
    loginAttempts: { type: Number, default: 0 },
    lockoutUntil: { type: Date, default: null },
    
    // Audit trail
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

// Index for faster lookups
userSchema.index({ email: 1 });
userSchema.index({ createdAt: -1 });

const User = mongoose.model('User', userSchema);
export default User;
