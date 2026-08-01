import { Schema, model, Document } from 'mongoose';

export interface ITicket extends Document {
  ticketId: string;
  guildId: string;
  channelId: string;
  creatorId: string;
  status: string;
  staffAssigned: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const TicketSchema = new Schema<ITicket>({
  ticketId: { type: String, required: true, unique: true },
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  creatorId: { type: String, required: true },
  status: { type: String, default: 'open' },
  staffAssigned: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default model<ITicket>('Ticket', TicketSchema);
