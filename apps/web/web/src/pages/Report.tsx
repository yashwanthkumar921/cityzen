import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { Link } from 'react-router-dom';
import * as Yup from 'yup';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { createIssue } from '../store/slices/issuesSlice';
import { addNotification } from '../store/slices/uiSlice';

const Report: React.FC = () => {
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationError, setLocationError] = useState<string>('');

  useEffect(() => {
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          setLocationError('Unable to get your location. Please enter manually.');
        }
      );
    }
  }, []);

  const validationSchema = Yup.object({
    title: Yup.string().required('Title is required'),
    description: Yup.string().required('Description is required'),
    category: Yup.string().required('Category is required'),
    location: Yup.string().required('Location is required'),
  });

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    maxFiles: 5,
    maxSize: 10485760, // 10MB
    onDrop: (acceptedFiles) => {
      setUploadedFiles(prev => [...prev, ...acceptedFiles]);
    }
  });

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (values: any) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      Object.keys(values).forEach(key => {
        formData.append(key, values[key]);
      });
      
      if (currentLocation) {
        formData.append('latitude', currentLocation.lat.toString());
        formData.append('longitude', currentLocation.lng.toString());
      }
      
      uploadedFiles.forEach(file => {
        formData.append('images', file);
      });

      const issueData = {
        category: values.category,
        description: values.description,
        latitude: currentLocation?.lat,
        longitude: currentLocation?.lng,
        location: values.location,
      };

      const result = await dispatch(createIssue(issueData));
      
      if (createIssue.fulfilled.match(result)) {
        dispatch(addNotification({
          type: 'success',
          title: 'Issue Reported!',
          message: 'Your civic issue has been submitted successfully.',
          points: 10
        }));
        // Reset form
        setUploadedFiles([]);
      } else {
        dispatch(addNotification({
          type: 'error',
          title: 'Report Failed',
          message: 'Failed to submit your issue. Please try again.',
        }));
      }
    } catch (error) {
      console.error('Failed to report issue:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                Cityzen
              </span>
            </Link>
            <div className="flex items-center space-x-4">
              <Link to="/map" className="text-gray-600 hover:text-green-600 font-medium transition-colors">
                View Map
              </Link>
              <Link to="/login" className="text-gray-600 hover:text-green-600 font-medium transition-colors">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8 animate-fade-in">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Report an Issue</h1>
            <p className="text-xl text-gray-600">Help make your community better by reporting problems</p>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fade-in">
            <Formik
              initialValues={{
                title: '',
                description: '',
                category: '',
                location: '',
              }}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
            >
              {({ isSubmitting }) => (
                <Form className="space-y-6">
                  <div>
                    <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
                      Issue Title *
                    </label>
                    <Field
                      name="title"
                      type="text"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                      placeholder="Brief, descriptive title (e.g., 'Large pothole on Main Street')"
                    />
                    <ErrorMessage name="title" component="div" className="text-red-500 text-sm mt-1" />
                  </div>

                  <div>
                    <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
                      Category *
                    </label>
                    <Field
                      as="select"
                      name="category"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    >
                      <option value="">Select a category</option>
                      <option value="roads">🛣️ Roads & Infrastructure</option>
                      <option value="lighting">💡 Street Lighting</option>
                      <option value="waste">🗑️ Waste Management</option>
                      <option value="vandalism">🎨 Vandalism & Graffiti</option>
                      <option value="parks">🌳 Parks & Recreation</option>
                      <option value="safety">⚠️ Safety Concerns</option>
                      <option value="other">📝 Other</option>
                    </Field>
                    <ErrorMessage name="category" component="div" className="text-red-500 text-sm mt-1" />
                  </div>

                  <div>
                    <label htmlFor="location" className="block text-sm font-semibold text-gray-700 mb-2">
                      Location *
                    </label>
                    <Field
                      name="location"
                      type="text"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                      placeholder="Street address, intersection, or landmark"
                    />
                    <ErrorMessage name="location" component="div" className="text-red-500 text-sm mt-1" />
                    {locationError && (
                      <p className="text-amber-600 text-sm mt-1">{locationError}</p>
                    )}
                    {currentLocation && (
                      <p className="text-green-600 text-sm mt-1">📍 Using your current location</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                      Description *
                    </label>
                    <Field
                      as="textarea"
                      name="description"
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white resize-none"
                      placeholder="Provide detailed information about the issue, including when you noticed it and how it affects the community..."
                    />
                    <ErrorMessage name="description" component="div" className="text-red-500 text-sm mt-1" />
                  </div>

                  {/* File Upload */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Upload Photos (Optional)
                    </label>
                    <div
                      {...getRootProps()}
                      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
                        isDragActive 
                          ? 'border-green-500 bg-green-50 scale-105' 
                          : 'border-gray-300 hover:border-green-400 hover:bg-gray-50'
                      }`}
                    >
                      <input {...getInputProps()} />
                      <div className="space-y-2">
                        <svg className="w-12 h-12 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        {isDragActive ? (
                          <p className="text-green-600 font-medium">Drop the photos here!</p>
                        ) : (
                          <div>
                            <p className="text-gray-600 font-medium">Drag & drop photos here, or click to select</p>
                            <p className="text-sm text-gray-500">PNG, JPG, GIF up to 10MB each (max 5 files)</p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Uploaded Files Preview */}
                    {uploadedFiles.length > 0 && (
                      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {uploadedFiles.map((file, index) => (
                          <div key={index} className="relative group">
                            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                              <img
                                src={URL.createObjectURL(file)}
                                alt={`Upload ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFile(index)}
                              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              ×
                            </button>
                            <p className="text-xs text-gray-500 mt-1 truncate">{file.name}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Priority Level */}
                  <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-4">
                    <h4 className="font-semibold text-gray-900 mb-2">📋 Reporting Tips</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Be specific and descriptive in your title and description</li>
                      <li>• Include photos if possible - they help city officials understand the issue</li>
                      <li>• Provide exact location details for faster response</li>
                      <li>• Check if the issue has already been reported to avoid duplicates</li>
                    </ul>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || isLoading}
                    className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Submitting Report...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                        Submit Report
                      </div>
                    )}
                  </button>
                </Form>
              )}
            </Formik>
          </div>

          {/* Back to Map */}
          <div className="text-center mt-8">
            <Link to="/map" className="text-gray-600 hover:text-green-600 font-medium transition-colors">
              ← Back to Map
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Report;
