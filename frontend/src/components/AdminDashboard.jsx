// src/components/AdminDashboard.jsx — Facilities & Ops Management Dashboard
import React, { useState, useEffect } from 'react';
import { 
  getAllTickets, 
  getTicketStats, 
  updateTicketStatus, 
  assignTicket, 
  getStaffMembers 
} from '../services/api';
import { 
  LayoutDashboard, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  RefreshCw, 
  Search, 
  Filter, 
  UserCheck, 
  MapPin, 
  ShieldAlert,
  BarChart3,
  CheckCircle,
  ExternalLink
} from 'lucide-react';

export default function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [notification, setNotification] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [ticketsRes, statsRes, staffRes] = await Promise.all([
        getAllTickets(),
        getTicketStats().catch(() => ({ data: null })),
        getStaffMembers().catch(() => ({ data: [] })),
      ]);

      setTickets(ticketsRes.data || []);
      if (statsRes.data) setStats(statsRes.data);
      if (staffRes.data) setStaffList(staffRes.data);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (ticketId, newStatus) => {
    setUpdatingId(ticketId);
    try {
      await updateTicketStatus(ticketId, newStatus);
      setNotification(`Ticket #${ticketId.slice(-6)} marked as ${newStatus.replace('_', ' ')}`);
      setTimeout(() => setNotification(''), 3000);
      await loadData();
    } catch (err) {
      alert(`Status update failed: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAssignChange = async (ticketId, staffId) => {
    if (!staffId) return;
    setUpdatingId(ticketId);
    try {
      await assignTicket(ticketId, staffId);
      setNotification(`Ticket #${ticketId.slice(-6)} assigned successfully`);
      setTimeout(() => setNotification(''), 3000);
      await loadData();
    } catch (err) {
      alert(`Assignment failed: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredTickets = tickets.filter((t) => {
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
    const matchesSearch = 
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.location.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Page Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-100 text-purple-700">
              <LayoutDashboard className="w-5 h-5" />
            </span>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Facilities Operations Console</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">Real-time status tracking, issue assignment, and campus resolution metrics</p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-purple-600' : ''}`} />
          <span>Refresh Live Data</span>
        </button>
      </div>

      {notification && (
        <div className="p-3 bg-purple-50 border border-purple-200 text-purple-800 text-xs font-semibold rounded-xl flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-purple-600" />
          <span>{notification}</span>
        </div>
      )}

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Issues</span>
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><BarChart3 className="w-4 h-4" /></span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{stats?.total ?? tickets.length}</div>
          <p className="text-[11px] text-slate-400 mt-1">All campus reports logged</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Awaiting Action</span>
            <span className="p-2 bg-amber-50 text-amber-600 rounded-xl"><AlertTriangle className="w-4 h-4" /></span>
          </div>
          <div className="text-3xl font-extrabold text-amber-600">
            {stats?.open ?? tickets.filter(t => t.status === 'open').length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Open tickets pending staff</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-blue-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">In Progress</span>
            <span className="p-2 bg-blue-50 text-blue-600 rounded-xl"><Clock className="w-4 h-4" /></span>
          </div>
          <div className="text-3xl font-extrabold text-blue-600">
            {stats?.inProgress ?? tickets.filter(t => t.status === 'in_progress').length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Under active maintenance</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Resolved</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><CheckCircle2 className="w-4 h-4" /></span>
          </div>
          <div className="text-3xl font-extrabold text-emerald-600">
            {stats?.resolved ?? tickets.filter(t => t.status === 'resolved').length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Successfully fixed</p>
        </div>

      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Status Filter */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          {[
            { id: 'all', label: 'All' },
            { id: 'open', label: 'Open' },
            { id: 'in_progress', label: 'In Progress' },
            { id: 'resolved', label: 'Resolved' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === tab.id
                  ? 'bg-purple-600 text-white shadow-xs'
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
              placeholder="Search issues..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
            />
          </div>
        </div>

      </div>

      {/* Master Operations Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <th className="py-3 px-4">Issue / Summary</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status & Quick Action</th>
                <th className="py-3 px-4">Assign Staff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTickets.map((ticket) => (
                <tr key={ticket._id} className="hover:bg-slate-50/60 transition-colors">
                  
                  {/* Title & Description */}
                  <td className="py-3.5 px-4 max-w-xs">
                    <div className="font-bold text-slate-900 text-sm">{ticket.title}</div>
                    <p className="text-slate-500 line-clamp-1 text-[11px] mt-0.5">{ticket.description}</p>
                    <span className="text-[10px] text-slate-400 font-mono">ID: #{ticket._id.slice(-6)}</span>
                  </td>

                  {/* Category */}
                  <td className="py-3.5 px-4 capitalize font-semibold text-slate-700">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
                      {ticket.category}
                    </span>
                  </td>

                  {/* Location */}
                  <td className="py-3.5 px-4 text-slate-600">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{ticket.location}</span>
                    </div>
                  </td>

                  {/* Priority */}
                  <td className="py-3.5 px-4">
                    {ticket.priority === 'urgent' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-100 text-rose-700">Urgent</span>
                    )}
                    {ticket.priority === 'high' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-700">High</span>
                    )}
                    {ticket.priority === 'medium' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-700">Medium</span>
                    )}
                    {ticket.priority === 'low' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-600">Low</span>
                    )}
                  </td>

                  {/* Status Dropdown */}
                  <td className="py-3.5 px-4">
                    <select
                      value={ticket.status}
                      disabled={updatingId === ticket._id}
                      onChange={(e) => handleStatusChange(ticket._id, e.target.value)}
                      className={`text-xs font-bold rounded-lg px-2.5 py-1 border transition-colors cursor-pointer ${
                        ticket.status === 'open'
                          ? 'bg-amber-50 text-amber-800 border-amber-300'
                          : ticket.status === 'in_progress'
                          ? 'bg-blue-50 text-blue-800 border-blue-300'
                          : ticket.status === 'resolved'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-slate-100 text-slate-700 border-slate-300'
                      }`}
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>

                  {/* Assign to Staff */}
                  <td className="py-3.5 px-4">
                    <select
                      value={ticket.assignedTo || ''}
                      disabled={updatingId === ticket._id}
                      onChange={(e) => handleAssignChange(ticket._id, e.target.value)}
                      className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 focus:bg-white"
                    >
                      <option value="">Unassigned</option>
                      {staffList.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name} ({s.role})
                        </option>
                      ))}
                    </select>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTickets.length === 0 && (
          <div className="py-12 text-center text-slate-400 text-xs">
            No matching campus tickets found.
          </div>
        )}
      </div>

    </div>
  );
}
