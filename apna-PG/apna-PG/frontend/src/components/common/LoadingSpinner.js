import React from 'react';

const LoadingSpinner = ({ size = 'medium', message = 'Loading...' }) => {
    return (
        <div id="d"><div class="loader"></div></div>
    );
};

export default LoadingSpinner;