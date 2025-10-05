import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { pgAPI, mapAPI } from '../../services/api';
import PGInfoCard from './PGInfoCard';
import SearchBar from './SearchBar';
import PGCardsView from './PGCardsView';
import { useGeolocation } from '../../hooks/useGeolocation';
import { FaMapMarkedAlt, FaList } from 'react-icons/fa';

const libraries = ['places'];
const mapContainerStyle = {
    width: '100%',
    height: '600px',
};

const defaultCenter = {
    lat: 28.6139,
    lng: 77.2090,
};

// Helper functions OUTSIDE component
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
};

const areNamesSimilar = (name1, name2) => {
    if (!name1 || !name2) return false;
    
    const clean1 = name1.toLowerCase().replace(/[^a-z0-9]/g, '');
    const clean2 = name2.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    if (clean1.includes(clean2) || clean2.includes(clean1)) {
        return true;
    }
    
    const words1 = name1.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    const words2 = name2.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    const commonWords = words1.filter(word => words2.includes(word));
    
    return commonWords.length >= 2;
};

const MapContainer = () => {
    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
        libraries,
    });

    const [map, setMap] = useState(null);
    const [center, setCenter] = useState(defaultCenter);
    const [verifiedPGs, setVerifiedPGs] = useState([]);
    const [unverifiedPGs, setUnverifiedPGs] = useState([]);
    const [selectedPG, setSelectedPG] = useState(null);
    const [nearbyPlaces, setNearbyPlaces] = useState([]);
    const [showNearbyPlaces, setShowNearbyPlaces] = useState(false);
    const [viewMode, setViewMode] = useState('map');
    const [currentLocationMarker, setCurrentLocationMarker] = useState(null);

    const { location, getCurrentLocation, loading: locationLoading, error: locationError } = useGeolocation();

    const onLoad = useCallback((map) => {
        setMap(map);
    }, []);

    const onUnmount = useCallback(() => {
        setMap(null);
    }, []);

    // Filter function that will be used by both fetch and effect
    const filterUnverifiedPGs = useCallback((unverifiedList, verifiedList) => {
        if (!unverifiedList || unverifiedList.length === 0) return [];
        if (!verifiedList || verifiedList.length === 0) return unverifiedList;

        return unverifiedList.filter(unverifiedPG => {
            const pgLat = unverifiedPG.geometry.location.lat();
            const pgLng = unverifiedPG.geometry.location.lng();
            
            const isDuplicate = verifiedList.some(verifiedPG => {
                const distance = calculateDistance(
                    pgLat,
                    pgLng,
                    verifiedPG.location.coordinates[1],
                    verifiedPG.location.coordinates[0]
                );
                
                const nameMatch = areNamesSimilar(unverifiedPG.name, verifiedPG.pgName);
                
                if (distance < 0.15 || nameMatch) {
                    console.log('Filtering duplicate:', {
                        unverified: unverifiedPG.name,
                        verified: verifiedPG.pgName,
                        distance: distance.toFixed(3) + 'km',
                        nameMatch
                    });
                    return true;
                }
                return false;
            });
            
            return !isDuplicate;
        });
    }, []);

    // Fetch verified PGs from database
    const fetchVerifiedPGs = useCallback(async (lat, lng) => {
        try {
            const response = await pgAPI.getNearbyPGs(lat, lng, 10000);
            const verified = response.data.data.pgs;
            setVerifiedPGs(verified);
            return verified; // Return for chaining
        } catch (error) {
            console.error('Error fetching verified PGs:', error);
            return [];
        }
    }, []);

    // Fetch unverified PGs from Google Places
    const fetchUnverifiedPGs = useCallback((lat, lng, verifiedList) => {
        if (!map || !window.google?.maps?.places) return;

        const service = new window.google.maps.places.PlacesService(map);
        
        const request = {
            location: new window.google.maps.LatLng(lat, lng),
            radius: 5000,
            keyword: 'PG hostel accommodation paying guest',
        };

        service.nearbySearch(request, (results, status) => {
            if (status === window.google.maps.places.PlacesServiceStatus.OK) {
                console.log('Google Places found:', results.length);
                console.log('Verified PGs:', verifiedList.length);
                
                const filtered = filterUnverifiedPGs(results, verifiedList);
                console.log('After filtering:', filtered.length);
                
                setUnverifiedPGs(filtered.slice(0, 20));
            }
        });
    }, [map, filterUnverifiedPGs]);

    // Handle location change - fetch verified first, then unverified
    const handleLocationChange = useCallback(async (lat, lng, fromCurrentLocation = false) => {
        const newCenter = { lat, lng };
        setCenter(newCenter);
        
        if (fromCurrentLocation) {
            setCurrentLocationMarker(newCenter);
        }
        
        if (map) {
            map.panTo(newCenter);
        }
        
        // Fetch verified PGs and wait for completion
        const verified = await fetchVerifiedPGs(lat, lng);
        
        // Then fetch unverified with the verified list
        fetchUnverifiedPGs(lat, lng, verified);
    }, [map, fetchVerifiedPGs, fetchUnverifiedPGs]);

    // Re-filter when verified PGs change
    useEffect(() => {
        if (verifiedPGs.length > 0 && unverifiedPGs.length > 0) {
            const filtered = filterUnverifiedPGs(unverifiedPGs, verifiedPGs);
            if (filtered.length !== unverifiedPGs.length) {
                setUnverifiedPGs(filtered);
            }
        }
    }, [verifiedPGs.length]); // Only trigger on count change, not array reference

    useEffect(() => {
        if (location) {
            handleLocationChange(location.lat, location.lng, true);
        }
    }, [location, handleLocationChange]);

    const handleCurrentLocationClick = () => {
        getCurrentLocation();
    };

    const handleVerifiedPGClick = async (pg) => {
        setSelectedPG({ ...pg, type: 'verified' });
        
        try {
            const [restaurants, medical, grocery] = await Promise.all([
                mapAPI.getNearbyPlaces(pg.location.coordinates[1], pg.location.coordinates[0], 'restaurant', 1000),
                mapAPI.getNearbyPlaces(pg.location.coordinates[1], pg.location.coordinates[0], 'hospital', 1000),
                mapAPI.getNearbyPlaces(pg.location.coordinates[1], pg.location.coordinates[0], 'grocery_or_supermarket', 1000),
            ]);

            const amenityPlaces = [
                ...restaurants.data.data.places.slice(0, 5).map(place => ({ ...place, type: 'restaurant' })),
                ...medical.data.data.places.slice(0, 3).map(place => ({ ...place, type: 'medical' })),
                ...grocery.data.data.places.slice(0, 3).map(place => ({ ...place, type: 'grocery' })),
            ];

            setNearbyPlaces(amenityPlaces);
            setShowNearbyPlaces(true);
        } catch (error) {
            console.error('Error fetching nearby places:', error);
        }
    };

    const handleUnverifiedPGClick = (pg) => {
        const searchQuery = `${pg.name} ${pg.vicinity}`;
        window.open(`https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`, '_blank');
    };

    const getMarkerIcon = (type) => {
        if (!window.google?.maps) return null;

        const iconUrls = {
            verified: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png',
            unverified: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
            currentLocation: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png',
            restaurant: 'http://maps.google.com/mapfiles/ms/icons/restaurant.png',
            medical: 'http://maps.google.com/mapfiles/ms/icons/hospitals.png',
            grocery: 'http://maps.google.com/mapfiles/ms/icons/grocerystore.png',
        };

        return {
            url: iconUrls[type] || iconUrls.verified,
            scaledSize: new window.google.maps.Size(
                type === 'currentLocation' ? 50 : 40,
                type === 'currentLocation' ? 50 : 40
            ),
        };
    };

    if (!isLoaded) return <div className="loading-container">Loading Maps...</div>;

    return (
        <div className="map-container">
            <SearchBar 
                onLocationSelect={handleLocationChange}
                onCurrentLocation={handleCurrentLocationClick}
                locationLoading={locationLoading}
                locationError={locationError}
            />

            <div className="view-toggle">
                <button 
                    className={`toggle-btn ${viewMode === 'map' ? 'active' : ''}`}
                    onClick={() => setViewMode('map')}
                >
                    <FaMapMarkedAlt />
                </button>
                <button 
                    className={`toggle-btn ${viewMode === 'cards' ? 'active' : ''}`}
                    onClick={() => setViewMode('cards')}
                >
                    <FaList />
                </button>
            </div>

            <div className="results-summary">
                <span className="result-count">
                    Found {verifiedPGs.length + unverifiedPGs.length} PGs in your area
                </span>
                <div className="result-filters">
                    <span className="filter-badge verified">{verifiedPGs.length} Verified</span>
                    <span className="filter-badge unverified">{unverifiedPGs.length} Unverified</span>
                </div>
            </div>

            {viewMode === 'map' ? (
                <div className="map-view">
                    <GoogleMap
                        mapContainerStyle={mapContainerStyle}
                        center={center}
                        zoom={13}
                        onLoad={onLoad}
                        onUnmount={onUnmount}
                        options={{
                            zoomControl: true,
                            streetViewControl: false,
                            mapTypeControl: false,
                            fullscreenControl: true,
                        }}
                    >
                        {currentLocationMarker && (
                            <Marker
                                position={currentLocationMarker}
                                icon={getMarkerIcon('currentLocation')}
                                title="Your Current Location"
                                zIndex={1000}
                            />
                        )}

                        {verifiedPGs.map((pg) => (
                            <Marker
                                key={`verified-${pg._id}`}
                                position={{
                                    lat: pg.location.coordinates[1],
                                    lng: pg.location.coordinates[0],
                                }}
                                icon={getMarkerIcon('verified')}
                                onClick={() => handleVerifiedPGClick(pg)}
                                title={`Verified: ${pg.pgName}`}
                            />
                        ))}

                        {unverifiedPGs.map((pg, index) => (
                            <Marker
                                key={`unverified-${index}`}
                                position={{
                                    lat: pg.geometry.location.lat(),
                                    lng: pg.geometry.location.lng(),
                                }}
                                icon={getMarkerIcon('unverified')}
                                onClick={() => handleUnverifiedPGClick(pg)}
                                title={`Unverified: ${pg.name}`}
                            />
                        ))}

                        {showNearbyPlaces && nearbyPlaces.map((place, index) => (
                            <Marker
                                key={`amenity-${index}`}
                                position={{
                                    lat: place.geometry.location.lat,
                                    lng: place.geometry.location.lng,
                                }}
                                icon={getMarkerIcon(place.type)}
                                title={`${place.name} (${place.type})`}
                            />
                        ))}

                        {selectedPG && selectedPG.type === 'verified' && (
                            <InfoWindow
                                position={{
                                    lat: selectedPG.location.coordinates[1],
                                    lng: selectedPG.location.coordinates[0],
                                }}
                                onCloseClick={() => {
                                    setSelectedPG(null);
                                    setShowNearbyPlaces(false);
                                    setNearbyPlaces([]);
                                }}
                            >
                                <PGInfoCard pg={selectedPG} nearbyPlaces={nearbyPlaces} />
                            </InfoWindow>
                        )}
                    </GoogleMap>

                    <div className="map-legend">
                        <h4>Map Legend</h4>
                        <div className="legend-item">
                            <span className="legend-dot green"></span>
                            <span>Registered PGs ({verifiedPGs.length})</span>
                        </div>
                        <div className="legend-item">
                            <span className="legend-dot red"></span>
                            <span>Unregistered PGs ({unverifiedPGs.length})</span>
                        </div>
                        <div className="legend-item">
                            <span className="legend-dot blue"></span>
                            <span>Your Location</span>
                        </div>
                        {showNearbyPlaces && (
                            <>
                                <hr />
                                <div className="legend-item">
                                    <span className="legend-icon">🍽️</span>
                                    <span>Restaurants</span>
                                </div>
                                <div className="legend-item">
                                    <span className="legend-icon">🏥</span>
                                    <span>Medical</span>
                                </div>
                                <div className="legend-item">
                                    <span className="legend-icon">🛒</span>
                                    <span>Grocery</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            ) : (
                <PGCardsView 
                    verifiedPGs={verifiedPGs}
                    unverifiedPGs={unverifiedPGs}
                    onVerifiedPGClick={handleVerifiedPGClick}
                    onUnverifiedPGClick={handleUnverifiedPGClick}
                />
            )}
        </div>
    );
};

export default MapContainer;