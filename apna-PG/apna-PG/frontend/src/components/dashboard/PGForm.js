import React, { useState } from 'react';

const PGForm = ({ pg, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        pgName: pg?.pgName || '',
        address: pg?.address || '',
        description: pg?.description || '',
        rent: pg?.rent || '',
        amenities: pg?.amenities || [],
        photos: pg?.photos || [],
        contactInfo: {
            phoneNumber: pg?.contactInfo?.phoneNumber || '',
            email: pg?.contactInfo?.email || '',
        },
    });
    
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [newAmenity, setNewAmenity] = useState('');

    const commonAmenities = [
        'Wi-Fi', 'AC', 'Food', 'Parking', 'Laundry', 'TV', 
        'Refrigerator', 'Geyser', 'Security', 'Power Backup'
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        if (name.startsWith('contactInfo.')) {
            const field = name.split('.')[1];
            setFormData({
                ...formData,
                contactInfo: {
                    ...formData.contactInfo,
                    [field]: value,
                },
            });
        } else {
            setFormData({
                ...formData,
                [name]: value,
            });
        }
        
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: '',
            });
        }
    };

    const handleAmenityToggle = (amenity) => {
        const updatedAmenities = formData.amenities.includes(amenity)
            ? formData.amenities.filter(a => a !== amenity)
            : [...formData.amenities, amenity];
        
        setFormData({
            ...formData,
            amenities: updatedAmenities,
        });
    };

    const handleAddCustomAmenity = () => {
        if (newAmenity.trim() && !formData.amenities.includes(newAmenity.trim())) {
            setFormData({
                ...formData,
                amenities: [...formData.amenities, newAmenity.trim()],
            });
            setNewAmenity('');
        }
    };

    const handleRemoveAmenity = (amenity) => {
        setFormData({
            ...formData,
            amenities: formData.amenities.filter(a => a !== amenity),
        });
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.pgName.trim()) {
            newErrors.pgName = 'PG name is required';
        }
        
        if (!formData.address.trim()) {
            newErrors.address = 'Address is required';
        }
        
        if (!formData.rent || formData.rent <= 0) {
            newErrors.rent = 'Valid rent amount is required';
        }
        
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const formErrors = validateForm();
        if (Object.keys(formErrors).length > 0) {
            setErrors(formErrors);
            return;
        }

        try {
            setLoading(true);
            await onSubmit(formData);
        } catch (error) {
            setErrors({ submit: 'Failed to save PG. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pg-form-container">
            <div className="form-header">
                <h2>{pg ? 'Edit PG' : 'Add New PG'}</h2>
                <button onClick={onCancel} className="cancel-btn">×</button>
            </div>
            
            <form onSubmit={handleSubmit} className="pg-form">
                <div className="form-section">
                    <h3>Basic Information</h3>
                    
                    <div className="form-group">
                        <label htmlFor="pgName">PG Name *</label>
                        <input
                            type="text"
                            id="pgName"
                            name="pgName"
                            value={formData.pgName}
                            onChange={handleChange}
                            className={errors.pgName ? 'error' : ''}
                            placeholder="e.g., Comfort PG for Boys"
                        />
                        {errors.pgName && <span className="error-message">{errors.pgName}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="address">Full Address *</label>
                        <textarea
                            id="address"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            className={errors.address ? 'error' : ''}
                            placeholder="Enter complete address with landmark"
                            rows="3"
                        />
                        {errors.address && <span className="error-message">{errors.address}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="rent">Monthly Rent (₹) *</label>
                        <input
                            type="number"
                            id="rent"
                            name="rent"
                            value={formData.rent}
                            onChange={handleChange}
                            className={errors.rent ? 'error' : ''}
                            placeholder="e.g., 8000"
                            min="0"
                        />
                        {errors.rent && <span className="error-message">{errors.rent}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe your PG, nearby facilities, rules, etc."
                            rows="4"
                        />
                    </div>
                </div>

                <div className="form-section">
                    <h3>Amenities</h3>
                    
                    <div className="amenities-grid">
                        {commonAmenities.map((amenity) => (
                            <label key={amenity} className="amenity-checkbox">
                                <input
                                    type="checkbox"
                                    checked={formData.amenities.includes(amenity)}
                                    onChange={() => handleAmenityToggle(amenity)}
                                />
                                <span>{amenity}</span>
                            </label>
                        ))}
                    </div>

                    <div className="custom-amenity">
                        <input
                            type="text"
                            value={newAmenity}
                            onChange={(e) => setNewAmenity(e.target.value)}
                            placeholder="Add custom amenity"
                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCustomAmenity())}
                        />
                        <button
                            type="button"
                            onClick={handleAddCustomAmenity}
                            className="add-amenity-btn"
                        >
                            Add
                        </button>
                    </div>

                    {formData.amenities.filter(a => !commonAmenities.includes(a)).length > 0 && (
                        <div className="custom-amenities-list">
                            <strong>Custom Amenities:</strong>
                            {formData.amenities
                                .filter(a => !commonAmenities.includes(a))
                                .map((amenity) => (
                                    <span key={amenity} className="custom-amenity-tag">
                                        {amenity}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveAmenity(amenity)}
                                            className="remove-amenity"
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                        </div>
                    )}
                </div>

                <div className="form-section">
                    <h3>Contact Information</h3>
                    
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="contactInfo.phoneNumber">Phone Number</label>
                            <input
                                type="tel"
                                id="contactInfo.phoneNumber"
                                name="contactInfo.phoneNumber"
                                value={formData.contactInfo.phoneNumber}
                                onChange={handleChange}
                                placeholder="e.g., +91 9876543210"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="contactInfo.email">Email</label>
                            <input
                                type="email"
                                id="contactInfo.email"
                                name="contactInfo.email"
                                value={formData.contactInfo.email}
                                onChange={handleChange}
                                placeholder="e.g., contact@example.com"
                            />
                        </div>
                    </div>
                </div>

                {errors.submit && <div className="error-message">{errors.submit}</div>}

                <div className="form-actions">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="cancel-button"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="submit-button"
                        disabled={loading}
                    >
                        {loading ? 'Saving...' : (pg ? 'Update PG' : 'Add PG')}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default PGForm;