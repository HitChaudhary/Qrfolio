import { Schema, Types, model } from "mongoose";

export interface IFeedback {
  businessId?: Types.ObjectId;
  slug?: string;
  feedback: string;
  language: string;
  createdAt: Date;
}

const feedbackSchema = new Schema<IFeedback>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "BusinessProfile", index: true },
    slug: { type: String, default: "", trim: true, lowercase: true },
    feedback: { type: String, required: true, trim: true, maxlength: 2000 },
    language: { type: String, default: "English", trim: true, maxlength: 50 },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

feedbackSchema.index({ businessId: 1, createdAt: -1 });

export const Feedback = model<IFeedback>("Feedback", feedbackSchema);

