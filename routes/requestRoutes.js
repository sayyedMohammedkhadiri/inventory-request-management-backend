const express = require('express');
const Inventory = require('../models/Inventory');
const InventoryRequest = require('../models/InventoryRequest');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, authorize('staff'), async (req, res) => {
  try {
    const { itemId, requestedQuantity, message } = req.body;

    if (!itemId || !requestedQuantity) {
      return res.status(400).json({ message: 'Item and requested quantity are required' });
    }

    const quantity = Number(requestedQuantity);
    if (quantity <= 0) {
      return res.status(400).json({ message: 'Requested quantity must be greater than zero' });
    }

    const item = await Inventory.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    if (quantity > item.availableQuantity) {
      return res.status(400).json({
        message: 'Requested quantity must not exceed available inventory stock'
      });
    }

    const request = await InventoryRequest.create({
      staff: req.user._id,
      item: item._id,
      requestedQuantity: quantity,
      message
    });

    const populatedRequest = await InventoryRequest.findById(request._id)
      .populate('staff', 'name email role')
      .populate('item', 'itemName category availableQuantity unit');

    res.status(201).json(populatedRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my', protect, authorize('staff'), async (req, res) => {
  try {
    const requests = await InventoryRequest.find({ staff: req.user._id })
      .populate('item', 'itemName category availableQuantity unit')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/all', protect, authorize('admin'), async (req, res) => {
  try {
    const requests = await InventoryRequest.find()
      .populate('staff', 'name email role')
      .populate('item', 'itemName category availableQuantity unit')
      .populate('processedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, adminComment } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const request = await InventoryRequest.findById(req.params.id).populate('item');
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending requests can be processed' });
    }

    if (status === 'approved') {
      const item = await Inventory.findById(request.item._id);

      if (!item || request.requestedQuantity > item.availableQuantity) {
        return res.status(400).json({ message: 'Cannot approve because available stock is insufficient' });
      }

      item.availableQuantity -= request.requestedQuantity;
      await item.save();
    }

    request.status = status;
    request.adminComment = adminComment || '';
    request.processedBy = req.user._id;
    request.processedAt = new Date();

    const updatedRequest = await request.save();
    const populatedRequest = await InventoryRequest.findById(updatedRequest._id)
      .populate('staff', 'name email role')
      .populate('item', 'itemName category availableQuantity unit')
      .populate('processedBy', 'name email');

    res.json(populatedRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
