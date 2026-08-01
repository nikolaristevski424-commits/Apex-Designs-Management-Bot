import { Schema, model, Document } from 'mongoose';

export interface IReview extends Document {
  reviewId: string;
  orderId: string;
  authorId: string;
  rating: number;
  comment?: string;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>({
  reviewId: { type: String, required: true, unique: true },
  orderId: { type: String, required: true },
  authorId: { type: String, required: true },
  rating: { type: Number, required: true },
  comment: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default model<IReview>('Review', ReviewSchema);
