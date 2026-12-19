import mongoose from 'mongoose';

const RealtimeRoomSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'ended'],
      default: 'active',
      index: true,
    },
    participants: [
      {
        userId: { type: String, required: true },
        role: { type: String, enum: ['speaker', 'signer', 'observer', 'admin', 'guest'], default: 'observer' },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
    lastEvent: {
      type: String,
      default: 'conversation:created',
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
      index: { expires: 604800 }, // Expire inactive rooms after 7 days
    },
  },
  { timestamps: true }
);

export const RealtimeRoom =
  mongoose.models.RealtimeRoom ||
  mongoose.model('RealtimeRoom', RealtimeRoomSchema);
export default RealtimeRoom;
