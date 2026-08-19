import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const wishlistSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    products: [{ type: Schema.Types.ObjectId, ref: "Product" }],
  },
  { timestamps: true }
);

export type WishlistDocument = InferSchemaType<typeof wishlistSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Wishlist: Model<WishlistDocument> =
  mongoose.models.Wishlist ||
  mongoose.model<WishlistDocument>("Wishlist", wishlistSchema);
