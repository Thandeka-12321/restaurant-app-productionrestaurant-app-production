import Category from '../models/Category.js';
import Item from '../models/Item.js';

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ order: 1, createdAt: 1 });

    res.status(200).json({
      success: true,
      count: categories.length,
      categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching categories'
    });
  }
};

export const getItems = async (req, res, next) => {
  try {
    const { categoryId } = req.query;

    const query = { available: true };
    if (categoryId) {
      query.categoryId = categoryId;
    }

    const items = await Item.find(query).populate('categoryId', 'name slug').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching items'
    });
  }
};

export const getItemById = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate('categoryId', 'name slug');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.status(200).json({
      success: true,
      item
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching item'
    });
  }
};
