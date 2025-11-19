import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Order from '../models/Order.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected');
  } catch (error) {
    console.error('✗ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

const reconcileUsers = async () => {
  try {
    await connectDB();

    console.log('🔄 Starting user reconciliation...\n');

    const users = await User.find({});
    let updatedCount = 0;

    for (const user of users) {
      // Count delivered orders for this user
      const deliveredOrders = await Order.countDocuments({
        userId: user._id,
        status: 'delivered'
      });

      const previousTotalOrders = user.totalOrders;
      const previousSpecialStatus = user.specialStatus;

      // Update totalOrders
      user.totalOrders = deliveredOrders;

      // Check if should unlock special status
      if (!user.specialStatus && deliveredOrders >= 5) {
        user.specialStatus = true;
        user.specialUnlockedAt = new Date();
      }

      await user.save();

      if (previousTotalOrders !== user.totalOrders || previousSpecialStatus !== user.specialStatus) {
        console.log(`📝 Updated: ${user.email}`);
        console.log(`   totalOrders: ${previousTotalOrders} → ${user.totalOrders}`);
        console.log(`   specialStatus: ${previousSpecialStatus} → ${user.specialStatus}`);
        updatedCount++;
      }
    }

    console.log(`\n✅ Reconciliation completed!`);
    console.log(`   Updated: ${updatedCount} users`);
    console.log(`   Total users processed: ${users.length}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Reconciliation error:', error);
    process.exit(1);
  }
};

reconcileUsers();
