import { useQuery, useMutation } from '@tanstack/react-query';
import { Shield, Plus, Edit2, Loader2, Key } from 'lucide-react';
import { roleApi } from '../api/roleApi';
import { authApi } from '../api/authApi';
import React, { useState } from 'react';

const RolesPage = () => {

  const { data: roles, isLoading } = useQuery({ 
    queryKey: ['roles'], 
    queryFn: roleApi.getRoles 
  });

  const [isSubAdminModalOpen, setIsSubAdminModalOpen] = useState(false);
  const [subAdminData, setSubAdminData] = useState({ name: '', email: '', password: '', role: 'sub_admin' });

  const createSubAdminMutation = useMutation({
    mutationFn: authApi.createSubAdmin,
    onSuccess: () => {
      setIsSubAdminModalOpen(false);
      setSubAdminData({ name: '', email: '', password: '', role: 'sub_admin' });
      alert('Sub-admin created successfully!');
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to create sub-admin');
    }
  });

  const handleCreateSubAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    createSubAdminMutation.mutate(subAdminData);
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Roles & Permissions</h1>
          <p className="text-slate-500">Manage user groups and access levels</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={() => setIsSubAdminModalOpen(true)}
            className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus size={20} />
            <span>Create Sub-Admin</span>
          </button>
          <button className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors shadow-lg shadow-sky-600/20">
            <Plus size={20} />
            <span>New Role</span>
          </button>
        </div>
      </div>

      {isSubAdminModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Create Sub-Admin</h2>
            <form onSubmit={handleCreateSubAdmin} className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                required
                value={subAdminData.name}
                onChange={e => setSubAdminData({...subAdminData, name: e.target.value})}
              />
              <input
                type="email"
                placeholder="Email Address"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                required
                value={subAdminData.email}
                onChange={e => setSubAdminData({...subAdminData, email: e.target.value})}
              />
              <input
                type="password"
                placeholder="Password"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                required
                value={subAdminData.password}
                onChange={e => setSubAdminData({...subAdminData, password: e.target.value})}
              />
              <select
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                value={subAdminData.role}
                onChange={e => setSubAdminData({...subAdminData, role: e.target.value})}
              >
                {roles?.data?.map((role: any) => (
                  <option key={role._id} value={role.name}>{role.name}</option>
                ))}
              </select>
              <div className="flex space-x-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setIsSubAdminModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={createSubAdminMutation.isPending}
                  className="flex-1 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors disabled:opacity-50"
                >
                  {createSubAdminMutation.isPending ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles?.data?.map((role: any) => (
          <div key={role._id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-sky-50 text-sky-600 rounded-lg">
                <Shield size={24} />
              </div>
              <button className="text-slate-400 hover:text-slate-600 transition-colors">
                <Edit2 size={18} />
              </button>
            </div>
            
            <h3 className="text-lg font-bold text-slate-900 uppercase tracking-wide">{role.name}</h3>
            
            <div className="mt-4 flex-1">
              <p className="text-xs font-bold text-slate-400 uppercase mb-2 tracking-widest">Permissions</p>
              <div className="flex flex-wrap gap-2">
                {role.permissions?.map((permission: string, idx: number) => (
                  <span key={idx} className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-medium rounded-md border border-slate-200">
                    {permission.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-slate-100 flex items-center text-xs text-slate-500">
              <Key size={14} className="mr-1" />
              <span>Full Access Level: {role.permissions?.length > 5 ? 'High' : 'Limited'}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RolesPage;
