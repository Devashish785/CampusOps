// src/components/PublicIssueFeed.jsx — Campus-Wide Facility Board
import React, { useState, useEffect } from 'react';
import { getAllTickets } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  RefreshCw, 
  Search, 
  Filter,
  PlusCircle,
  AlertTriangle,
  Flame,
  CheckCircle
} from 'lucide-react';

export default function PublicIssueFeed({ onReportClick, onOpenAuth }) {
  const { isAuthenticated } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const loadTickets = async () => {
    setLoading(true);
    try {
      const res = await getAllTickets();
      setTickets(res.data || []);
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const filtered = tickets.filter((t) => {
    const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesSearch = 
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.location.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'open':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            Open
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <RefreshCw className="w-3 h-3 text-blue-600 animate-spin" />
            In Progress
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Resolved
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            Closed
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Hero Header */}
      <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-8 sm:p-10 shadow-xl overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-indigo-500/20 to-transparent pointer-events-none" />
        
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold mb-4">
            <Building2 className="w-3.5 h-3.5" />
            <span>Campus Facilities Live Tracking</span>
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
            Campus Issue & Facility Transparency Board
          </h1>
          
          <p className="text-slate-300 text-sm leading-relaxed mb-6">
            Real-time public transparency for all reported classroom, hostel, lab, and sanitation facility maintenance across the campus.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                if (isAuthenticated) {
                  onReportClick();
                } else {
                  onOpenAuth();
                }
              }}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 transform active:scale-98"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report New Campus Issue</span>
            </button>

            <button
              onClick={loadTickets}
              disabled={loading}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white border border-white/10 rounded-xl text-xs font-semibold backdrop-blur-xs transition-colors flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Board</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Pill Counters */}
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-black text-white">{tickets.length}</div>
            <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Total Reports</div>
          </div>
          <div>
            <div className="text-2xl font-black text-amber-400">
              {tickets.filter(t => t.status === 'open').length}
            </div>
            <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Open Now</div>
          </div>
          <div>
            <div className="text-2xl font-black text-blue-400">
              {tickets.filter(t => t.status === 'in_progress').length}
            </div>
            <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Being Fixed</div>
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-400">
              {tickets.filter(t => t.status === 'resolved').length}
            </div>
            <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Fixed & Done</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          {[
            { id: 'all', label: 'All Status' },
            { id: 'open', label: 'Open' },
            { id: 'in_progress', label: 'In Progress' },
            { id: 'resolved', label: 'Resolved' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Category & Search */}
        <div className="flex items-center gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden text-slate-700"
          >
            <option value="all">All Categories</option>
            <option value="classroom">Classroom</option>
            <option value="hostel">Hostel</option>
            <option value="laboratory">Laboratory</option>
            <option value="electrical">Electrical</option>
            <option value="plumbing">Plumbing</option>
            <option value="sanitation">Sanitation</option>
            <option value="library">Library</option>
            <option value="cafeteria">Cafeteria</option>
            <option value="sports">Sports</option>
            <option value="other">Other</option>
          </select>

          <div className="relative w-48 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search campus issues..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
        </div>

      </div>

      {/* Grid of Issue Cards */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block w-8 h-8 border-3 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin mb-2" />
          <p className="text-xs font-semibold text-slate-500">Connecting to Ticket Service on Port 5002...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ticket) => (
            <div
              key={ticket._id}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {ticket.category}
                  </span>
                  <div>{getStatusBadge(ticket.status)}</div>
                </div>

                <h3 className="text-sm font-bold text-slate-900 mb-1.5 line-clamp-1">{ticket.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-3 mb-4">{ticket.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1 text-[11px] font-medium text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate max-w-[150px]">{ticket.location}</span>
                </div>

                <div className="text-[10px] text-slate-400">
                  {new Date(ticket.createdAt).toLocaleDateString()}
                </div>
              </div>

            </div>
          ))}

          {filtered.length === 0 && (
            <div className="col-span-full py-16 text-center bg-white rounded-2xl border border-slate-200/80 text-slate-400 text-xs">
              No campus issues matching the filters.
            </div>
          )}
        </div>
      )}

    </div>
  );
}
