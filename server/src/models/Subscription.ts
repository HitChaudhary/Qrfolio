import { Document, Schema, Types, model } from "mongoose";
import { PLAN_TYPES, PlanType } from "../utils/subscription";

export interface ISubscription extends Document {
  userId: Types.ObjectId;
  planType: PlanType;
  startDate: Date;
  expiryDate: Date;
  allocatedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    planType: { type: String, enum: PLAN_TYPES, required: true },
    startDate: { type: Date, required: true },
    expiryDate: { type: Date, required: true },
    allocatedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export const Subscription = model<ISubscription>("Subscription", subscriptionSchema);
