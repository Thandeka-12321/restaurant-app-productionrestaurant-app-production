import express from 'express';
import { getCategories, getItems, getItemById } from '../controllers/menuController.js';

const router = express.Router();

router.get('/categories', getCategories);
router.get('/items', getItems);
router.get('/items/:id', getItemById);

export default router;
