import React, { useState, useEffect } from 'react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchIssues } from '../store/slices/issuesSlice';
import { MapPin, Filter, Eye, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import InteractiveMap from '../components/InteractiveMap';

const MapSimple: React.FC = () => {
  const dispatch = useAppDispatch();
  const { issues, isLoading } = useAppSelector((state) => state.issues);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedIssue, setSelectedIssue] = useState<any>(null);
  
  console.log('MapSimple component is rendering!');

  // Mock issues data for map display
  const mockMapIssues = [
    {
      id: 1,
      title: "Pothole on MG Road",
      description: "Large pothole causing traffic issues near Cubbon Park metro station",
      category: "roads",
      status: "open",
      latitude: 12.9716,
      longitude: 77.5946,
      location: "MG Road, Bengaluru",
      votes: 15,
      createdAt: "2024-01-15T10:30:00Z"
    },
    {
      id: 2,
      title: "Broken Street Light",
      description: "Street light not working on Brigade Road, creating safety concerns",
      category: "lighting",
      status: "in_progress",
      latitude: 12.9698,
      longitude: 77.6205,
      location: "Brigade Road, Bengaluru",
      votes: 8,
      createdAt: "2024-01-14T15:45:00Z"
    },
    {
      id: 3,
      title: "Garbage Overflow",
      description: "Garbage bins overflowing near Koramangala 5th Block",
      category: "waste",
      status: "resolved",
      latitude: 12.9352,
      longitude: 77.6245,
      location: "Koramangala 5th Block, Bengaluru",
      votes: 22,
      createdAt: "2024-01-13T09:15:00Z"
    },
    {
      id: 4,
      title: "Water Leakage",
      description: "Major water pipe leak causing road flooding in Indiranagar",
      category: "water",
      status: "open",
      latitude: 12.9719,
      longitude: 77.6412,
      location: "Indiranagar, Bengaluru",
      votes: 31,
      createdAt: "2024-01-12T14:20:00Z"
    }
  ];

  useEffect(() => {
    console.log('MapSimple: Fetching issues...');
    dispatch(fetchIssues());
  }, [dispatch]);

  const displayIssues = issues.length > 0 ? issues : mockMapIssues;
  
  console.log('MapSimple: Display issues:', displayIssues);
  console.log('MapSimple: Is loading:', isLoading);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-red-500';
      case 'in_progress':
        return 'bg-yellow-500';
      case 'resolved':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open':
        return <AlertTriangle className="w-4 h-4" />;
      case 'in_progress':
        return <Clock className="w-4 h-4" />;
      case 'resolved':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Eye className="w-4 h-4" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'roads':
        return '🛣️';
      case 'lighting':
        return '💡';
      case 'waste':
        return '🗑️';
      case 'water':
        return '💧';
      case 'vandalism':
        return '🚫';
      default:
        return '📍';
    }
  };

  const filteredIssues = displayIssues.filter(issue => {
    const statusMatch = selectedStatus === 'all' || issue.status === selectedStatus;
    const categoryMatch = selectedCategory === 'all' || issue.category === selectedCategory;
    return statusMatch && categoryMatch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <MapPin className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold mb-4">Interactive Map</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Explore all reported civic issues across Bengaluru with our interactive map
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Interactive Map */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Interactive Map</h3>
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-blue-800 text-sm">
              <strong>Map Status:</strong> Showing {displayIssues.length} civic issues on interactive map
            </p>
            {isLoading && <p className="text-blue-600 text-sm">Fetching latest issues from database...</p>}
          </div>
          <div className="h-96 rounded-lg overflow-hidden">
            <InteractiveMap 
              issues={displayIssues as any} 
              onIssueSelect={setSelectedIssue}
            />
          </div>
        </div>

        {/* Issues List */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Issues ({displayIssues.length})
          </h3>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Loading issues...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayIssues.map((issue) => (
                <div key={issue.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-gray-900 text-sm">{issue.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs text-white ${getStatusColor(issue.status)}`}>
                      {issue.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{issue.description}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span>{issue.location}</span>
                    </span>
                    <span>{issue.votes} votes</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapSimple;
