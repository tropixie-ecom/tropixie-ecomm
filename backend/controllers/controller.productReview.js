import mongoose from 'mongoose';
import { Product } from '../models/model.product.js';
import { ProductReview } from '../models/model.productReview.js';
import { Customer } from '../models/model.customer.js';

export async function getProductReviews(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const reviews = await ProductReview.find({ productId: id })
      .sort({ createdAt: -1 })
      .select('_id productId customerId customerName rating comment createdAt')
      .lean();

    const count = reviews.length;
    const avgRating =
      count > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1))
        : 0;

    res.json({ reviews, count, avgRating });
  } catch (err) {
    next(err);
  }
}

export async function createProductReview(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const product = await Product.findById(id).select('_id').lean();
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || '').trim();
    const customName = String(req.body.customerName || '').trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Please select a rating between 1 and 5 stars.' });
    }
    if (!comment || comment.length < 3) {
      return res.status(400).json({ message: 'Please write a short review (at least 3 characters).' });
    }

    const customer = await Customer.findById(req.customer.customerId).lean();
    const fallbackName = (req.customer.email || 'Customer').split('@')[0];
    const displayName = customName || customer?.name || fallbackName;

    const review = await ProductReview.create({
      productId: id,
      customerId: req.customer.customerId,
      customerEmail: req.customer.email,
      customerName: displayName,
      rating,
      comment,
    });

    res.status(201).json({
      _id: review._id,
      productId: review.productId,
      customerId: review.customerId,
      customerName: review.customerName,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteProductReview(req, res, next) {
  try {
    const { reviewId } = req.params;
    const review = await ProductReview.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    const isOwnerCustomer =
      req.customer && review.customerId.toString() === String(req.customer.customerId);
    const isAdmin = Boolean(req.admin);

    if (!isOwnerCustomer && !isAdmin) {
      return res.status(403).json({ message: 'Forbidden: cannot delete this review.' });
    }

    await review.deleteOne();
    res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
}
