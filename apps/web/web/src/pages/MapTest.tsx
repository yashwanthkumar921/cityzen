import React from 'react';

const MapTest: React.FC = () => {
  console.log('MapTest component is rendering!');
  
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Map Test Page</h1>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-lg text-gray-700">
            This is a test page to verify routing is working.
          </p>
          <p className="text-gray-600 mt-4">
            If you can see this, the routing is working correctly.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MapTest;
