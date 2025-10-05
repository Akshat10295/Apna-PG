const axios = require('axios');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

exports.getNearbyPlaces = catchAsync(async (req, res, next) => {
    const { lat, lng, type = 'restaurant', radius = 1000 } = req.query;
    
    if (!lat || !lng) {
        return next(new AppError('Please provide latitude and longitude', 400));
    }
    
    try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/place/nearbysearch/json', {
            params: {
                location: `${lat},${lng}`,
                radius,
                type,
                key: process.env.GOOGLE_MAPS_API_KEY
            }
        });
        
        res.status(200).json({
            status: 'success',
            data: {
                places: response.data.results,
            },
        });
    } catch (error) {
        return next(new AppError('Error fetching nearby places', 500));
    }
});

exports.geocodeAddress = catchAsync(async (req, res, next) => {
    const { address } = req.body;
    
    if (!address) {
        return next(new AppError('Please provide an address', 400));
    }
    
    try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
            params: {
                address,
                key: process.env.GOOGLE_MAPS_API_KEY
            }
        });
        
        if (response.data.results.length === 0) {
            return next(new AppError('Address not found', 404));
        }
        
        const location = response.data.results[0].geometry.location;
        
        res.status(200).json({
            status: 'success',
            data: {
                coordinates: location,
                formattedAddress: response.data.results[0].formatted_address,
            },
        });
    } catch (error) {
        return next(new AppError('Error geocoding address', 500));
    }
});