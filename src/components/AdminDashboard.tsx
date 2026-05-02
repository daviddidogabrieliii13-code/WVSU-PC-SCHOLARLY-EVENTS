import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Event, 
  Registration, 
  AttendanceStatus, 
  Department, 
  EventStatus 
} from '../types.ts';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { QrScanner } from './QrScanner.tsx';

interface AdminDashboardProps {
  events: Event[];
  registrations: Registration[];
  onAddEvent: (e: Omit<Event, 'id'>) => void;
  onUpdateEvent: (e: Event) => void;
  onDeleteEvent: (id: string) => void;
  onUpdateRegistration: (r: Registration) => void;
  onLogout: () => void;
}

type TabType = 'dashboard' | 'events' | 'participants' | 'attendance' | 'reports';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  events,
  registrations,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onUpdateRegistration,
  onLogout
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const stats = useMemo(() => {
    const totalRegistrants = registrations.length;
    const present = registrations.filter(r => r.attendanceStatus === 'Present').length;
    const absent = registrations.filter(r => r.attendanceStatus === 'Absent').length;
    const late = registrations.filter(r => r.attendanceStatus === 'Late').length;
    const rate = totalRegistrants > 0 ? ((present + late) / totalRegistrants * 100).toFixed(1) : '0';

    return {
      totalEvents: events.length,
      totalRegistrants,
      presentToday: present,
      absentToday: absent,
      lateToday: late,
      attendanceRate: rate
    };
  }, [events, registrations]);

  // Handle Event Save
  const handleSaveEvent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      department: formData.get('department') as Department,
      date: formData.get('date') as string,
      time: formData.get('time') as string,
      location: formData.get('location') as string,
      description: formData.get('description') as string,
      maxSlots: parseInt(formData.get('maxSlots') as string),
      status: formData.get('status') as EventStatus
    };

    if (editingEvent) {
      onUpdateEvent({ ...data, id: editingEvent.id });
    } else {
      onAddEvent(data);
    }
    setIsEventModalOpen(false);
    setEditingEvent(null);
  };

  return (
    <div className="flex min-h-screen bg-bg-primary">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex w-64 flex-col glass-card m-4 mr-0 rounded-3xl overflow-hidden sticky top-4 h-[calc(100vh-32px)] z-[90]">
        <div className="p-8 pb-4">
           <div className="flex items-center gap-2 text-primary dark:text-gold mb-10">
              <span className="material-symbols-outlined text-[32px]">shield</span>
              <span className="font-headline font-black text-xl tracking-tight">Admin Portal</span>
           </div>
        </div>

        <nav className="flex-grow px-4 space-y-2">
           {[
             { id: 'dashboard', icon: 'grid_view', label: 'Dashboard' },
             { id: 'events', icon: 'event', label: 'Events' },
             { id: 'participants', icon: 'group', label: 'Participants' },
             { id: 'attendance', icon: 'qr_code_scanner', label: 'Attendance' },
             { id: 'reports', icon: 'analytics', label: 'Reports' }
           ].map((tab) => (
             <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                  activeTab === tab.id 
                    ? 'bg-gold text-primary-dark shadow-[0_4px_15px_rgba(245,158,11,0.3)]' 
                    : 'text-text-muted hover:bg-primary/5 hover:text-primary dark:hover:text-gold'
                }`}
             >
                <span className="material-symbols-outlined">{tab.icon}</span>
                {tab.label}
             </button>
           ))}
        </nav>

        <div className="p-4 mt-auto">
           <button 
             onClick={onLogout}
             className="w-full flex items-center gap-4 px-4 py-3 rounded-xl font-bold text-sm text-error hover:bg-error/10 transition-all"
           >
              <span className="material-symbols-outlined">logout</span>
              Logout
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow p-4 md:p-8 overflow-x-hidden pt-20 lg:pt-8">
        
        {/* Mobile Navigation */}
        <div className="lg:hidden fixed bottom-6 left-4 right-4 h-16 glass-card flex items-center justify-around px-2 z-[100] shadow-2xl">
           {[
             { id: 'dashboard', icon: 'grid_view' },
             { id: 'events', icon: 'event' },
             { id: 'participants', icon: 'group' },
             { id: 'attendance', icon: 'qr_code_scanner' },
             { id: 'reports', icon: 'analytics' }
           ].map((tab) => (
             <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`p-3 rounded-full transition-all ${
                  activeTab === tab.id ? 'bg-gold text-primary-dark' : 'text-text-muted'
                }`}
             >
                <span className="material-symbols-outlined">{tab.icon}</span>
             </button>
           ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Header Banner */}
              <div className="glass-card p-8 bg-gradient-to-br from-primary to-primary-dark text-white overflow-hidden relative">
                 <div className="relative z-10">
                    <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold mb-2">Systems Overview</h2>
                    <h1 className="font-headline font-black text-3xl md:text-4xl mb-4">
                      Good {currentTime.getHours() < 12 ? 'morning' : currentTime.getHours() < 18 ? 'afternoon' : 'evening'}, WVSU-PC ADMIN
                    </h1>
                    <div className="flex items-center gap-4 text-white/60 text-sm">
                       <span className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                          {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                       </span>
                       <span className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[18px]">schedule</span>
                          {currentTime.toLocaleTimeString()}
                       </span>
                    </div>
                 </div>
                 <div className="absolute top-0 right-0 p-8 opacity-10">
                    <span className="material-symbols-outlined text-[120px]">school</span>
                 </div>
              </div>

              {/* Bento Stats */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                 {[
                   { label: 'Total Events', value: stats.totalEvents, icon: 'calendar_month', color: 'blue' },
                   { label: 'Registrants', value: stats.totalRegistrants, icon: 'groups', color: 'gold' },
                   { label: 'Present Today', value: stats.presentToday, icon: 'check_circle', color: 'green' },
                   { label: 'Absent Today', value: stats.absentToday, icon: 'cancel', color: 'red' },
                   { label: 'Late Arrival', value: stats.lateToday, icon: 'schedule', color: 'amber' },
                   { label: 'Presence Rate', value: `${stats.attendanceRate}%`, icon: 'analytics', color: 'blue' }
                 ].map((s, i) => (
                   <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + (i * 0.08), type: 'spring', stiffness: 100 }}
                    className="glass-card p-6 flex flex-col items-center text-center group hover:scale-[1.05] transition-all cursor-default border-l-4"
                    style={{ borderLeftColor: `var(--color-${s.color === 'gold' ? 'gold' : s.color})` }}
                   >
                      <div className={`p-3 rounded-xl bg-${s.color === 'gold' ? 'gold' : s.color}/10 text-${s.color === 'gold' ? 'gold' : s.color} mb-4`}>
                        <span className="material-symbols-outlined">{s.icon}</span>
                      </div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">{s.label}</p>
                      <h4 className="font-headline font-black text-2xl text-primary dark:text-white leading-none tracking-tight">
                        {s.value}
                      </h4>
                   </motion.div>
                 ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Recent Registrations Feed */}
                <div className="lg:col-span-8 glass-card p-8">
                   <div className="flex items-center justify-between mb-8">
                      <h3 className="font-headline font-bold text-xl text-primary dark:text-white">Recent Registrations</h3>
                      <button onClick={() => setActiveTab('participants')} className="text-xs font-bold text-gold hover:underline">View All</button>
                   </div>
                   <div className="space-y-6">
                      {registrations.slice(-5).reverse().map((reg, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl hover:bg-primary/10 transition-colors">
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-primary-light rounded-full flex items-center justify-center text-white font-bold text-xs ring-2 ring-gold/20">
                                {reg.name.split(' ').map(n => n[0]).join('')}
                              </div>
                              <div>
                                 <p className="font-bold text-primary dark:text-white text-sm">{reg.name}</p>
                                 <p className="text-[10px] text-text-muted font-medium uppercase tracking-tight">{reg.department} • {reg.yearLevel}</p>
                              </div>
                           </div>
                           <div className="text-right">
                              <p className="text-[10px] font-bold text-gold mb-1 uppercase tracking-widest">{reg.id}</p>
                              <p className="text-[10px] text-text-muted">Registered Recently</p>
                           </div>
                        </div>
                      ))}
                      {registrations.length === 0 && (
                        <div className="py-12 flex flex-col items-center opacity-40">
                           <span className="material-symbols-outlined text-4xl mb-2">person_search</span>
                           <p className="text-sm font-medium">No registrations yet</p>
                        </div>
                      )}
                   </div>
                </div>

                {/* Quick Actions */}
                <div className="lg:col-span-4 space-y-6">
                   <div className="glass-card p-8 bg-gold text-primary-dark">
                      <h3 className="font-headline font-black text-xl mb-2">Quick Actions</h3>
                      <p className="text-xs font-bold opacity-60 mb-8 uppercase tracking-widest">WVSU Command Center</p>
                      <div className="grid grid-cols-1 gap-3">
                         <button onClick={() => { setEditingEvent(null); setIsEventModalOpen(true); }} className="w-full py-4 bg-primary-dark text-gold rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:scale-[1.02] shadow-xl transition-all">
                            <span className="material-symbols-outlined">add_circle</span>
                            New Event
                         </button>
                         <button onClick={() => setActiveTab('attendance')} className="w-full py-4 bg-white text-primary-dark rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:scale-[1.02] shadow-xl transition-all">
                            <span className="material-symbols-outlined">qr_code_scanner</span>
                            Launch Scanner
                         </button>
                         <button onClick={() => setActiveTab('reports')} className="w-full py-4 bg-white/20 text-primary-dark rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:bg-white/40 transition-all">
                            <span className="material-symbols-outlined">analytics</span>
                            Run Analytics
                         </button>
                      </div>
                   </div>

                   <div className="glass-card p-6 border-l-4 border-gold">
                      <h4 className="font-headline font-bold text-primary dark:text-white text-sm mb-4">Spotlight Activity</h4>
                      {events.length > 0 ? (
                        <div className="space-y-4">
                           <div className="p-3 bg-primary/5 rounded-xl">
                              <p className="font-bold text-primary dark:text-gold text-xs mb-1 line-clamp-1">{events[0].name}</p>
                              <div className="w-full h-1 bg-primary/10 rounded-full mt-2 overflow-hidden">
                                 <div className="h-full bg-gold" style={{ width: '65%' }}></div>
                              </div>
                           </div>
                           <button onClick={() => setActiveTab('events')} className="w-full py-2 text-[10px] font-bold uppercase tracking-widest text-text-muted hover:text-gold transition-colors">Manage All Events</button>
                        </div>
                      ) : (
                        <p className="text-xs text-text-muted italic">No active events</p>
                      )}
                   </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'events' && (
            <motion.div
              key="events"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                 <div>
                    <h1 className="font-headline font-black text-4xl text-primary dark:text-white">Event Management</h1>
                    <p className="text-text-muted text-sm mt-1">Control and curate academic activities on campus.</p>
                 </div>
                 <button 
                  onClick={() => { setEditingEvent(null); setIsEventModalOpen(true); }}
                  className="btn-gold"
                 >
                    <span className="material-symbols-outlined">add</span> Add New Event
                 </button>
              </div>

              <div className="glass-card overflow-hidden">
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                       <thead className="bg-primary/5 dark:bg-white/5 border-b border-border">
                          <tr>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">#</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">Event Name</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">Department</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">Date & Time</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">Status</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">Capacity</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted text-right">Actions</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-border">
                          {events.map((event, idx) => {
                            const count = registrations.filter(r => r.eventId === event.id).length;
                            const capacityPercent = (count / event.maxSlots) * 100;
                            return (
                              <tr key={event.id} className="hover:bg-primary/5 transition-colors group">
                                 <td className="px-6 py-6 font-bold text-xs text-text-muted">{idx + 1}</td>
                                 <td className="px-6 py-6">
                                    <p className="font-bold text-primary dark:text-white text-sm group-hover:text-gold transition-colors">{event.name}</p>
                                    <p className="text-[10px] text-text-muted font-medium mt-1 uppercase tracking-tight">{event.location}</p>
                                 </td>
                                 <td className="px-6 py-6">
                                    <span className="text-xs font-medium text-text-secondary">{event.department}</span>
                                 </td>
                                 <td className="px-6 py-6">
                                    <p className="text-xs font-bold text-primary dark:text-gold-light">{new Date(event.date).toLocaleDateString()}</p>
                                    <p className="text-[10px] text-text-muted font-medium">{event.time}</p>
                                 </td>
                                 <td className="px-6 py-6">
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                      event.status === 'Registration Open' ? 'bg-success/10 text-success border border-success/20' :
                                      event.status === 'Planning' ? 'bg-info/10 text-info border border-info/20' :
                                      event.status === 'Completed' ? 'bg-text-muted/10 text-text-muted border border-text-muted/20' :
                                      'bg-error/10 text-error border border-error/20'
                                    }`}>
                                      {event.status}
                                    </span>
                                 </td>
                                 <td className="px-6 py-6">
                                    <div className="flex flex-col gap-2">
                                       <div className="flex justify-between text-[10px] font-bold">
                                          <span className="text-primary dark:text-white">{count} / {event.maxSlots}</span>
                                          <span className={`${capacityPercent > 90 ? 'text-error' : capacityPercent > 70 ? 'text-amber-500' : 'text-success'}`}>{Math.round(capacityPercent)}%</span>
                                       </div>
                                       <div className="w-24 h-1.5 bg-border rounded-full overflow-hidden">
                                          <div 
                                            className={`h-full opacity-80 ${capacityPercent > 90 ? 'bg-error' : capacityPercent > 70 ? 'bg-amber-500' : 'bg-success'}`} 
                                            style={{ width: `${capacityPercent}%` }}
                                          ></div>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-6 py-6 text-right">
                                    <div className="flex justify-end gap-2">
                                       <button 
                                        onClick={() => { setEditingEvent(event); setIsEventModalOpen(true); }}
                                        className="p-2 hover:bg-primary/10 rounded-lg text-primary-light transition-all"
                                       >
                                          <span className="material-symbols-outlined text-[20px]">edit</span>
                                       </button>
                                       <button 
                                        onClick={() => onDeleteEvent(event.id)}
                                        className="p-2 hover:bg-error/10 rounded-lg text-error transition-all"
                                       >
                                          <span className="material-symbols-outlined text-[20px]">delete</span>
                                       </button>
                                    </div>
                                 </td>
                              </tr>
                            );
                          })}
                       </tbody>
                    </table>
                 </div>
                 {events.length === 0 && (
                   <div className="p-20 text-center flex flex-col items-center">
                      <span className="material-symbols-outlined text-6xl text-text-muted mb-4">event_busy</span>
                      <h3 className="font-headline font-bold text-xl text-text-muted">No academic events created yet.</h3>
                      <button 
                        onClick={() => { setEditingEvent(null); setIsEventModalOpen(true); }}
                        className="mt-6 btn-gold"
                      >
                         Add Your First Event
                      </button>
                   </div>
                 )}
              </div>
            </motion.div>
          )}

          {activeTab === 'participants' && (
            <motion.div
              key="participants"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                 <div>
                    <h1 className="font-headline font-black text-4xl text-primary dark:text-white">Participant Registry</h1>
                    <p className="text-text-muted text-sm mt-1">Full directory of scholarly engagement across all sessions.</p>
                 </div>
                 <button 
                  onClick={() => {
                    const headers = "Code,Name,ID,Program,Year,Event,Date,Status\n";
                    const rows = registrations.map(r => {
                      const ev = events.find(e => e.id === r.eventId);
                      return `"${r.id}","${r.name}","${r.studentId}","${r.department}","${r.yearLevel}","${ev?.name || '-'}","${new Date(r.registrationDate).toLocaleDateString()}","${r.attendanceStatus}"`;
                    }).join('\n');
                    const blob = new Blob([headers + rows], { type: 'text/csv' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `WVSU-Participants-${new Date().toISOString().slice(0, 10)}.csv`;
                    a.click();
                  }}
                  className="px-6 py-3 rounded-xl border border-border text-text-muted font-bold hover:bg-gold hover:text-primary-dark transition-all flex items-center justify-center gap-2"
                 >
                    <span className="material-symbols-outlined">download</span> Export CSV
                 </button>
              </div>

              <div className="glass-card overflow-hidden">
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                       <thead className="bg-primary/5 dark:bg-white/5 border-b border-border">
                          <tr>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">Identity</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">Student Details</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">Event Affiliation</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">Presence</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted text-right">Actions</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-border">
                          {registrations.map(reg => {
                            const event = events.find(e => e.id === reg.eventId);
                            return (
                              <tr key={reg.id} className="hover:bg-primary/5 transition-colors group">
                                 <td className="px-6 py-6">
                                    <div className="flex items-center gap-3">
                                       <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xs ring-2 ring-gold/10">
                                          {reg.name.split(' ').map(n => n[0]).join('')}
                                       </div>
                                       <div>
                                          <p className="font-bold text-primary dark:text-white text-sm">{reg.name}</p>
                                          <p className="text-[10px] text-gold font-bold uppercase tracking-widest">{reg.id}</p>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-6 py-6 text-xs text-text-secondary font-medium">
                                    <p className="font-bold text-text-primary dark:text-white">{reg.studentId}</p>
                                    <p className="text-[9px] text-text-muted opacity-80 uppercase tracking-tight mt-1">{reg.department} • {reg.yearLevel}</p>
                                 </td>
                                 <td className="px-6 py-6">
                                    <p className="text-xs font-bold text-primary dark:text-gold-light line-clamp-1">{event?.name || 'Deleted Event'}</p>
                                    <p className="text-[10px] text-text-muted mt-1">{new Date(reg.registrationDate).toLocaleDateString()}</p>
                                 </td>
                                 <td className="px-6 py-6">
                                    <div className="flex flex-col gap-1">
                                       <span className={`w-fit px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                         reg.attendanceStatus === 'Present' ? 'bg-success/10 text-success border border-success/20' :
                                         reg.attendanceStatus === 'Late' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                                         reg.attendanceStatus === 'Absent' ? 'bg-error/10 text-error border border-error/20' :
                                         'bg-text-muted/10 text-text-muted border border-text-muted/20'
                                       }`}>
                                         {reg.attendanceStatus}
                                       </span>
                                       {reg.checkInTime && <span className="text-[9px] font-bold text-text-muted italic ml-1">{reg.checkInTime}</span>}
                                    </div>
                                 </td>
                                 <td className="px-6 py-6 text-right">
                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                       <button 
                                        onClick={() => onUpdateRegistration({ ...reg, attendanceStatus: 'Present', checkInTime: new Date().toLocaleTimeString() })}
                                        className="w-8 h-8 rounded-lg bg-success/10 text-success flex items-center justify-center hover:bg-success transition-all hover:text-white"
                                       >
                                          <span className="material-symbols-outlined text-[18px]">check</span>
                                       </button>
                                       <button 
                                        onClick={() => onUpdateRegistration({ ...reg, attendanceStatus: 'Late', checkInTime: new Date().toLocaleTimeString() })}
                                        className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center hover:bg-amber-500 transition-all hover:text-white"
                                       >
                                          <span className="material-symbols-outlined text-[18px]">schedule</span>
                                       </button>
                                       <button 
                                        onClick={() => onUpdateRegistration({ ...reg, attendanceStatus: 'Absent', checkInTime: null })}
                                        className="w-8 h-8 rounded-lg bg-error/10 text-error flex items-center justify-center hover:bg-error transition-all hover:text-white"
                                       >
                                          <span className="material-symbols-outlined text-[18px]">close</span>
                                       </button>
                                    </div>
                                 </td>
                              </tr>
                            );
                          })}
                       </tbody>
                    </table>
                 </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'attendance' && (
            <motion.div
              key="attendance"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                 <div>
                    <h1 className="font-headline font-black text-4xl text-primary dark:text-white">Attendance Tracking</h1>
                    <p className="text-text-muted text-sm mt-1">Real-time QR scanning and access control system.</p>
                 </div>
              </div>

              <QrScanner 
                events={events}
                registrations={registrations}
                onUpdateRegistration={onUpdateRegistration}
              />
            </motion.div>
          )}

          {activeTab === 'reports' && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-12 pb-12"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between items-center gap-6">
                 <div className="text-center md:text-left">
                    <h1 className="font-headline font-black text-5xl md:text-6xl text-primary dark:text-white tracking-tighter">Attendance Analytics.</h1>
                    <p className="text-text-muted text-sm mt-2 font-medium uppercase tracking-widest">WVSU Scholarly Events Insight Report</p>
                 </div>
                 <div className="flex gap-4">
                    <button onClick={() => window.print()} className="px-8 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 shadow-xl hover:scale-105 transition-all">
                       <span className="material-symbols-outlined">print</span> Print Report
                    </button>
                 </div>
              </div>

              {/* Key Metrics Bento */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                 <div className="glass-card p-10 col-span-2 flex flex-col justify-between bg-gradient-to-br from-gold/10 to-gold/5 dark:from-gold/20 dark:to-transparent border-gold/20">
                    <div>
                       <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gold-dark dark:text-gold mb-10">Global Success Velocity</h4>
                       <p className="text-8xl font-headline font-black text-primary dark:text-gold leading-none tracking-tighter">{stats.attendanceRate}%</p>
                    </div>
                    <p className="text-sm font-medium text-text-muted mt-8 leading-relaxed max-w-xs">
                      Aggregated presence factor across all academic activities conducted in the current quarter.
                    </p>
                 </div>
                 
                 <div className="space-y-6 col-span-2">
                    <div className="glass-card p-8 bg-primary dark:bg-primary-dark text-white border-l-8 border-gold">
                       <h4 className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-4">Events Conducted</h4>
                       <p className="text-5xl font-headline font-black text-gold">{stats.totalEvents}</p>
                       <div className="flex justify-between items-center mt-6">
                          <p className="text-xs opacity-60">Full Campus Participation</p>
                          <span className="material-symbols-outlined text-gold/30 text-4xl">event_header</span>
                       </div>
                    </div>
                    <div className="glass-card p-8 bg-white dark:bg-bg-secondary border-l-8 border-primary transition-all hover:bg-primary/5">
                       <h4 className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-4">Total Engagement</h4>
                       <p className="text-5xl font-headline font-black text-primary dark:text-white">{stats.totalRegistrants}</p>
                       <div className="flex justify-between items-center mt-6">
                          <p className="text-xs text-text-muted">Unique Record Entries</p>
                          <span className="material-symbols-outlined text-primary/10 text-4xl">inventory_2</span>
                       </div>
                    </div>
                 </div>
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <div className="glass-card p-8">
                    <h3 className="font-headline font-bold text-xl text-primary dark:text-white mb-8">Attendance by Program</h3>
                    <div className="h-[300px] w-full">
                       <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={[
                            { name: 'BSIT', attendance: 85 },
                            { name: 'BSIS', attendance: 72 },
                            { name: 'BSHM', attendance: 90 },
                            { name: 'BEED', attendance: 65 },
                            { name: 'BSED', attendance: 45 }
                          ]}>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                             <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                             <YAxis hide />
                             <Tooltip 
                                contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                                cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                             />
                             <Bar dataKey="attendance" fill="var(--color-gold)" radius={[6, 6, 0, 0]} />
                          </BarChart>
                       </ResponsiveContainer>
                    </div>
                 </div>

                 <div className="glass-card p-8">
                    <h3 className="font-headline font-bold text-xl text-primary dark:text-white mb-8">Activity Distribution</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                       <div className="h-[220px]">
                          <ResponsiveContainer width="100%" height="100%">
                             <PieChart>
                                <Pie
                                  data={[
                                    { name: 'Open', value: events.filter(e => e.status === 'Registration Open').length },
                                    { name: 'Planning', value: events.filter(e => e.status === 'Planning').length },
                                    { name: 'Completed', value: events.filter(e => e.status === 'Completed').length },
                                    { name: 'Cancelled', value: events.filter(e => e.status === 'Cancelled').length }
                                  ]}
                                  innerRadius={60}
                                  outerRadius={80}
                                  paddingAngle={5}
                                  dataKey="value"
                                >
                                   <Cell fill="var(--color-success)" />
                                   <Cell fill="var(--color-primary-light)" />
                                   <Cell fill="var(--color-text-muted)" />
                                   <Cell fill="var(--color-error)" />
                                </Pie>
                                <Tooltip />
                             </PieChart>
                          </ResponsiveContainer>
                       </div>
                       <div className="space-y-4">
                          {[
                            { label: 'Open', color: 'bg-success', count: events.filter(e=>e.status === 'Registration Open').length },
                            { label: 'Planning', color: 'bg-primary-light', count: events.filter(e=>e.status === 'Planning').length },
                            { label: 'Completed', color: 'bg-text-muted', count: events.filter(e=>e.status === 'Completed').length }
                          ].map((item, i) => (
                            <div key={i} className="flex justify-between items-center">
                               <div className="flex items-center gap-2">
                                  <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                                  <span className="text-xs font-bold text-text-muted uppercase tracking-widest">{item.label}</span>
                               </div>
                               <span className="text-sm font-black text-primary dark:text-white">{item.count}</span>
                            </div>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {isEventModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEventModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg glass-card overflow-hidden shadow-2xl"
            >
              <div className="bg-primary p-8 text-white">
                 <div className="flex justify-between items-start">
                    <div>
                       <h3 className="font-headline font-black text-2xl">{editingEvent ? 'Edit Event' : 'New Academic Event'}</h3>
                       <p className="text-gold text-xs font-bold uppercase tracking-widest mt-1">Management Portal</p>
                    </div>
                    <button onClick={() => setIsEventModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                       <span className="material-symbols-outlined">close</span>
                    </button>
                 </div>
              </div>

              <form onSubmit={handleSaveEvent} className="p-8 space-y-6">
                 <div className="space-y-1">
                    <label className="text-[10px] font-bold text-text-muted uppercase ml-1">Event Name</label>
                    <input name="name" defaultValue={editingEvent?.name} required className="w-full input-glass" placeholder="e.g. Annual IT Symposium" />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                       <label className="text-[10px] font-bold text-text-muted uppercase ml-1">Program</label>
                       <select name="department" defaultValue={editingEvent?.department} className="w-full input-glass">
                          <option value="BS Information Technology">BS IT</option>
                          <option value="BS Information Systems">BS IS</option>
                          <option value="BS Hospitality Management">BS HM</option>
                          <option value="BS Industrial Technology — Drafting Technology">BS IndTech</option>
                          <option value="Bachelor of Elementary Education">BEED</option>
                          <option value="Bachelor of Secondary Education">BSED</option>
                          <option value="All Programs">All Programs</option>
                       </select>
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-bold text-text-muted uppercase ml-1">Max Slots</label>
                       <input name="maxSlots" type="number" defaultValue={editingEvent?.maxSlots || 100} required className="w-full input-glass" />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                       <label className="text-[10px] font-bold text-text-muted uppercase ml-1">Date</label>
                       <input name="date" type="date" defaultValue={editingEvent?.date} required className="w-full input-glass" />
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-bold text-text-muted uppercase ml-1">Time</label>
                       <input name="time" defaultValue={editingEvent?.time || '08:00 AM'} required className="w-full input-glass" />
                    </div>
                 </div>

                 <div className="space-y-1">
                    <label className="text-[10px] font-bold text-text-muted uppercase ml-1">Location</label>
                    <input name="location" defaultValue={editingEvent?.location} required className="w-full input-glass" placeholder="e.g. Gymnasium" />
                 </div>

                 <div className="space-y-1">
                    <label className="text-[10px] font-bold text-text-muted uppercase ml-1">Status</label>
                    <select name="status" defaultValue={editingEvent?.status || 'Planning'} className="w-full input-glass">
                       <option value="Planning">Planning</option>
                       <option value="Registration Open">Registration Open</option>
                       <option value="In Progress">In Progress</option>
                       <option value="Completed">Completed</option>
                       <option value="Cancelled">Cancelled</option>
                    </select>
                 </div>

                 <div className="flex gap-4 pt-6">
                    <button type="button" onClick={() => setIsEventModalOpen(false)} className="flex-1 py-4 text-text-muted font-bold">Cancel</button>
                    <button type="submit" className="flex-[2] btn-gold">Save Event Details</button>
                 </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
