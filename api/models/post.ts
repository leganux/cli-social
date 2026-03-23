import mongoose, { Document, Schema } from 'mongoose';

export interface IPost extends Document {
  author: mongoose.Types.ObjectId;
  content: string;
  imageData?: string;
  codeSnippet?: {
    language: string;
    code: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema: Schema = new Schema({
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  imageData: { type: String },
  codeSnippet: {
    language: { type: String },
    code: { type: String }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model<IPost>('Post', PostSchema);
