import mongoose, { Schema, Document, Types } from "mongoose";

export interface IDepartment extends Document {
  name: string;
  description: string;
  manager?: Types.ObjectId;
}

const departmentSchema = new Schema<IDepartment>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    manager: {
      type: Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const Department = mongoose.model<IDepartment>("Department", departmentSchema);

export default Department;
