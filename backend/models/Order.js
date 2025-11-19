import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    items: [
      {
        itemId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Item',
          required: true
        },
        name: String,
        quantity: {
          type: Number,
          required: true,
          min: 1
        },
        price: Number,
        modifiers: mongoose.Schema.Types.Mixed
      }
    ],
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    tax: {
      type: Number,
      default: 0,
      min: 0
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: 0
    },
    total: {
      type: Number,
      required: true,
      min: 0
    },
    address: {
      street: String,
      city: String,
      postalCode: String,
      coordinates: { latitude: Number, longitude: Number },
      instructions: String
    },
    paymentInfo: {
      method: { type: String, enum: ['mock', 'stripe', 'paypal'], default: 'mock' },
      token: String,
      last4: String,
      transactionId: String
    },
    // Payment on delivery flag - if true, customer pays when receiving
    paymentOnDelivery: {
      type: Boolean,
      default: false
    },
    // Indicates the order is ready for collection (for pickup orders)
    readyForCollection: {
      type: Boolean,
      default: false
    },
    // Simple audit log attached to order for tamper-evidence and tracing
    auditLogs: [
      {
        action: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        ip: String,
        meta: mongoose.Schema.Types.Mixed,
        createdAt: { type: Date, default: Date.now }
      }
    ],
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'pending'
    },
    estimatedDelivery: Date,
    actualDelivery: Date,
    notes: String,
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Compound index for efficient queries
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Order', orderSchema);
