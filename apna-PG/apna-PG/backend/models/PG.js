const mongoose = require('mongoose');

const pgSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    pgName: {
        type: String,
        required: [true, 'A PG must have a name'],
        trim: true
    },
    address: {
        type: String,
        required: [true, 'Please provide the full address']
    },
    location: {
        type: {
            type: String,
            default: 'Point',
            enum: ['Point']
        },
        coordinates: [Number] // [longitude, latitude]
    },
    photos: [String],
    description: {
        type: String,
        trim: true
    },
    amenities: [String],
    rent: {
        type: Number,
        required: [true, 'Please specify the rent']
    },
    contactInfo: {
        phoneNumber: String,
        email: String
    }
}, { timestamps: true });

// Create a geospatial index for the 'location' field for faster queries
pgSchema.index({ location: '2dsphere' });

const PG = mongoose.model('PG', pgSchema);
module.exports = PG;