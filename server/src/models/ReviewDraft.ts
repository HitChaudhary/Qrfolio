import { Schema, Types, model } from "mongoose";

export interface IReviewDraft {
  businessId?: Types.ObjectId;
  slug?: string;
  text: string;
  createdAt: Date;
}

const reviewDraftSchema = new Schema<IReviewDraft>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "BusinessProfile", index: true },
    slug: { type: String, default: "", trim: true, lowercase: true },
    text: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

reviewDraftSchema.index({ businessId: 1, createdAt: -1 });

export const ReviewDraft = model<IReviewDraft>("ReviewDraft", reviewDraftSchema);

