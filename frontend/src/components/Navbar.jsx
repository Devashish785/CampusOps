// src/components/Navbar.jsx — CampusOps Header & Navigation
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  PlusCircle, 
  ListChecks, 
  LayoutDashboard, 
  Globe, 
  LogOut, 
  User as UserIcon,
  Shield,
  Briefcase,
  GraduationCap
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, onOpenAuth }) {
  const { user, isAuthenticated, logout, isAdmin, isStaff, isStudent } = useAuth();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700 border border-purple-200">
            <Shield className="w-3 h-3" /> Admin
          </span>
        );
      case 'staff':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-200">
            <Briefcase className="w-3 h-3" /> Staff
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
            <GraduationCap className="w-3 h-3" /> Student
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('feed')}>
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-slate-900">Campus<span className="text-indigo-600">Ops</span></span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">v1.0</span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">Campus Facilities & Issue Management</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('feed')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'feed'
                  ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Globe className="w-4 h-4" />
              Campus Board
            </button>

            {isAuthenticated && (
              <>
                <button
                  onClick={() => setActiveTab('report')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'report'
                      ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  Report Issue
                </button>

                <button
                  onClick={() => setActiveTab('my-tickets')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'my-tickets'
                      ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <ListChecks className="w-4 h-4" />
                  My Tickets
                </button>
              </>
            )}

            {isStaff && (
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'dashboard'
                    ? 'bg-purple-50 text-purple-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Staff / Admin Dashboard
              </button>
            )}
          </nav>

          {/* User Account / Sign In */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col items-end">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">{user?.name}</span>
                    {getRoleBadge(user?.role)}
                  </div>
                  <span className="text-xs text-slate-500">{user?.email}</span>
                </div>

                <button
                  onClick={logout}
                  title="Logout"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all transform active:scale-95"
              >
                <UserIcon className="w-4 h-4" />
                Sign In / Register
              </button>
            )}
          </div>

        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-100 text-xs">
          <button
            onClick={() => setActiveTab('feed')}
            className={`py-1 px-2 font-medium ${activeTab === 'feed' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}
          >
            Board
          </button>
          {isAuthenticated && (
            <>
              <button
                onClick={() => setActiveTab('report')}
                className={`py-1 px-2 font-medium ${activeTab === 'report' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}
              >
                + Report
              </button>
              <button
                onClick={() => setActiveTab('my-tickets')}
                className={`py-1 px-2 font-medium ${activeTab === 'my-tickets' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}
              >
                My Tickets
              </button>
            </>
          )}
          {isStaff && (
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-1 px-2 font-medium ${activeTab === 'dashboard' ? 'text-purple-600 font-bold' : 'text-slate-500'}`}
            >
              Admin
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
