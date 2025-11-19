import Order from '../models/Order.js';
import User from '../models/User.js';
import Item from '../models/Item.js';
import Audit from '../models/Audit.js';
import { calculateOrderTotal, checkAndUpdateSpecialStatus } from '../utils/helpers.js';

export const createOrder = async (req, res, next) => {
  try {
    const { items, address, paymentToken, paymentOnDelivery = false } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item'
      });
    }

    if (!address) {
      return res.status(400).json({
        success: false,
        message: 'Delivery address is required'
      });
    }

    if (!paymentToken) {
      return res.status(400).json({
        success: false,
        message: 'Payment token is required'
      });
    }

    // Fetch items to verify availability and get prices
    const itemIds = items.map(item => item.itemId);
    const menuItems = await Item.find({ _id: { $in: itemIds } });

    const enrichedItems = items.map(cartItem => {
      const menuItem = menuItems.find(mi => mi._id.toString() === cartItem.itemId.toString());
      if (!menuItem) {
        throw new Error(`Item ${cartItem.itemId} not found`);
      }
      if (!menuItem.available) {
        throw new Error(`Item ${menuItem.name} is not available`);
      }
      return {
        itemId: menuItem._id,
        name: menuItem.name,
        quantity: cartItem.quantity,
        price: menuItem.price,
        modifiers: cartItem.modifiers || {}
      };
    });

    // Calculate totals
    const { subtotal, tax, deliveryFee, total } = calculateOrderTotal(enrichedItems);

    // Create order
    const order = new Order({
      userId: req.user.userId,
      items: enrichedItems,
      subtotal,
      tax,
      deliveryFee,
      total,
      address,
      paymentInfo: {
        method: paymentOnDelivery ? 'cod' : 'mock',
        token: paymentOnDelivery ? undefined : paymentToken,
        transactionId: paymentOnDelivery ? undefined : `mock_${Date.now()}`
      },
      paymentOnDelivery: !!paymentOnDelivery,
      status: 'confirmed',
      estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000) // 45 minutes
    });

    await order.save();

    // attach audit log to order and create global audit record
    order.auditLogs.push({ action: 'order_created', by: req.user.userId, ip: req.ip, meta: { total } });
    await order.save();
    await Audit.create({ action: 'order_created', collectionName: 'Order', docId: order._id, userId: req.user.userId, ip: req.ip, meta: { total } });

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Error creating order'
    });
  }
};

export const getUserOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user.userId })
      .populate('items.itemId', 'name price image')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching orders'
    });
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.itemId', 'name price image');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check authorization - user can only see their own orders
    if (order.userId.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching order'
    });
  }
};
