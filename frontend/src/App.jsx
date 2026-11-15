// src/App.jsx — Main Application Shell
import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import PublicIssueFeed from './components/PublicIssueFeed';
import ReportIssueForm from './components/ReportIssueForm';
import MyTickets from './components/MyTickets';
import AdminDashboard from './components/AdminDashboard';
import { Server, Database, Cpu, ShieldCheck } from 'lucide-react';

function MainApp() {
  const { isAuthenticated, isStaff } = useAuth();
  const [activeTab, setActiveTab] = useState('feed');
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {activeTab === 'feed' && (
          <PublicIssueFeed
            onReportClick={() => setActiveTab('report')}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}

        {activeTab === 'report' && (
          isAuthenticated ? (
            <ReportIssueForm
              onTicketCreated={() => setActiveTab('my-tickets')}
            />
          ) : (
            <div className="py-20 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs max-w-md mx-auto p-8">
              <ShieldCheck className="w-12 h-12 text-indigo-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-800">Sign In Required</h3>
              <p className="text-xs text-slate-500 mt-1 mb-6">
                You must be logged in as a student or faculty to submit an official facility issue report.
              </p>
              <button
                onClick={() => setIsAuthOpen(true)}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-200 transition-all"
              >
                Sign In / Register
              </button>
            </div>
          )
        )}

        {activeTab === 'my-tickets' && (
          isAuthenticated ? (
            <MyTickets
              onNewReportClick={() => setActiveTab('report')}
            />
          ) : (
            <div className="py-20 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs max-w-md mx-auto p-8">
              <ShieldCheck className="w-12 h-12 text-indigo-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-800">Sign In Required</h3>
              <p className="text-xs text-slate-500 mt-1 mb-6">
                Log in to see tickets you have reported and check their resolution status.
              </p>
              <button
                onClick={() => setIsAuthOpen(true)}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-200 transition-all"
              >
                Sign In / Register
              </button>
            </div>
          )
        )}

        {activeTab === 'dashboard' && (
          isStaff ? (
            <AdminDashboard />
          ) : (
            <div className="py-20 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs max-w-md mx-auto p-8">
              <ShieldCheck className="w-12 h-12 text-purple-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-800">Staff & Admin Access Only</h3>
              <p className="text-xs text-slate-500 mt-1 mb-6">
                The Operations Console is restricted to campus facility staff and administrators.
              </p>
              <button
                onClick={() => setIsAuthOpen(true)}
                className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md shadow-purple-200 transition-all"
              >
                Switch to Admin Account
              </button>
            </div>
          )
        )}

      </main>

      {/* College Project Architecture Ribbon (Faculty Viva Ready) */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white py-4 px-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">CampusOps</span>
            <span className="text-slate-300">|</span>
            <span>B.Tech CSE Sem 5 Full-Stack Project</span>
          </div>

          {/* Microservices Live Indicators */}
          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <div className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <Server className="w-3.5 h-3.5 text-slate-400" />
              <span>User Service (:5001)</span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <Server className="w-3.5 h-3.5 text-slate-400" />
              <span>Ticket Service (:5002)</span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <Database className="w-3.5 h-3.5 text-slate-400" />
              <span>MongoDB Atlas Cloud</span>
            </div>
          </div>

        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
