import mongoose from 'mongoose';
import { CURRENCIES, LIMITS } from '../utils/constants.js';
import { parseDateOnly, todayDateOnly } from '../utils/date.js';

export const SETTINGS_KEY = 'wedding';

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: SETTINGS_KEY,
      immutable: true,
    },
    coupleName1: {
      type: String,
      required: true,
      trim: true,
      maxlength: LIMITS.coupleName,
      default: 'រតនា',
    },
    coupleName2: {
      type: String,
      required: true,
      trim: true,
      maxlength: LIMITS.coupleName,
      default: 'មាលា',
    },
    weddingDate: {
      type: Date,
      required: true,
      default: () => parseDateOnly(todayDateOnly()),
    },
    venue: {
      type: String,
      required: true,
      trim: true,
      maxlength: LIMITS.venue,
      default: 'សាលាបុណ្យ មង្គលសិរី ភ្នំពេញ',
    },
    baseCurrency: {
      type: String,
      enum: CURRENCIES,
      default: 'KHR',
    },
    exchangeRate: {
      type: Number,
      default: 4100,
      min: 1,
      max: LIMITS.maxExchangeRate,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const Settings = mongoose.model('Settings', settingsSchema);
