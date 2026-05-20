import Property from '../models/property.js';

const SUPER_ADMIN_ROLES = new Set(['super_admin', 'superadmin']);

const isSuperAdmin = (role) => SUPER_ADMIN_ROLES.has(role);

// @route   POST /api/admin/properties
// @desc    Create a new property listing (Admin only)
export const createAdminProperty = async (req, res) => {
  const { title, category, description, location, images, amenities, inventory } = req.body;

  try {
    const property = await Property.create({
      title,
      category,
      description,
      location,
      images: Array.isArray(images) ? images : [],
      amenities: Array.isArray(amenities) ? amenities : [],
      inventory: Array.isArray(inventory) ? inventory : [],
      createdBy: req.user._id
    });

    return res.status(201).json({
      success: true,
      property
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors || {}).map((err) => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }
    return res.status(400).json({
      success: false,
      message: error.message,
      errorName: error.name,
      errors: error.errors || null
    });
  }
};

// @route   POST /api/admin/properties/:id/inventory
// @desc    Append or replace a property's inventory array (Admin only)
export const upsertAdminPropertyInventory = async (req, res) => {
  const { id } = req.params;
  const { inventory, replace } = req.body;

  if (!Array.isArray(inventory)) {
    return res.status(400).json({ success: false, message: 'Inventory must be an array.' });
  }

  try {
    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found.' });
    }

    if (String(property.createdBy) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Forbidden: admin ownership required.' });
    }

    if (replace === true) {
      property.inventory = inventory;
    } else {
      property.inventory = [...property.inventory, ...inventory];
    }

    const savedProperty = await property.save();

    return res.status(200).json({
      success: true,
      property: savedProperty
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors || {}).map((err) => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }
    return res.status(400).json({
      success: false,
      message: error.message,
      errorName: error.name,
      errors: error.errors || null
    });
  }
};

// @route   GET /api/admin/properties
// @desc    List admin properties (super admin sees all)
export const getAdminProperties = async (req, res) => {
  try {
    const filter = isSuperAdmin(req.user.role) ? {} : { createdBy: req.user._id };
    const properties = await Property.find(filter).lean();

    return res.status(200).json({
      success: true,
      properties
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/admin/properties/:id
// @desc    Update a property listing (Admin owner only)
export const updateAdminProperty = async (req, res) => {
  const { id } = req.params;

  try {
    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found.' });
    }

    if (String(property.createdBy) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Forbidden: admin ownership required.' });
    }

    const updatableFields = [
      'title',
      'category',
      'description',
      'location',
      'images',
      'amenities'
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        property[field] = req.body[field];
      }
    });

    const updatedProperty = await property.save();

    return res.status(200).json({
      success: true,
      property: updatedProperty
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
