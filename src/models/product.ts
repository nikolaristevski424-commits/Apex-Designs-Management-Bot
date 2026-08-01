import { Schema, model, Document } from 'mongoose';

export interface IProduct extends Document {
  productId: string;
  guildId: string;
  name: string;
  description?: string;
  price: number;
  category?: string;
  createdAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  productId: { type: String, required: true, unique: true },
  guildId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  category: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default model<IProduct>('Product', ProductSchema);
