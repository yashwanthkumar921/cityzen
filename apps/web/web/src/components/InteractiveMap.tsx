import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface Issue {
  id: number;
  title: string;
  description: string;
  category: string;
  status: string;
  latitude: number;
  longitude: number;
  location: string;
  votes: number;
}

interface InteractiveMapProps {
  issues: Issue[];
  onIssueSelect?: (issue: Issue) => void;
}

const InteractiveMap: React.FC<InteractiveMapProps> = ({ issues, onIssueSelect }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  
  console.log('InteractiveMap: Rendering with issues:', issues);

  const createCustomIcon = (status: string) => {
    const color = status === 'open' ? '#ef4444' : status === 'in_progress' ? '#f59e0b' : '#10b981';
    return L.divIcon({
      html: `<div style="background-color: ${color}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
      className: 'custom-div-icon',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'roads': return '🛣️';
      case 'lighting': return '💡';
      case 'waste': return '🗑️';
      case 'water': return '💧';
      case 'vandalism': return '🚫';
      default: return '📍';
    }
  };

  useEffect(() => {
    if (!mapRef.current) return;

    // Clear any existing map instance
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Initialize map with delay to ensure container is ready
    const timer = setTimeout(() => {
      if (!mapRef.current) return;

      try {
        console.log('Initializing map...');
        
        // Initialize map
        const map = L.map(mapRef.current, {
          center: [12.9716, 77.5946],
          zoom: 12,
          zoomControl: true,
          scrollWheelZoom: true,
          doubleClickZoom: true,
          boxZoom: true,
          keyboard: true,
          dragging: true,
          touchZoom: true
        });
        
        mapInstanceRef.current = map;

        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19
        }).addTo(map);

        // Force map to invalidate size after initialization
        setTimeout(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        }, 200);

        // Add markers for issues
        issues.forEach((issue) => {
          if (issue.latitude && issue.longitude) {
            const marker = L.marker([issue.latitude, issue.longitude], {
              icon: createCustomIcon(issue.status)
            }).addTo(map);

            const popupContent = `
              <div style="min-width: 200px;">
                <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">${getCategoryIcon(issue.category)} ${issue.title}</h3>
                <p style="margin: 0 0 8px 0; font-size: 12px; color: #666;">${issue.description}</p>
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #888;">
                  <span>📍 ${issue.location}</span>
                  <span>👍 ${issue.votes} votes</span>
                </div>
              </div>
            `;

            marker.bindPopup(popupContent);

            if (onIssueSelect) {
              marker.on('click', () => onIssueSelect(issue));
            }
          }
        });

        console.log('Map initialized successfully with', issues.length, 'markers');
      } catch (error) {
        console.error('Error initializing map:', error);
      }
    }, 100);

    // Cleanup function
    return () => {
      clearTimeout(timer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [issues, onIssueSelect]);

  return (
    <div className="w-full">
      <div 
        ref={mapRef} 
        className="w-full h-96 rounded-lg border border-gray-300 bg-gray-100"
        style={{ minHeight: '400px', height: '400px' }}
      />
      {issues.length === 0 && (
        <div className="text-center text-gray-500 mt-4">
          No issues to display on map
        </div>
      )}
    </div>
  );
};

export default InteractiveMap;
