import mongoose, { Schema, Document, models } from "mongoose";

export interface IItem extends Document {
    userId: mongoose.Schema.Types.ObjectId,
    encryptedTitle: string;
    encryptedUsername: string;
    encryptedPassword: string;
    encryptedUrl: string;
    encryptedNotes: string;
}

const ItemSchema: Schema = new Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  encryptedTitle: { type: String, required: true },
  encryptedUsername: { type: String, required: true },
  encryptedPassword: { type: String, required: true },
  encryptedUrl: { type: String, required: true },
  encryptedNotes: { type: String, required: true },
}, { timestamps: true });

export default models.Item || mongoose.model<IItem>('Item', ItemSchema);