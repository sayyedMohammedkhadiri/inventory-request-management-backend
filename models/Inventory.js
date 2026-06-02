const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    availableQuantity: {
      type: Number,
      required: true,
      min: 0
    },
    maxQuantity: {
      type: Number,
      required: true,
      min: 1
    },
    unit: {
      type: String,
      default: 'pcs'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Inventory', inventorySchema);
