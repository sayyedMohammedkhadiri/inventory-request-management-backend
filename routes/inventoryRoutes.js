const express = require('express');
const Inventory = require('../models/Inventory');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (search) {
      filter.itemName = { $regex: search, $options: 'i' };
    }

    if (category) {
      filter.category = category;
    }

    const items = await Inventory.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { itemName, category, description, availableQuantity, maxQuantity, unit } = req.body;

    if (!itemName || !category || availableQuantity === undefined || maxQuantity === undefined) {
      return res.status(400).json({ message: 'Item name, category, available quantity, and max quantity are required' });
    }

    if (Number(availableQuantity) > Number(maxQuantity)) {
      return res.status(400).json({ message: 'Available quantity cannot be greater than max quantity' });
    }

    const item = await Inventory.create({
      itemName,
      category,
      description,
      availableQuantity: Number(availableQuantity),
      maxQuantity: Number(maxQuantity),
      unit: unit || 'pcs',
      createdBy: req.user._id
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    const nextAvailable = req.body.availableQuantity !== undefined ? Number(req.body.availableQuantity) : item.availableQuantity;
    const nextMax = req.body.maxQuantity !== undefined ? Number(req.body.maxQuantity) : item.maxQuantity;

    if (nextAvailable > nextMax) {
      return res.status(400).json({ message: 'Available quantity cannot be greater than max quantity' });
    }

    item.itemName = req.body.itemName || item.itemName;
    item.category = req.body.category || item.category;
    item.description = req.body.description ?? item.description;
    item.availableQuantity = nextAvailable;
    item.maxQuantity = nextMax;
    item.unit = req.body.unit || item.unit;

    const updatedItem = await item.save();
    res.json(updatedItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    await item.deleteOne();
    res.json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
