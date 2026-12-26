import mongoose, { Schema, Document, Types } from "mongoose";

export interface ILeave extends Document {
  employee: Types.ObjectId;
  leaveType: "annual" | "sick" | "unpaid" | "personal";
  startDate: Date;
  endDate: Date;
  reason: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: Types.ObjectId | null;
  reviewedAt?: Date | null;
}

const leaveSchema = new Schema<ILeave>(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },

    leaveType: {
      type: String,
      enum: ["annual", "sick", "unpaid", "personal"],
      required: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const Leave = mongoose.model<ILeave>("Leave", leaveSchema);

export default Leave;
