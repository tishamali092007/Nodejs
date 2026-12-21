const Category = require("../models/Category");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const mongoose = require("mongoose");

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({
    name: 1,
  });

  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories,
  });
});

const getCategoryById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, "Invalid category ID");
  }

  const category = await Category.findOne({
    _id: req.params.id,
    isActive: true,
  });

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  res.status(200).json({
    success: true,
    data: category,
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, estimatedRate, unit } = req.body;

  if (!name || estimatedRate === undefined || estimatedRate === "") {
    throw new ApiError(400, "Name and estimated rate are required");
  }

  if (!Number.isFinite(Number(estimatedRate)) || Number(estimatedRate) < 0) {
    throw new ApiError(400, "Estimated rate must be a valid non-negative number");
  }

  const category = await Category.create({
    name,
    description,
    image,
    estimatedRate: Number(estimatedRate),
    unit,
  });

  res.status(201).json({
    success: true,
    message: "Category created successfully",
    data: category,
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, "Invalid category ID");
  }

  const updates = { ...req.body };

  delete updates._id;
  delete updates.isActive;
  delete updates.createdAt;
  delete updates.updatedAt;

  if (updates.estimatedRate !== undefined) {
    if (
      !Number.isFinite(Number(updates.estimatedRate)) ||
      Number(updates.estimatedRate) < 0
    ) {
      throw new ApiError(400, "Estimated rate must be a valid non-negative number");
    }

    updates.estimatedRate = Number(updates.estimatedRate);
  }

  const category = await Category.findByIdAndUpdate(
    req.params.id,
    updates,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  res.status(200).json({
    success: true,
    message: "Category updated successfully",
    data: category,
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, "Invalid category ID");
  }

  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  res.status(200).json({
    success: true,
    message: "Category deactivated successfully",
  });
});

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
