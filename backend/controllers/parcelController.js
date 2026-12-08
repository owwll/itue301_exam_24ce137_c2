const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const generateTrackingId = () => {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
};

const findParcelByIdOrTracking = async (id) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    const byId = await Parcel.findById(id);
    if (byId) return byId;
  }
  return Parcel.findOne({ trackingId: id });
};

const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: 'originHubId is required'
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is not operational'
      });
    }

    const numericWeight = Number(weightKg);
    const effectiveService = serviceType || 'standard';
    const charge = Math.round(
      (50 + 20 * numericWeight) * (effectiveService === 'express' ? 1.5 : 1)
    );

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType: effectiveService,
      charge
    });

    const customer = await Customer.findById(req.user.id).select('email').lean();
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer?.email || 'unknown'
    });

    return res.status(201).json({
      success: true,
      parcel
    });
  } catch (err) {
    return next(err);
  }
};

const getAllParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email');

    return res.status(200).json({
      success: true,
      parcels
    });
  } catch (err) {
    return next(err);
  }
};

const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcels
    });
  } catch (err) {
    return next(err);
  }
};

const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found'
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcels'
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel in '${parcel.status}' status; only booked parcels can be cancelled`
      });
    }

    const updated = await Parcel.findOneAndUpdate(
      { _id: parcel._id, status: 'booked' },
      { $set: { status: 'cancelled' } },
      { new: true }
    );

    if (!updated) {
      return res.status(409).json({
        success: false,
        message: 'Concurrent update detected: parcel status was already modified'
      });
    }

    return res.status(200).json({
      success: true,
      parcel: updated
    });
  } catch (err) {
    return next(err);
  }
};

const updateParcelStatus = async (req, res, next) => {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found'
      });
    }

    const currentIndex = STATUS_FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex === STATUS_FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance parcel from terminal status '${parcel.status}'`
      });
    }

    const nextStatus = STATUS_FLOW[currentIndex + 1];
    if (req.body && req.body.status !== undefined && req.body.status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition: from '${parcel.status}' you can only move to '${nextStatus}'`
      });
    }

    const updated = await Parcel.findOneAndUpdate(
      { _id: parcel._id, status: parcel.status },
      { $set: { status: nextStatus } },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(409).json({
        success: false,
        message: 'Concurrent update detected: parcel status was already modified'
      });
    }

    return res.status(200).json({
      success: true,
      parcel: updated
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  bookParcel,
  getAllParcels,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
};
