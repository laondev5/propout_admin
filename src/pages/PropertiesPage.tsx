import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Home, MapPin, Loader2, LayoutGrid, List, X, Upload, Video } from 'lucide-react';
import { propertyApi } from '../api/propertyApi';
import { useState, useRef } from 'react';

interface MediaFile {
  file: File;
  preview: string;
  type: 'image' | 'video';
}

const PropertiesPage = () => {
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<any>(null);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: properties, isLoading } = useQuery({ 
    queryKey: ['properties'], 
    queryFn: propertyApi.getProperties 
  });

  const createMutation = useMutation({
    mutationFn: propertyApi.createProperty,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData }) => propertyApi.updateProperty(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: propertyApi.deleteProperty,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProperty(null);
    setMediaFiles([]);
  };

  const openEditModal = (property: any) => {
    setEditingProperty(property);
    setIsModalOpen(true);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newMediaFiles: MediaFile[] = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      type: file.type.startsWith('video') ? 'video' : 'image'
    }));
    setMediaFiles(prev => [...prev, ...newMediaFiles]);
  };

  const removeMediaFile = (index: number) => {
    setMediaFiles(prev => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    // Remove the default file input data and add our managed files
    formData.delete('media');
    mediaFiles.forEach(({ file }) => {
      formData.append('media', file);
    });

    if (editingProperty) {
      updateMutation.mutate({ id: editingProperty._id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const formatPrice = (price: number) => {
    return price?.toLocaleString('en-US') || '0';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-emerald-100 text-emerald-700';
      case 'booked': return 'bg-amber-100 text-amber-700';
      case 'maintenance': return 'bg-rose-100 text-rose-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="animate-spin text-sky-500" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Properties</h1>
          <p className="text-slate-500">Manage your real estate listings</p>
        </div>
        <div className="flex items-center space-x-3">
          {/* View Toggle */}
          <div className="flex bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-md transition-colors ${viewMode === 'table' ? 'bg-white shadow-sm text-sky-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <List size={18} />
            </button>
            <button
              onClick={() => setViewMode('card')}
              className={`p-2 rounded-md transition-colors ${viewMode === 'card' ? 'bg-white shadow-sm text-sky-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <LayoutGrid size={18} />
            </button>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors shadow-lg shadow-sky-600/20"
          >
            <Plus size={20} />
            <span>Add Property</span>
          </button>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">
                {editingProperty ? 'Edit Property' : 'Add New Property'}
              </h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm font-medium text-slate-700">Property Title</label>
                <input 
                  name="title" 
                  required 
                  defaultValue={editingProperty?.title}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg mt-1 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all" 
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-slate-700">Address</label>
                <input 
                  name="address" 
                  required 
                  defaultValue={editingProperty?.address}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg mt-1 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all" 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Price Per Night (₦)</label>
                <input 
                  name="pricePerNight" 
                  type="number" 
                  required 
                  defaultValue={editingProperty?.pricePerNight}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg mt-1 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all" 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Max Guests</label>
                <input 
                  name="maxGuests" 
                  type="number" 
                  defaultValue={editingProperty?.maxGuests || 1}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg mt-1 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all" 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Status</label>
                <select 
                  name="status" 
                  defaultValue={editingProperty?.status || 'available'}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg mt-1 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
                >
                  <option value="available">Available</option>
                  <option value="booked">Booked</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Amenities</label>
                <input 
                  name="amenities" 
                  placeholder="WiFi, Pool, Parking"
                  defaultValue={editingProperty?.amenities?.join(', ')}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg mt-1 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all" 
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-slate-700">Description</label>
                <textarea 
                  name="description" 
                  rows={3} 
                  required 
                  defaultValue={editingProperty?.description}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg mt-1 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all" 
                />
              </div>

              {/* Media Upload Section */}
              <div className="col-span-2">
                <label className="text-sm font-medium text-slate-700 mb-2 block">Media (Images & Videos)</label>
                
                {/* Existing Media (for editing) */}
                {editingProperty?.media?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-slate-500 mb-2">Current Media</p>
                    <div className="flex flex-wrap gap-2">
                      {editingProperty.media.map((item: any, index: number) => (
                        <div key={index} className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-200">
                          {item.resourceType === 'video' ? (
                            <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                              <Video size={24} className="text-slate-400" />
                            </div>
                          ) : (
                            <img src={item.url} alt="" className="w-full h-full object-cover" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upload Area */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center cursor-pointer hover:border-sky-400 hover:bg-sky-50/50 transition-all"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    name="media"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <Upload size={32} className="mx-auto text-slate-400 mb-2" />
                  <p className="text-sm text-slate-600 font-medium">Click to upload images or videos</p>
                  <p className="text-xs text-slate-400 mt-1">PNG, JPG, MP4, MOV up to 50MB</p>
                </div>

                {/* Preview Grid */}
                {mediaFiles.length > 0 && (
                  <div className="mt-4 grid grid-cols-4 gap-3">
                    {mediaFiles.map((media, index) => (
                      <div key={index} className="relative group">
                        <div className="w-full aspect-square rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                          {media.type === 'video' ? (
                            <div className="w-full h-full flex flex-col items-center justify-center">
                              <Video size={24} className="text-slate-400" />
                              <span className="text-[10px] text-slate-400 mt-1 truncate max-w-full px-1">{media.file.name}</span>
                            </div>
                          ) : (
                            <img src={media.preview} alt="" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeMediaFile(index)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="col-span-2 flex space-x-3 mt-6">
                <button 
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="flex-1 px-4 py-2.5 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors disabled:opacity-50 font-medium"
                >
                  {createMutation.isPending || updateMutation.isPending ? 'Saving...' : editingProperty ? 'Update Property' : 'Save Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Property</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Address</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Price/Night</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Guests</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {properties?.data?.map((property: any) => (
                <tr key={property._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                        {property.media?.[0]?.url ? (
                          <img src={property.media[0].url} alt={property.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <Home size={20} />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 truncate max-w-[200px]">{property.title}</p>
                        <p className="text-xs text-slate-500">{property.amenities?.slice(0, 2).join(', ')}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center text-sm text-slate-600">
                      <MapPin size={14} className="mr-1 text-slate-400" />
                      <span className="truncate max-w-[150px]">{property.address}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center text-sm font-semibold text-slate-900">
                      <span className="text-sky-600 mr-0.5 font-sans">₦</span>
                      <span>{formatPrice(property.pricePerNight)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">{property.maxGuests}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(property.status)}`}>
                      {property.status || 'available'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => openEditModal(property)}
                        className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => deleteMutation.mutate(property._id)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!properties?.data || properties.data.length === 0) && (
            <div className="py-20 text-center text-slate-400 italic">
              No properties found
            </div>
          )}
        </div>
      )}

      {/* Card View */}
      {viewMode === 'card' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {properties?.data?.map((property: any) => (
            <div key={property._id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
              <div className="relative h-48 bg-slate-200">
                {property.media?.[0]?.url ? (
                  <img src={property.media[0].url} alt={property.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <Home size={32} />
                  </div>
                )}
                {/* Status Badge */}
                <div className="absolute top-4 left-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(property.status)}`}>
                    {property.status || 'available'}
                  </span>
                </div>
                <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => openEditModal(property)}
                    className="p-2 bg-white/90 backdrop-blur-sm rounded-lg text-slate-700 hover:bg-white transition-colors shadow-lg"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => deleteMutation.mutate(property._id)}
                    className="p-2 bg-white/90 backdrop-blur-sm rounded-lg text-rose-600 hover:bg-white transition-colors shadow-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              <div className="p-5">
                <h3 className="font-bold text-slate-900 truncate">{property.title}</h3>
                <div className="flex items-center text-slate-500 text-sm mt-1">
                  <MapPin size={14} className="mr-1" />
                  <span className="truncate">{property.address}</span>
                </div>
                
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center text-sky-600 font-bold">
                    <span className="mr-0.5 font-sans">₦</span>
                    <span>{formatPrice(property.pricePerNight)}</span>
                    <span className="text-xs text-slate-400 font-normal ml-1">/ night</span>
                  </div>
                  <div className="flex space-x-4 text-xs text-slate-500">
                    <span>{property.maxGuests} Guests</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PropertiesPage;
