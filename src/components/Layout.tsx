import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, LogOut } from 'lucide-react';
import { useAuth } from './AuthProvider';

export default function Layout() {
  const location = useLocation();
  const { logout } = useAuth();

  const getHeaderTitle = () => {
    if (location.pathname === '/') return 'Dashboard Overview';
    if (location.pathname.startsWith('/add')) return 'Add Worksheet';
    if (location.pathname.startsWith('/edit')) return 'Edit Worksheet';
    if (location.pathname.startsWith('/view')) return 'Worksheet Details';
    return 'Worksheet Form';
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-indigo-700 text-white flex flex-col shadow-lg">
        <div className="p-6">
          <h1 className="text-xl font-bold tracking-wider">คลังแบบฝึกทักษะการใช้สายตา</h1>
          <p className="text-indigo-200 text-sm mt-1">Visual Perception System</p>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          <Link
            to="/"
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 transform hover:translate-x-1 cursor-pointer shadow-sm ${
              location.pathname === '/' ? 'bg-indigo-800 text-white font-bold border-l-4 border-white' : 'text-indigo-100 hover:bg-indigo-600 border-l-4 border-transparent'
            }`}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </Link>
          <Link
            to="/add"
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 transform hover:translate-x-1 cursor-pointer shadow-sm ${
              location.pathname === '/add' ? 'bg-indigo-800 text-white font-bold border-l-4 border-white' : 'text-indigo-100 hover:bg-indigo-600 border-l-4 border-transparent'
            }`}
          >
            <PlusCircle size={20} />
            <span>Add Worksheet</span>
          </Link>
        </nav>

        {/* Logout Button */}
        <div className="px-4 pb-6">
          <button
            onClick={logout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-indigo-200 hover:bg-red-600/80 hover:text-white transition-all duration-200 cursor-pointer border border-transparent hover:border-red-400/30"
          >
            <LogOut size={20} />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-gray-50 flex flex-col">
        <header className="bg-white shadow-sm px-8 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">
            {getHeaderTitle()}
          </h2>
        </header>
        <main className="flex-1 p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
