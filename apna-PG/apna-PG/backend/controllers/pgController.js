const PG = require('../models/PG');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const { geocodeAddress } = require('../services/geocoding');

exports.createPG = catchAsync(async (req, res, next) => {
    const coordinates = await geocodeAddress(req.body.address);
    
    const pgData = {
        ...req.body,
        owner: req.user.id,
        location: {
            type: 'Point',
            coordinates: [coordinates.lng, coordinates.lat]
        }
    };
    
    const newPG = await PG.create(pgData);
    
    res.status(201).json({
        status: 'success',
        data: {
            pg: newPG,
        },
    });
});

exports.getNearbyPGs = catchAsync(async (req, res, next) => {
    const { lat, lng, radius = 5000 } = req.query;
    
    if (!lat || !lng) {
        return next(new AppError('Please provide latitude and longitude', 400));
    }
    
    const pgs = await PG.find({
        location: {
            $near: {
                $geometry: {
                    type: 'Point',
                    coordinates: [parseFloat(lng), parseFloat(lat)]
                },
                $maxDistance: parseInt(radius)
            }
        }
    }).populate('owner', 'fullName phoneNumber email');
    
    res.status(200).json({
        status: 'success',
        results: pgs.length,
        data: {
            pgs,
        },
    });
});

exports.getMyPGs = catchAsync(async (req, res, next) => {
    const pgs = await PG.find({ owner: req.user.id });
    
    res.status(200).json({
        status: 'success',
        results: pgs.length,
        data: {
            pgs,
        },
    });
});

exports.getPG = catchAsync(async (req, res, next) => {
    const pg = await PG.findById(req.params.id).populate('owner', 'fullName phoneNumber email');
    
    if (!pg) {
        return next(new AppError('No PG found with that ID', 404));
    }
    
    res.status(200).json({
        status: 'success',
        data: {
            pg,
        },
    });
});

exports.updatePG = catchAsync(async (req, res, next) => {
    if (req.body.address) {
        const coordinates = await geocodeAddress(req.body.address);
        req.body.location = {
            type: 'Point',
            coordinates: [coordinates.lng, coordinates.lat]
        };
    }
    
    const pg = await PG.findOneAndUpdate(
        { _id: req.params.id, owner: req.user.id },
        req.body,
        { new: true, runValidators: true }
    );
    
    if (!pg) {
        return next(new AppError('No PG found with that ID', 404));
    }
    
    res.status(200).json({
        status: 'success',
        data: {
            pg,
        },
    });
});

exports.deletePG = catchAsync(async (req, res, next) => {
    const pg = await PG.findOneAndDelete({
        _id: req.params.id,
        owner: req.user.id
    });
    
    if (!pg) {
        return next(new AppError('No PG found with that ID', 404));
    }
    
    res.status(204).json({
        status: 'success',
        data: null,
    });
});