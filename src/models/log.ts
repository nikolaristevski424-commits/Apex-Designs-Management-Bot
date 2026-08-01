import { Schema, model, Document } from 'mongoose';

export interface ILog extends Document {
  level: string;
  message: string;
  meta?: any;
  createdAt: Date;
}

const LogSchema = new Schema<ILog>({
  level: { type: String, default: 'info' },
  message: { type: String },
  meta: { type: Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now }
});

export default model<ILog>('Log', LogSchema);
