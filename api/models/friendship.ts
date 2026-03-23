import mongoose, { Document, Schema } from 'mongoose';

export interface IFriendship extends Document {
  user: mongoose.Types.ObjectId;
  friend: mongoose.Types.ObjectId;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const FriendshipSchema: Schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  friend: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Ensure that there's only one friendship between two users
FriendshipSchema.index({ user: 1, friend: 1 }, { unique: true });

export default mongoose.model<IFriendship>('Friendship', FriendshipSchema);
