import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  discordId: string;
  username: string;
  createdAt: Date;
  wallet: number;
}

const UserSchema = new Schema<IUser>({
  discordId: { type: String, required: true, unique: true },
  username: { type: String },
  wallet: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export default model<IUser>('User', UserSchema);
