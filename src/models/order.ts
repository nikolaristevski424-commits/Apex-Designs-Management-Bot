import { Schema, model, Document, Types } from 'mongoose';

export interface IOrder extends Document {
  orderId: string;
  guildId: string;
  customerId: string;
  productId: string;
  price: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>({
  orderId: { type: String, required: true, unique: true },
  guildId: { type: String, required: true },
  customerId: { type: String, required: true },
  productId: { type: String },
  price: { type: Number, default: 0 },
  status: { type: String, default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default model<IOrder>('Order', OrderSchema);
