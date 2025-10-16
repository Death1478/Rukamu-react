import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import UploadForm from './components/UploadForm';
import ManageContent from './components/ManageContent';
import CategoriesTags from './components/CategoriesTags';
import Analytics from './components/Analytics';
import { sidebarItems } from './data/sidebarItems';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const getCurrentTabLabel = () => {
    const currentTab = sidebarItems.find(item => item.id === activeTab);
    return currentTab ? currentTab.label : 'Dashboard';
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col">
        <Header label={getCurrentTabLabel()} />
        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'upload' && <UploadForm />}
          {activeTab === 'manage' && <ManageContent />}
          {activeTab === 'categories' && <CategoriesTags />}
          {activeTab === 'analytics' && <Analytics />}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
