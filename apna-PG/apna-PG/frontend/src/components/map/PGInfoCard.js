import React from 'react';

const PGInfoCard = ({ pg, nearbyPlaces = [] }) => {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const getAmenityIcon = (type) => {
        const icons = {
            restaurant: '🍽️',
            medical: '🏥',
            grocery: '🛒',
        };
        return icons[type] || '📍';
    };

    const groupedPlaces = nearbyPlaces.reduce((acc, place) => {
        if (!acc[place.type]) {
            acc[place.type] = [];
        }
        acc[place.type].push(place);
        return acc;
    }, {});

    return (
        <div className="pg-info-card">
            <div className="info-card-header">
                <h3>{pg.pgName}</h3>
                <div className="verified-badge">✅ Verified</div>
            </div>
            
            {pg.photos && pg.photos.length > 0 && (
                <div className="pg-photos">
                    <img 
                        src={pg.photos[0]} 
                        alt={pg.pgName}
                        className="pg-main-photo"
                    />
                </div>
            )}
            
            <div className="pg-details">
                <div className="detail-item">
                    <strong>📍 Address:</strong> {pg.address}
                </div>
                
                <div className="detail-item">
                    <strong>💰 Rent:</strong> <span className="rent-amount">{formatCurrency(pg.rent)}/month</span>
                </div>
                
                {pg.description && (
                    <div className="detail-item">
                        <strong>📝 Description:</strong> {pg.description}
                    </div>
                )}
                
                {pg.amenities && pg.amenities.length > 0 && (
                    <div className="detail-item">
                        <strong>🏠 Amenities:</strong>
                        <div className="amenities-list">
                            {pg.amenities.map((amenity, index) => (
                                <span key={index} className="amenity-tag">
                                    {amenity}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
                
                {/* Contact Information */}
                <div className="contact-section">
                    <h4>📞 Contact Information</h4>
                    {pg.contactInfo?.phoneNumber && (
                        <div className="contact-item">
                            <strong>Phone:</strong> 
                            <a href={`tel:${pg.contactInfo.phoneNumber}`} className="contact-link">
                                {pg.contactInfo.phoneNumber}
                            </a>
                        </div>
                    )}
                    {pg.contactInfo?.email && (
                        <div className="contact-item">
                            <strong>Email:</strong> 
                            <a href={`mailto:${pg.contactInfo.email}`} className="contact-link">
                                {pg.contactInfo.email}
                            </a>
                        </div>
                    )}
                    {pg.owner && (
                        <div className="contact-item">
                            <strong>Owner:</strong> {pg.owner.fullName}
                        </div>
                    )}
                </div>

                {/* Nearby Amenities */}
                {nearbyPlaces.length > 0 && (
                    <div className="nearby-amenities">
                        <h4>🗺️ Nearby Amenities</h4>
                        {Object.entries(groupedPlaces).map(([type, places]) => (
                            <div key={type} className="amenity-group">
                                <div className="amenity-type-header">
                                    <span className="amenity-icon">{getAmenityIcon(type)}</span>
                                    <span className="amenity-type-name">
                                        {type.charAt(0).toUpperCase() + type.slice(1)}s
                                    </span>
                                    <span className="amenity-count">({places.length})</span>
                                </div>
                                <div className="amenity-list">
                                    {places.slice(0, 3).map((place, index) => (
                                        <div key={index} className="amenity-item">
                                            <div className="amenity-name">{place.name}</div>
                                            {place.rating && (
                                                <div className="amenity-rating">
                                                    ⭐ {place.rating}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    {places.length > 3 && (
                                        <div className="more-amenities">
                                            +{places.length - 3} more {type}s nearby
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="info-card-footer">
    <button
        className="get-directions-btn"
        onClick={() => {
            const { coordinates } = pg.location; // [lng, lat]
            const lat = coordinates[1];
            const lng = coordinates[0];

            const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
            window.open(url, '_blank');
        }}
    >
        Get Directions
    </button>
</div>

        </div>
    );
};

export default PGInfoCard;