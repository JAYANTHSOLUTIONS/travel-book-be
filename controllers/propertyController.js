import Property from '../models/property.js';
import Inventory from '../models/inventory.js';

// @route   POST /api/properties
// @desc    Create a new property listing (Vendor only)
export const createProperty = async (req, res) => {
  const { title, category, description, location, images, amenities } = req.body;

  try {
    const newProperty = await Property.create({
      title,
      category,
      description,
      location,
      images: images || [],
      amenities: amenities || [],
      vendorId: req.user._id
    });

    return res.status(201).json({
      success: true,
      message: 'Property created successfully',
      property: newProperty
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// @route   GET /api/properties/vendor
// @desc    List vendor-specific properties
export const getVendorProperties = async (req, res) => {
  try {
    const properties = await Property.find({ vendorId: req.user._id }).lean();

    return res.status(200).json({
      success: true,
      properties
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/properties
// @desc    List all properties (public)
export const getAllProperties = async (req, res) => {
  try {
    const properties = await Property.find({}).lean();
    if (properties.length === 0) {
      return res.status(200).json({
        success: true,
        properties
      });
    }

    const propertyIds = properties.map((property) => property._id);
    const inventories = await Inventory.find({ propertyId: { $in: propertyIds } }).lean();
    const inventoryByPropertyId = inventories.reduce((accumulator, inventory) => {
      accumulator[String(inventory.propertyId)] = inventory;
      return accumulator;
    }, {});

    const hydratedProperties = properties.map((property) => {
      if (Array.isArray(property.inventory) && property.inventory.length > 0) {
        return property;
      }

      const inventory = inventoryByPropertyId[String(property._id)] || null;
      if (!inventory) {
        return property;
      }

      return {
        ...property,
        inventoryId: inventory
      };
    });

    return res.status(200).json({
      success: true,
      properties: hydratedProperties
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/properties/:id
// @desc    Get a single property by id
export const getPropertyById = async (req, res) => {
  const { id } = req.params;

  try {
    const property = await Property.findById(id).lean();
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found.' });
    }

    if (!Array.isArray(property.inventory) || property.inventory.length === 0) {
      const inventory = await Inventory.findOne({ propertyId: id }).lean();
      if (inventory) {
        property.inventoryId = inventory;
      }
    }

    return res.status(200).json({ success: true, property });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/properties/:id
// @desc    Update a property listing (Vendor only)
export const updateProperty = async (req, res) => {
  const { id } = req.params;

  try {
    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found.' });
    }

    if (String(property.vendorId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Forbidden: vendor ownership required.' });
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
      message: 'Property updated successfully',
      property: updatedProperty
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// @route   DELETE /api/properties/:id
// @desc    Delete a property listing (Vendor only)
export const deleteProperty = async (req, res) => {
  const { id } = req.params;

  try {
    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found.' });
    }

    if (String(property.vendorId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Forbidden: vendor ownership required.' });
    }

    await Inventory.deleteMany({ propertyId: property._id });
    await property.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Property and associated inventories permanently removed'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/properties/:id/inventory
// @desc    Create or update a property's inventory configuration (Vendor only)
export const upsertPropertyInventory = async (req, res) => {
  const { id } = req.params;
  const { roomType, basePricePerNight, capacity, totalInventory } = req.body;

  try {
    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found.' });
    }

    if (String(property.vendorId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Forbidden: vendor ownership required.' });
    }

    let inventory = await Inventory.findOne({ propertyId: id });
    let savedInventory;

    if (inventory) {
      if (roomType !== undefined) {
        inventory.roomType = roomType;
      }

      if (basePricePerNight !== undefined) {
        inventory.basePricePerNight = basePricePerNight;
      }

      if (capacity !== undefined) {
        inventory.capacity = capacity;
      }

      if (totalInventory !== undefined) {
        inventory.totalInventory = totalInventory;
      }

      savedInventory = await inventory.save();
    } else {
      savedInventory = await Inventory.create({
        propertyId: id,
        roomType,
        basePricePerNight,
        capacity,
        totalInventory,
        bookedDates: []
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Inventory tier provisioned successfully for this property!',
      inventory: savedInventory
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};