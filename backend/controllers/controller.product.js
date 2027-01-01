import mongoose from 'mongoose';
import { Product } from '../models/model.product.js';
import { Category } from '../models/model.category.js';
import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from '../config/config.cloudinary.js';

function parseBool(value, fallback = false) {
  if (value === undefined || value === null || value === '') return fallback;
  return value === true || value === 'true';
}

function parseNumberOrNull(value) {
  if (value === undefined || value === null || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function parseOptionList(rawList, fallbackStr = '') {
  if (Array.isArray(rawList)) {
    return Array.from(new Set(rawList.map((s) => String(s).trim()).filter(Boolean)));
  }
  const source =
    typeof rawList === 'string' && rawList.trim() ? rawList : fallbackStr || '';
  if (!source || !String(source).trim()) return [];
  try {
    const parsed = JSON.parse(source);
    if (Array.isArray(parsed)) {
      return Array.from(new Set(parsed.map((s) => String(s).trim()).filter(Boolean)));
    }
  } catch {
    // comma-separated fallback
  }
  return Array.from(
    new Set(
      String(source)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

function parseSideImageUrls(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((u) => String(u).trim()).filter(Boolean).slice(0, 3);
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((u) => String(u).trim()).filter(Boolean).slice(0, 3);
    }
  } catch {
    // newline or comma-separated fallback
  }
  return String(raw)
    .split(/[\n,]+/)
    .map((u) => u.trim())
    .filter(Boolean)
    .slice(0, 3);
}

export async function getProducts(req, res, next) {
  try {
    const { category, trending, bestSeller, featured, onSale, productType, search, all } =
      req.query;
    const filter = all === 'true' ? {} : { isActive: true };

    if (category && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() }).lean();
        if (catDoc) {
          filter.category = catDoc._id;
        } else {
          return res.json([]);
        }
      }
    }

    if (trending === 'true') filter.isTrending = true;
    if (bestSeller === 'true') filter.isBestSeller = true;
    if (featured === 'true') filter.isFeatured = true;
    if (onSale === 'true') filter.isOnSale = true;
    if (productType && ['non-customized', 'customized'].includes(productType)) {
      filter.productType = productType;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { itemCode: regex },
        { description: regex },
        { size: regex },
        { sizes: regex },
        { materials: regex },
        { colors: regex },
      ];
    }

    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .lean();

    res.json(products);
  } catch (err) {
    next(err);
  }
}

export async function getProductById(req, res, next) {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug')
      .lean();
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const {
      title,
      itemCode,
      description,
      productType,
      price,
      discountedPrice,
      sizes,
      size,
      materials,
      colors,
      category,
      isTrending,
      isBestSeller,
      isFeatured,
      isOnSale,
      saleLabel,
      isActive,
      imageUrl,
      sideImageUrls,
    } = req.body;

    if (!title?.trim() || !description?.trim() || !category) {
      return res.status(400).json({
        message: 'Title, description, and category are required.',
      });
    }

    const normalizedType =
      productType === 'customized' ? 'customized' : 'non-customized';
    const parsedPrice = parseNumberOrNull(price);
    const parsedDiscount = parseNumberOrNull(discountedPrice);

    if (normalizedType === 'non-customized' && (parsedPrice === null || parsedPrice <= 0)) {
      return res.status(400).json({
        message: 'Fixed price is required for non-customized products.',
      });
    }

    const mainFile = req.files?.image?.[0] || req.file;
    let mainImg = null;
    if (mainFile?.buffer) {
      mainImg = await uploadBufferToCloudinary(mainFile.buffer, 'tropixie/products');
    } else if (imageUrl?.trim()) {
      mainImg = { url: imageUrl.trim(), publicId: '' };
    }

    if (!mainImg) {
      return res.status(400).json({ message: 'Main product image is required.' });
    }

    const sideFiles = req.files?.sideImages || [];
    const uploadedSides = [];
    for (const f of sideFiles.slice(0, 3)) {
      const uploaded = await uploadBufferToCloudinary(f.buffer, 'tropixie/products');
      uploadedSides.push(uploaded);
    }

    const extraUrls = parseSideImageUrls(sideImageUrls);
    for (const url of extraUrls) {
      if (uploadedSides.length < 3) {
        uploadedSides.push({ url, publicId: '' });
      }
    }

    const parsedSizes = parseOptionList(sizes, size);
    const parsedMaterials = parseOptionList(materials);
    const parsedColors = parseOptionList(colors);

    const product = await Product.create({
      title: title.trim(),
      itemCode: (itemCode || '').trim(),
      description: description.trim(),
      productType: normalizedType,
      price: parsedPrice,
      discountedPrice:
        parsedDiscount !== null && parsedPrice !== null && parsedDiscount < parsedPrice
          ? parsedDiscount
          : null,
      sizes: parsedSizes,
      size: parsedSizes.join(', '),
      materials: parsedMaterials,
      colors: parsedColors,
      category,
      imageUrl: mainImg.url,
      imagePublicId: mainImg.publicId,
      sideImages: uploadedSides,
      isTrending: parseBool(isTrending, false),
      isBestSeller: parseBool(isBestSeller, false),
      isFeatured: parseBool(isFeatured, false),
      isOnSale: parseBool(isOnSale, Boolean(parsedDiscount && parsedPrice && parsedDiscount < parsedPrice)),
      saleLabel: (saleLabel || '').trim(),
      isActive: parseBool(isActive, true),
    });

    const populated = await product.populate('category', 'name slug');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const {
      title,
      itemCode,
      description,
      productType,
      price,
      discountedPrice,
      sizes,
      size,
      materials,
      colors,
      category,
      isTrending,
      isBestSeller,
      isFeatured,
      isOnSale,
      saleLabel,
      isActive,
      imageUrl,
      sideImageUrls,
    } = req.body;

    if (title !== undefined) product.title = title.trim();
    if (itemCode !== undefined) product.itemCode = itemCode.trim();
    if (description !== undefined) product.description = description.trim();
    if (productType !== undefined && ['non-customized', 'customized'].includes(productType)) {
      product.productType = productType;
    }
    if (price !== undefined) product.price = parseNumberOrNull(price);
    if (discountedPrice !== undefined) {
      const disc = parseNumberOrNull(discountedPrice);
      product.discountedPrice =
        disc !== null && product.price !== null && disc < product.price ? disc : null;
    }
    if (sizes !== undefined || size !== undefined) {
      const parsedSizes = parseOptionList(sizes, size);
      product.sizes = parsedSizes;
      product.size = parsedSizes.join(', ');
    }
    if (materials !== undefined) {
      product.materials = parseOptionList(materials);
    }
    if (colors !== undefined) {
      product.colors = parseOptionList(colors);
    }
    if (category !== undefined) product.category = category;
    if (isTrending !== undefined) product.isTrending = parseBool(isTrending, product.isTrending);
    if (isBestSeller !== undefined) {
      product.isBestSeller = parseBool(isBestSeller, product.isBestSeller);
    }
    if (isFeatured !== undefined) product.isFeatured = parseBool(isFeatured, product.isFeatured);
    if (isOnSale !== undefined) product.isOnSale = parseBool(isOnSale, product.isOnSale);
    if (saleLabel !== undefined) product.saleLabel = saleLabel.trim();
    if (isActive !== undefined) product.isActive = parseBool(isActive, product.isActive);

    const mainFile = req.files?.image?.[0] || req.file;
    if (mainFile?.buffer) {
      const uploaded = await uploadBufferToCloudinary(mainFile.buffer, 'tropixie/products');
      if (product.imagePublicId) await deleteFromCloudinary(product.imagePublicId);
      product.imageUrl = uploaded.url;
      product.imagePublicId = uploaded.publicId;
    } else if (imageUrl && imageUrl.trim()) {
      product.imageUrl = imageUrl.trim();
      product.imagePublicId = '';
    }

    const sideFiles = req.files?.sideImages || [];
    const extraUrls = parseSideImageUrls(sideImageUrls);
    if (sideFiles.length > 0 || sideImageUrls !== undefined) {
      const nextSides = [];
      for (const f of sideFiles.slice(0, 3)) {
        const uploaded = await uploadBufferToCloudinary(f.buffer, 'tropixie/products');
        nextSides.push(uploaded);
      }
      for (const url of extraUrls) {
        if (nextSides.length < 3) {
          nextSides.push({ url, publicId: '' });
        }
      }
      if (nextSides.length > 0 || sideImageUrls === '') {
        for (const old of product.sideImages || []) {
          if (old.publicId) await deleteFromCloudinary(old.publicId);
        }
        product.sideImages = nextSides;
      }
    }

    await product.save();
    const populated = await product.populate('category', 'name slug');
    res.json(populated);
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    if (product.imagePublicId) {
      await deleteFromCloudinary(product.imagePublicId);
    }
    for (const side of product.sideImages || []) {
      if (side.publicId) await deleteFromCloudinary(side.publicId);
    }

    await product.deleteOne();
    res.json({ message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
}
