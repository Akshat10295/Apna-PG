const axios = require('axios');
const AppError = require('../utils/appError');

exports.geocodeAddress = async (address) => {
    try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
            params: {
                address,
                key: process.env.GOOGLE_MAPS_API_KEY
            }
        });
        
        if (response.data.results.length === 0) {
            throw new AppError('Address not found', 404);
        }
        
        return response.data.results[0].geometry.location;
    } catch (error) {
        throw new AppError('Error geocoding address', 500);
    }
};