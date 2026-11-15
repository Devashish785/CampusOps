// src/components/ReportIssueForm.jsx — Student Issue Reporting Form
import React, { useState } from 'react';
import { createTicket } from '../services/api';
import { 
  Send, 
  MapPin, 
  Tag, 
  AlertTriangle, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  Wrench,
  Sparkles
} from 'lucide-react';

const CATEGORIES = [
  { id: 'classroom', label: 'Classroom / AV', icon: '🏫' },
  { id: 'hostel', label: 'Hostel Rooms', icon: '🛏️' },
  { id: 'laboratory', label: 'Computer / Science Lab', icon: '💻' },
  { id: 'electrical', label: 'Electrical / Power', icon: '⚡' },
  { id: 'plumbing', label: 'Plumbing / Water', icon: '🚰' },
  { id: 'sanitation', label: 'Sanitation / Washrooms', icon: '🧹' },
  { id: 'library', label: 'Library Facilities', icon: '📚' },
  { id: 'cafeteria', label: 'Cafeteria / Food Court', icon: '🍽️' },
  { id: 'sports', label: 'Sports Complex / Ground', icon: '⚽' },
  { id: 'other', label: 'General / Other', icon: '🔧' },
];

const PRIORITIES = [
  { id: 'low', label: 'Low', color: 'border-slate-200 text-slate-700 bg-slate-50' },
  { id: 'medium', label: 'Medium', color: 'border-blue-200 text-blue-700 bg-blue-50' },
  { id: 'high', label: 'High', color: 'border-amber-200 text-amber-700 bg-amber-50' },
  { id: 'urgent', label: 'Urgent', color: 'border-rose-200 text-rose-700 bg-rose-50' },
];

export default function ReportIssueForm({ onTicketCreated }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('classroom');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState('medium');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await createTicket({
        title,
        category,
        location,
        priority,
        description,
      });

      setSuccess('Issue reported successfully! Facility team has been notified.');
      setTitle('');
      setLocation('');
      setDescription('');
      setCategory('classroom');
      setPriority('medium');

      if (onTicketCreated) {
        onTicketCreated(res.data);
      }
    } catch (err) {
      if (err.errors && err.errors.length > 0) {
        setError(err.errors.map(e => e.msg).join(', '));
      } else {
        setError(err.message || 'Failed to submit issue report.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        
        {/* Banner Header */}
        <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 backdrop-blur-md">
              <Wrench className="w-6 h-6 text-indigo-100" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Report a Campus Facility Issue</h2>
              <p className="text-xs text-indigo-100 mt-0.5">
                Submit problems with classroom projectors, lab PCs, hostel plumbing, lighting, or sanitation.
              </p>
            </div>
          </div>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
              <span>{success}</span>
            </div>
          )}

          {/* Issue Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Issue Summary / Title *
            </label>
            <input
              type="text"
              required
              minLength={5}
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Projector lamp blinking and turning off in Block A Room 204"
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
            />
            <p className="text-[11px] text-slate-400 mt-1">Between 5 and 100 characters</p>
          </div>

          {/* Category Grid Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Facility Category *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`p-3 rounded-xl border text-left flex flex-col items-center justify-center gap-1.5 transition-all ${
                    category === cat.id
                      ? 'bg-indigo-50/80 border-indigo-500 text-indigo-900 ring-2 ring-indigo-500/10 font-bold shadow-xs'
                      : 'bg-slate-50/70 border-slate-200/80 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xl">{cat.icon}</span>
                  <span className="text-xs text-center">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Location and Priority row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Location */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Exact Campus Location *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Block C, 3rd Floor, Room 302"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Urgency Level
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {PRIORITIES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriority(p.id)}
                    className={`py-2 px-1 text-center text-xs font-bold rounded-xl border transition-all capitalize ${
                      priority === p.id
                        ? `${p.color} ring-2 ring-offset-1 ring-indigo-500 shadow-xs`
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Detailed Description *
            </label>
            <textarea
              required
              minLength={10}
              maxLength={1000}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue in detail. For example: 'The HDMI cable is torn and the projector power switch is unresponsive during 2nd period lectures.'"
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
            />
            <div className="flex justify-between items-center text-[11px] text-slate-400 mt-1">
              <span>Min 10 characters</span>
              <span>{description.length}/1000</span>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md shadow-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transform active:scale-98"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>Submit Issue Report</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
