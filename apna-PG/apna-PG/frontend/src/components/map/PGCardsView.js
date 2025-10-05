import React from 'react';
import { FaHome } from 'react-icons/fa';

const PGCardsView = ({ verifiedPGs, unverifiedPGs, onVerifiedPGClick, onUnverifiedPGClick }) => {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    if (verifiedPGs.length === 0 && unverifiedPGs.length === 0) {
        return (
            <div className="cards-view">
                <div className="empty-state">
                    <div className="empty-icon"><FaHome /></div>
                    <h3>No PGs found in this area</h3>
                    <p>Try searching in a different location or expand your search radius.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="cards-view">
            {/* Verified PGs Section */}
            {verifiedPGs.length > 0 && (
                <div className="pg-section">
                    <div className="section-header verified">
                        <h3>
                            <span className="section-icon">✅</span>
                            Verified PGs ({verifiedPGs.length})
                        </h3>
                        <p>These PGs are registered and verified on our platform</p>
                    </div>
                    
                    <div className="pg-cards-grid">
                        {verifiedPGs.map((pg) => (
                            <div key={pg._id} className="pg-card verified" onClick={() => onVerifiedPGClick(pg)}>
                                <div className="pg-card-badge">
                                    <span className="badge verified">✅ Verified</span>
                                </div>
                                
                                <div className="pg-card-header">
                                    <h4>{pg.pgName}</h4>
                                    <div className="pg-rent">{formatCurrency(pg.rent)}/month</div>
                                </div>

                                <div className="pg-card-body">
                                    <div className="pg-address">
                                        <span className="address-icon">📍</span>
                                        <span>{pg.address}</span>
                                    </div>

                                    {pg.description && (
                                        <div className="pg-description">
                                            {pg.description.length > 100 
                                                ? `${pg.description.substring(0, 100)}...` 
                                                : pg.description
                                            }
                                        </div>
                                    )}

                                    {pg.amenities && pg.amenities.length > 0 && (
                                        <div className="pg-amenities">
                                            <span className="amenities-label">Amenities:</span>
                                            <div className="amenities-tags">
                                                {pg.amenities.slice(0, 3).map((amenity, index) => (
                                                    <span key={index} className="amenity-tag">
                                                        {amenity}
                                                    </span>
                                                ))}
                                                {pg.amenities.length > 3 && (
                                                    <span className="amenity-tag more">
                                                        +{pg.amenities.length - 3} more
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="pg-card-footer">
                                    <div className="pg-contact">
                                        {pg.contactInfo?.phoneNumber && (
                                            <span className="contact-item">
                                                📞 {pg.contactInfo.phoneNumber}
                                            </span>
                                        )}
                                        {pg.owner && (
                                            <span className="owner-name">
                                                &nbsp;Owner: {pg.owner.fullName}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Unverified PGs Section */}
            {unverifiedPGs.length > 0 && (
                <div className="pg-section">
                    <div className="section-header unverified">
                        <h3>
                            <span className="section-icon">❓</span>
                            Unverified PGs ({unverifiedPGs.length})
                        </h3>
                        <p>These PGs are found via Google search and are not verified</p>
                    </div>
                    
                    <div className="pg-cards-grid">
                        {unverifiedPGs.map((pg, index) => (
                            <div key={index} className="pg-card unverified" onClick={() => onUnverifiedPGClick(pg)}>
                                <div className="pg-card-badge">
                                    <span className="badge unverified">❓ Unverified</span>
                                </div>
                                
                                <div className="pg-card-header">
                                    <h4>{pg.name}</h4>
                                    {pg.rating && (
                                        <div className="pg-rating">
                                            ⭐ {pg.rating} ({pg.user_ratings_total || 0} reviews)
                                        </div>
                                    )}
                                </div>

                                <div className="pg-card-body">
                                    <div className="pg-address">
                                        <span className="address-icon">📍</span>
                                        <span>{pg.vicinity}</span>
                                    </div>

                                    {pg.types && (
                                        <div className="pg-types">
                                            {pg.types.slice(0, 3).map((type, typeIndex) => (
                                                <span key={typeIndex} className="type-tag">
                                                    {type.replace(/_/g, ' ').toLowerCase()}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    {pg.price_level && (
                                        <div className="price-level">
                                            Price Level: {'💰'.repeat(pg.price_level)}
                                        </div>
                                    )}
                                </div>

                                <div className="pg-card-footer">
                                    <div className="pg-status">
                                        {pg.opening_hours?.open_now !== undefined && (
                                            <span className={`status ${pg.opening_hours.open_now ? 'open' : 'closed'}`}>
                                                {pg.opening_hours.open_now ? '🟢 Open Now' : '🔴 Closed'}
                                            </span>
                                        )}
                                    </div>
                                    <button className="google-search-btn">
                                        Search on Google
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PGCardsView;