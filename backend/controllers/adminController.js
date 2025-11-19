import Order from '../models/Order.js';
import User from '../models/User.js';
import Item from '../models/Item.js';
import Category from '../models/Category.js';
import { checkAndUpdateSpecialStatus } from '../utils/helpers.js';
import { sendSpecialCustomerEmail } from '../utils/email.js';
import Audit from '../models/Audit.js';

// CRITICAL: Update order status with special user logic
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Valid statuses: ${validStatuses.join(', ')}`
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const previousStatus = order.status;
    order.status = status;
    order.updatedAt = new Date();

    if (status === 'delivered') {
      order.actualDelivery = new Date();
    }

    await order.save();

    // CRITICAL BUSINESS RULE: Handle special user transition
    // Only increment totalOrders when transitioning TO 'delivered' from non-delivered state
    if (previousStatus !== 'delivered' && status === 'delivered') {
      const user = await User.findById(order.userId);
      if (user) {
        user.totalOrders += 1;

        // Check if user should unlock special status
        const specialStatusJustUnlocked = await checkAndUpdateSpecialStatus(user);

        // If unlocked, send congratulatory email and record audit
        if (specialStatusJustUnlocked) {
          try {
            await sendSpecialCustomerEmail(user);
            await Audit.create({ action: 'special_email_sent', collectionName: 'User', userId: user._id, ip: req.ip });
          } catch (e) {
            console.error('Error sending special email:', e);
          }
        }

        return res.status(200).json({
          success: true,
          message: 'Order status updated successfully',
          order,
          specialStatusUnlocked: specialStatusJustUnlocked,
          totalOrders: user.totalOrders,
          specialStatus: user.specialStatus
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order status'
    });
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;
    const orders = await Order.find(query)
      .populate('userId', 'name email')
      .populate('items.itemId', 'name price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      pages: Math.ceil(total / limit),
      page: parseInt(page),
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching orders'
    });
  }
};

export const updateItemAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { available } = req.body;

    if (typeof available !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid available status (true/false)'
      });
    }

    const item = await Item.findByIdAndUpdate(id, { available }, { new: true });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Item availability updated',
      item
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating item availability'
    });
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description, image, order } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    const category = new Category({
      name,
      description,
      image,
      order
    });

    await category.save();

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating category'
    });
  }
};

export const createItem = async (req, res, next) => {
  try {
    const { name, description, price, categoryId, images, modifiers, preparationTime, isVegetarian, isSpicy } =
      req.body;

    if (!name || !price || !categoryId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, price, and categoryId'
      });
    }

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const item = new Item({
      name,
      description,
      price,
      categoryId,
      images: images || [],
      modifiers: modifiers || [],
      preparationTime,
      isVegetarian,
      isSpicy
    });

    await item.save();

    res.status(201).json({
      success: true,
      message: 'Item created successfully',
      item
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating item'
    });
  }
};

export const sendSpecialEmails = async (req, res, next) => {
  try {
    // Find users who meet the special criteria (totalOrders >= 5)
    const users = await User.find({ totalOrders: { $gte: 5 } });
    const results = [];

    for (const user of users) {
      try {
        await sendSpecialCustomerEmail(user);
        results.push({ user: user.email, status: 'sent' });
        await Audit.create({ action: 'special_email_sent_admin', collectionName: 'User', userId: user._id, ip: req.ip });
      } catch (e) {
        results.push({ user: user.email, status: 'error', error: e.message });
      }
    }

    res.status(200).json({ success: true, count: results.length, results });
  } catch (error) {
    console.error('sendSpecialEmails error:', error);
    res.status(500).json({ success: false, message: 'Error sending special emails' });
  }
};
