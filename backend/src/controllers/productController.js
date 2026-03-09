import { Product } from '../models/Product.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const getProducts = asyncHandler(async (req, res) => {
  const filters = { isActive: true };

  if (req.query.verticalId) {
    filters.verticalId = req.query.verticalId;
  }

  const products = await Product.find(filters).sort({ createdAt: 1 });
  res.json({ products });
});
