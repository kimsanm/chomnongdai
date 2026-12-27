import mongoose from 'mongoose';
import { CURRENCIES, GIFT_TYPES, SIDES } from '../utils/constants.js';

const giftSchema = new mongoose.Schema(
  {
    guestName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      enum: CURRENCIES,
      default: 'KHR',
    },
    giftType: {
      type: String,
      enum: GIFT_TYPES,
      default: 'cash',
    },
    side: {
      type: String,
      enum: SIDES,
      default: 'guest',
    },
    tableNumber: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    receivedAt: {
      type: Date,
      required: true,
      default: () => new Date(),
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

giftSchema.index({ receivedAt: -1, createdAt: -1 });
giftSchema.index({ createdAt: -1 });
giftSchema.index({ giftType: 1 });
giftSchema.index({ side: 1 });
giftSchema.index({ guestName: 1 });

export const Gift = mongoose.model('Gift', giftSchema);
