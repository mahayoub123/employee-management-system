import mongoose, { Schema, Document, Types } from "mongoose";

export interface IEmployee extends Document {
  user: Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  position: string;
  department: Types.ObjectId;
  hireDate: Date;
  status: "active" | "inactive";
}

const employeeSchema = new Schema<IEmployee>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    position: {
      type: String,
      required: true,
      trim: true,
    },

    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },

    hireDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

const Employee = mongoose.model<IEmployee>("Employee", employeeSchema);

export default Employee;
