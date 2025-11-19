import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide an item name'],
      trim: true
    },
    description: {
      type: String,
      maxlength: 1000
    },
    price: {
      type: Number,
      required: [true, 'Please provide a price'],
      min: [0, 'Price cannot be negative']
    },
    images: [
      {
        url: String,
        alt: String
      }
    ],
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true
    },
    modifiers: [
      {
        name: String,
        type: { type: String, enum: ['radio', 'checkbox'] },
        required: Boolean,
        options: [
          {
            label: String,
            price: Number
          }
        ]
      }
    ],
    available: {
      type: Boolean,
      default: true
    },
    preparationTime: {
      type: Number,
      default: 20,
      description: 'Estimated preparation time in minutes'
    },
    isVegetarian: {
      type: Boolean,
      default: false
    },
    isSpicy: {
      type: Boolean,
      default: false
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

export default mongoose.model('Item', itemSchema);
