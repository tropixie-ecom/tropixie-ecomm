import { Category } from '../models/model.category.js';
import { Product } from '../models/model.product.js';
import { deleteFromCloudinary } from '../config/config.cloudinary.js';
import { resolveImageInput, toSlug } from '../utils/util.image.js';

export async function getCategories(req, res, next) {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    res.json(categories);
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, order, isActive, showInLowerShowcase } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const slug = toSlug(name);
    const exists = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
    if (exists) {
      return res.status(409).json({ message: 'A category with this name already exists.' });
    }

    const image = await resolveImageInput(req, 'tropixie/categories');
    const category = await Category.create({
      name: name.trim(),
      slug,
      order: Number(order) || 0,
      isActive: isActive !== undefined ? isActive === 'true' || isActive === true : true,
      showInLowerShowcase:
        showInLowerShowcase !== undefined
          ? showInLowerShowcase === 'true' || showInLowerShowcase === true
          : false,
      imageUrl: image?.url || '',
      imagePublicId: image?.publicId || '',
    });

    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    const { name, order, isActive, showInLowerShowcase } = req.body;
    if (name && name.trim()) {
      category.name = name.trim();
      category.slug = toSlug(name);
    }
    if (order !== undefined) {
      category.order = Number(order) || 0;
    }
    if (isActive !== undefined) {
      category.isActive = isActive === 'true' || isActive === true;
    }
    if (showInLowerShowcase !== undefined) {
      category.showInLowerShowcase =
        showInLowerShowcase === 'true' || showInLowerShowcase === true;
    }

    const image = await resolveImageInput(req, 'tropixie/categories', category.imagePublicId);
    if (image) {
      category.imageUrl = image.url;
      category.imagePublicId = image.publicId;
    }

    await category.save();
    res.json(category);
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    const productCount = await Product.countDocuments({ category: category._id });
    if (productCount > 0 && req.query.force !== 'true') {
      return res.status(400).json({
        message: `Cannot delete: ${productCount} product(s) belong to this category. Reassign or delete them first.`,
      });
    }

    if (category.imagePublicId) {
      await deleteFromCloudinary(category.imagePublicId);
    }
    await category.deleteOne();
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
}
