import { Review } from '../models/model.review.js';
import { deleteFromCloudinary } from '../config/config.cloudinary.js';
import { resolveImageInput } from '../utils/util.image.js';

export async function getReviews(req, res, next) {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const reviews = await Review.find(filter).sort({ createdAt: -1 }).lean();
    res.json(reviews);
  } catch (err) {
    next(err);
  }
}

export async function createReview(req, res, next) {
  try {
    const image = await resolveImageInput(req, 'tropixie/reviews');
    if (!image) {
      return res.status(400).json({ message: 'WhatsApp screenshot image is required.' });
    }

    const { customerName, note } = req.body;
    const review = await Review.create({
      imageUrl: image.url,
      imagePublicId: image.publicId,
      customerName: (customerName || '').trim(),
      note: (note || '').trim(),
    });

    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    if (review.imagePublicId) {
      await deleteFromCloudinary(review.imagePublicId);
    }

    await review.deleteOne();
    res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
}
