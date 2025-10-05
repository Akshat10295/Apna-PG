import { useState } from 'react';

export const useGeolocation = () => {
    const [location, setLocation] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const getCurrentLocation = () => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by this browser.');
            return;
        }

        setLoading(true);
        setError(null);

        // More accurate geolocation options
        const options = {
            enableHighAccuracy: true,      // Use GPS if available
            timeout: 15000,                // Wait up to 15 seconds
            maximumAge: 300000            // Cache for 5 minutes only
        };

        navigator.geolocation.getCurrentPosition(
            (position) => {
                console.log('Location accuracy:', position.coords.accuracy + ' meters');
                setLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    accuracy: position.coords.accuracy
                });
                setLoading(false);
            },
            (error) => {
                let errorMessage = 'Unable to get your location. ';
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage += 'Please enable location access.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage += 'Location information unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMessage += 'Location request timed out.';
                        break;
                    default:
                        errorMessage += 'Unknown error occurred.';
                }
                setError(errorMessage);
                setLoading(false);
            },
            options
        );
    };

    return {
        location,
        error,
        loading,
        getCurrentLocation,
    };
};

