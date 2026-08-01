import { Schema, model, Document } from 'mongoose';

export interface IPayment extends Document {
  paymentId: string;
  orderId: string;
  amount: number;
  method: string;
  status: string;
  createdAt: Date;
}

const PaymentSchema = new Schema<IPayment>({
  paymentId: { type: String, required: true, unique: true },
  orderId: { type: String, required: true },
  amount: { type: Number, required: true },
  method: { type: String },
  status: { type: String, default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

export default model<IPayment>('Payment', PaymentSchema);
