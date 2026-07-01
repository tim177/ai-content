import mongoose from "mongoose";

const ContentSchema = new mongoose.Schema(
  {
    user: { type: String, required: true, index: true },
    contentType: { type: String, required: true },
    topic: { type: String, required: true, trim: true },
    tone: { type: String, required: true },
    prompt: { type: String, required: true },
    output: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.models.Content || mongoose.model("Content", ContentSchema);
