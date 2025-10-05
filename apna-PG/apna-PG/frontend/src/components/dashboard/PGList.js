import React from 'react';

const PGList = ({ pgs, onEdit, onDelete }) => {
    if (pgs.length === 0) {
        return (
            <div className="empty-state">
                <div className="empty-icon">🏠</div>
                <h3>No PGs Listed Yet</h3>
                <p>Start by adding your first PG listing to reach potential tenants.</p>
            </div>
        );
    }

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <div className="pg-list">
            <div className="list-header">
                <h2>Your PG Listings ({pgs.length})</h2>
            </div>
            
            <div className="pg-cards">
                {pgs.map((pg) => (
                    <div key={pg._id} className="pg-card">
                        <div className="pg-card-header">
                            <h3>{pg.pgName}</h3>
                            <div className="pg-actions">
                                <button
                                    onClick={() => onEdit(pg)}
                                    className="edit-btn"
                                    title="Edit PG"
                                >
                                    ✏️
                                </button>
                                <button
                                    onClick={() => onDelete(pg._id)}
                                    className="delete-btn"
                                    title="Delete PG"
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>

                        <div className="pg-card-content">
                            <div className="pg-info">
                                <div className="info-item">
                                    <span className="info-label">Address:</span>
                                    <span className="info-value">{pg.address}</span>
                                </div>
                                
                                <div className="info-item">
                                    <span className="info-label">Rent:</span>
                                    <span className="info-value rent">{formatCurrency(pg.rent)}/month</span>
                                </div>

                                {pg.description && (
                                    <div className="info-item">
                                        <span className="info-label">Description:</span>
                                        <span className="info-value">{pg.description}</span>
                                    </div>
                                )}

                                {pg.amenities && pg.amenities.length > 0 && (
                                    <div className="info-item">
                                        <span className="info-label">Amenities:</span>
                                        <div className="amenities-tags">
                                            {pg.amenities.map((amenity, index) => (
                                                <span key={index} className="amenity-tag">
                                                    {amenity}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {(pg.contactInfo?.phoneNumber || pg.contactInfo?.email) && (
                                    <div className="info-item">
                                        <span className="info-label">Contact:</span>
                                        <div className="contact-info">
                                            {pg.contactInfo.phoneNumber && (
                                                <span>📞 {pg.contactInfo.phoneNumber}</span>
                                            )}
                                            {pg.contactInfo.email && (
                                                <span>📧 {pg.contactInfo.email}</span>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="pg-card-footer">
                            <div className="pg-status">
                                <span className="status-indicator verified">✅ Verified</span>
                            </div>
                            <div className="pg-dates">
                                <small>Added: {new Date(pg.createdAt).toLocaleDateString()}</small>
                                {pg.updatedAt !== pg.createdAt && (
                                    <small>Updated: {new Date(pg.updatedAt).toLocaleDateString()}</small>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PGList;