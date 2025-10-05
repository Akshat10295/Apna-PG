import React, { useState, useRef } from 'react';
import { Autocomplete } from '@react-google-maps/api';
import { FaSearch } from 'react-icons/fa';
import { FaLocationArrow } from 'react-icons/fa';
import { FaExclamationTriangle } from 'react-icons/fa';
import { FaLightbulb } from 'react-icons/fa';

const SearchBar = ({ onLocationSelect, onCurrentLocation, locationLoading, locationError }) => {
    const [searchValue, setSearchValue] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const autocompleteRef = useRef(null);

    const onPlaceChanged = () => {
        const place = autocompleteRef.current.getPlace();
        if (place.geometry) {
            const lat = place.geometry.location.lat();
            const lng = place.geometry.location.lng();
            onLocationSelect(lat, lng);
            setSearchValue(place.formatted_address || place.name);
            setIsSearching(false);
        }
    };

    const handleCurrentLocation = () => {
        onCurrentLocation();
    };

    const handleSearchInputChange = (e) => {
        setSearchValue(e.target.value);
        setIsSearching(e.target.value.length > 0);
    };

    const clearSearch = () => {
        setSearchValue('');
        setIsSearching(false);
    };

    return (
        <div className="search-bar-container">
            <div className="search-bar">
                <div className="search-input-wrapper">
                    <div className="search-icon"><FaSearch /></div>
                    <div>
                    <Autocomplete
                        onLoad={(autocomplete) => (autocompleteRef.current = autocomplete)}
                        onPlaceChanged={onPlaceChanged}
                        options={{
                            types: ['geocode', 'establishment'],
                            componentRestrictions: { country: 'in' }, // Restrict to India
                        }}
                    >
                        <input
                            type="text"
                            placeholder="Enter area, city or landmark..."
                            value={searchValue}
                            onChange={handleSearchInputChange}
                            className="search-input"
                        />
                    </Autocomplete>
                    
                    {searchValue && (
                        <button onClick={clearSearch} className="clear-search-btn">
                            ✕
                        </button>
                    )}
                    </div>
                </div>
                
                <button
                    onClick={handleCurrentLocation}
                    disabled={locationLoading}
                    className="current-location-btn"
                    title="Use my current location"
                >
                    {locationLoading ? (
                        <span className="loading-spinner"></span>
                    ) : (
                        <span><FaLocationArrow /></span>
                    )}
                    <span className="btn-text"></span>
                </button>
            </div>

            {locationError && (
                <div className="location-error">
                    <FaExclamationTriangle /> {locationError}. Please enable location access or search manually.
                </div>
            )}

            {isSearching && (
                <div className="search-suggestions">
                    <div className="suggestion-item">
                        <FaLightbulb /> Try searching for areas like "Koramangala", "Whitefield", or "Electronic City"
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchBar;