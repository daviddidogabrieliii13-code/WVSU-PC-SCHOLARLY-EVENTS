import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Event, Registration, Department } from '../types.ts';

// @ts-ignore
import QRCode from 'qrcode';

interface StudentPortalProps {
  events: Event[];
  onRegister: (data: Omit<Registration, 'id' | 'attendanceStatus' | 'checkInTime' | 'registrationDate' | 'qrUsed' | 'token'>) => Registration;
}

export const StudentPortal: React.FC<StudentPortalProps> = ({ events, onRegister }) => {
  const [mode, setMode] = useState<'landing' | 'register' | 'confirmation'>('landing');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [confirmationData, setConfirmationData] = useState<Registration | null>(null);
  
  // Registration Form State
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    email: '',
    department: 'BS Information Technology' as Department,
    yearLevel: '1st Year',
    eventId: ''
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const qrRef = useRef<HTMLDivElement>(null);

  const activeEvents = events.filter(e => e.status === 'Registration Open');

  const handleRegisterClick = (event?: Event) => {
    if (event) {
      setFormData(prev => ({ ...prev, eventId: event.id }));
      setSelectedEvent(event);
    }
    setMode('register');
    setStep(1);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!formData.studentId.match(/^WVSU-\d{4}-\d{4}$/)) errors.studentId = 'Format: WVSU-YYYY-XXXX';
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errors.email = 'Invalid email address';
    if (!formData.eventId) errors.eventId = 'Please select an event';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (validateForm()) setStep(2);
      return;
    }

    setIsSubmitting(true);
    try {
      // Small delay for realism
      await new Promise(resolve => setTimeout(resolve, 800));
      const registration = onRegister(formData);
      setConfirmationData(registration);
      setMode('confirmation');
    } catch (err: any) {
      setFormErrors({ submit: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadQR = () => {
    if (!qrRef.current) return;
    const canvas = qrRef.current.querySelector('canvas');
    if (!canvas) return;
    
    const link = document.createElement('a');
    link.download = `WVSU-QR-${confirmationData?.id}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="min-h-[calc(100vh-64px)] overflow-x-hidden">
      <AnimatePresence mode="wait">
        {mode === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pb-20"
          >
            {/* Hero Section */}
            <div className="relative pt-20 pb-32 px-4 md:px-8 bg-gradient-to-br from-primary via-primary-dark to-black text-white text-center overflow-hidden">
              <div className="absolute inset-0 opacity-20 pointer-events-none">
                 <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_120%,rgba(245,158,11,0.3),transparent_50%)]"></div>
              </div>
              
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="w-24 h-24 md:w-32 md:h-32 bg-gold rounded-full flex items-center justify-center text-primary-dark mx-auto mb-8 shadow-2xl ring-8 ring-white/10"
              >
                <span className="material-symbols-outlined text-[48px] md:text-[64px]">school</span>
              </motion.div>

              <motion.h2 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="font-headline font-black text-5xl md:text-7xl lg:text-8xl mb-4 tracking-tighter"
              >
                Scholarly Events
              </motion.h2>
              
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-lg md:text-2xl font-medium text-gold mb-2 tracking-wide opacity-90"
              >
                West Visayas State University Pototan Campus
              </motion.p>
              
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-white/60 text-sm md:text-base max-w-2xl mx-auto mb-10 font-body"
              >
                Empowering Academic Engagement Through Digital Innovation. Join us in shaping the future of campus events.
              </motion.p>

              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap justify-center gap-4"
              >
                <button 
                  onClick={() => handleRegisterClick()}
                  className="btn-gold px-10"
                >
                  Register for an Event
                </button>
                <button 
                  className="px-10 py-3 rounded-lg border-2 border-white/20 hover:bg-white/10 transition-all font-bold backdrop-blur-md"
                >
                  Learn More
                </button>
              </motion.div>

              <motion.div 
                animate={{ y: [0, 10, 0] }} 
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 opacity-30"
              >
                <span className="material-symbols-outlined text-[32px]">keyboard_double_arrow_down</span>
              </motion.div>
            </div>

            {/* Upcoming Events */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-16 relative z-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-dark dark:text-gold mb-2">Academic Calendar</h3>
                  <h2 className="font-headline font-black text-3xl md:text-4xl text-primary dark:text-white">Upcoming Events</h2>
                </div>
                <div className="flex gap-2">
                  <div className="px-4 py-2 glass-card flex items-center justify-center text-xs font-bold text-text-muted">
                    {activeEvents.length} Registration Open
                  </div>
                </div>
              </div>

              {activeEvents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeEvents.map((event, idx) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="glass-card p-6 flex flex-col group hover:shadow-[0_20px_50px_rgba(26,58,107,0.15)] dark:hover:shadow-[0_20px_50px_rgba(245,158,11,0.05)]"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-primary/10 dark:bg-gold/10 rounded-xl text-primary dark:text-gold">
                          <span className="material-symbols-outlined text-[24px]">event</span>
                        </div>
                        <div className="flex flex-col items-end">
                           <span className="px-3 py-1 bg-success/10 text-success text-[10px] font-bold rounded-full border border-success/20 uppercase tracking-widest">
                             Open
                           </span>
                           <span className="text-[10px] text-text-muted mt-2 font-medium">
                             {event.maxSlots} Slots Total
                           </span>
                        </div>
                      </div>

                      <h3 className="font-headline font-bold text-xl text-primary dark:text-white mb-2 group-hover:text-gold transition-colors line-clamp-2 min-h-[3.5rem]">
                        {event.name}
                      </h3>
                      
                      <div className="space-y-3 mb-6 flex-grow">
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                          <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                          {new Date(event.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                          <span className="material-symbols-outlined text-[18px]">location_on</span>
                          {event.location}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-text-muted font-medium">
                          <span className="material-symbols-outlined text-[18px]">groups</span>
                          {event.department}
                        </div>
                      </div>

                      <button 
                        onClick={() => handleRegisterClick(event)}
                        className="w-full py-3 px-4 rounded-xl border border-primary/20 dark:border-gold/20 text-primary dark:text-gold font-bold hover:bg-gold hover:text-primary-dark dark:hover:bg-gold dark:hover:text-primary-dark transition-all flex items-center justify-center gap-2"
                      >
                        Register Now
                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                      </button>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="glass-card p-20 flex flex-col items-center text-center">
                  <div className="w-20 h-20 bg-text-muted/10 rounded-full flex items-center justify-center text-text-muted mb-6">
                    <span className="material-symbols-outlined text-[48px]">event_busy</span>
                  </div>
                  <h3 className="font-headline font-bold text-2xl text-primary dark:text-white mb-2">No active registrations</h3>
                  <p className="text-text-muted max-w-sm">There are currently no events open for registration. Please check back later or contact the campus administrator.</p>
                </div>
              )}
            </div>

            {/* Steps Section */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 mt-32">
               <div className="text-center mb-16">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-dark dark:text-gold mb-2">Process</h3>
                  <h2 className="font-headline font-black text-4xl text-primary dark:text-white">How It Works</h2>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
                  {/* Connector lines (Desktop) */}
                  <div className="hidden md:block absolute top-[60px] left-[20%] right-[20%] h-[2px] bg-gradient-to-r from-transparent via-gold/30 to-transparent z-0"></div>
                  
                  {[
                    { icon: 'manage_search', title: 'Browse Events', desc: 'Find academic seminars, tech expos, or cultural festivals.' },
                    { icon: 'edit_note', title: 'Fill the Form', desc: 'Provide your details and select your preferred event.' },
                    { icon: 'qr_code_2', title: 'Get Your QR Pass', desc: 'Instantly receive your digital pass for the event entrance.' }
                  ].map((s, idx) => (
                    <div key={idx} className="flex flex-col items-center text-center relative z-10">
                       <div className="w-24 h-24 bg-white dark:bg-primary-dark rounded-full border-4 border-gold shadow-xl flex items-center justify-center text-primary dark:text-gold mb-6 group hover:scale-110 transition-transform">
                          <span className="material-symbols-outlined text-[40px]">{s.icon}</span>
                       </div>
                       <h4 className="font-headline font-bold text-xl text-primary dark:text-white mb-2">{s.title}</h4>
                       <p className="text-text-muted text-sm max-w-[200px]">{s.desc}</p>
                    </div>
                  ))}
               </div>
            </div>
            
            {/* Footer Copy */}
            <footer className="mt-32 pt-20 pb-10 border-t border-border/30 bg-bg-secondary/50">
               <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
                  <div>
                    <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                      <span className="material-symbols-outlined text-gold">school</span>
                      <h3 className="font-headline font-black text-2xl text-primary dark:text-white">WVSU Pototan Campus</h3>
                    </div>
                    <p className="text-sm text-text-muted max-w-sm">
                      Official Scholarly Events Registration System. Serving the academic community since 2025.
                    </p>
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
                    Pototan, Iloilo | © 2025 Scholarly Events
                  </div>
               </div>
            </footer>
          </motion.div>
        )}

        {mode === 'register' && (
          <motion.div
            key="register"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="py-20 px-4 flex flex-col items-center"
          >
            <div className="max-w-[560px] w-full text-center mb-10">
               <h2 className="font-headline font-black text-4xl text-primary dark:text-white mb-2">Event Registration</h2>
               <p className="text-text-muted font-medium uppercase tracking-widest text-[10px]">WVSU Pototan Campus</p>
            </div>

            {/* Progress Indicator */}
            <div className="max-w-[560px] w-full flex items-center justify-between mb-12 px-4">
               {[1, 2, 3].map((s) => (
                 <React.Fragment key={s}>
                   <div className="flex flex-col items-center gap-2 relative">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 z-10 ${
                        step >= s ? 'bg-gold text-primary-dark' : 'bg-surface border border-border text-text-muted'
                      }`}>
                        {step > s ? <span className="material-symbols-outlined text-[18px]">check</span> : s}
                      </div>
                      <span className={`text-[9px] font-bold uppercase tracking-wide transition-colors ${
                        step >= s ? 'text-primary dark:text-gold' : 'text-text-muted'
                      }`}>
                        {s === 1 ? 'Details' : s === 2 ? 'Confirm' : 'Get QR'}
                      </span>
                   </div>
                   {s < 3 && (
                     <div className="flex-grow h-[2px] bg-border mx-2 mt-[-20px] relative">
                        <div 
                          className="absolute h-full bg-gold transition-all duration-500" 
                          style={{ width: step > s ? '100%' : '0%' }}
                        ></div>
                     </div>
                   )}
                 </React.Fragment>
               ))}
            </div>

            <form onSubmit={handleSubmit} className="max-w-[560px] w-full glass-card p-8 md:p-12">
              {step === 1 ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-muted dark:text-white/50 ml-1">Select Event</label>
                    <select
                      value={formData.eventId}
                      onChange={(e) => {
                        setFormData({ ...formData, eventId: e.target.value });
                        setSelectedEvent(events.find(ev => ev.id === e.target.value) || null);
                      }}
                      className={`w-full input-glass appearance-none ${formErrors.eventId ? 'border-error ring-1 ring-error/20' : ''}`}
                    >
                      <option value="">Choose an upcoming event...</option>
                      {activeEvents.map(e => (
                        <option key={e.id} value={e.id}>{e.name} — {new Date(e.date).toLocaleDateString()}</option>
                      ))}
                    </select>
                    {formErrors.eventId && <p className="text-error text-[10px] font-bold ml-1">{formErrors.eventId}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-muted dark:text-white/50 ml-1">Full Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Maria Santos"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={`w-full input-glass ${formErrors.name ? 'border-error ring-1 ring-error/20' : ''}`}
                      />
                      {formErrors.name && <p className="text-error text-[10px] font-bold ml-1">{formErrors.name}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-muted dark:text-white/50 ml-1">Student ID</label>
                      <input
                        type="text"
                        placeholder="WVSU-2024-XXXX"
                        value={formData.studentId}
                        onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                        className={`w-full input-glass ${formErrors.studentId ? 'border-error ring-1 ring-error/20' : ''}`}
                      />
                      {formErrors.studentId && <p className="text-error text-[10px] font-bold ml-1">{formErrors.studentId}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-muted dark:text-white/50 ml-1">Email Address</label>
                    <input
                      type="email"
                      placeholder="name@wvsu.edu.ph"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={`w-full input-glass ${formErrors.email ? 'border-error ring-1 ring-error/20' : ''}`}
                    />
                    {formErrors.email && <p className="text-error text-[10px] font-bold ml-1">{formErrors.email}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-muted dark:text-white/50 ml-1">Program/Course</label>
                      <select
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value as Department })}
                        className="w-full input-glass"
                      >
                        <option value="BS Information Technology">BS Information Technology</option>
                        <option value="BS Information Systems">BS Information Systems</option>
                        <option value="BS Hospitality Management">BS Hospitality Management</option>
                        <option value="BS Industrial Technology — Drafting Technology">BS Industrial Technology</option>
                        <option value="Bachelor of Elementary Education">BEED</option>
                        <option value="Bachelor of Secondary Education">BSED</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-muted dark:text-white/50 ml-1">Year Level</label>
                      <select
                        value={formData.yearLevel}
                        onChange={(e) => setFormData({ ...formData, yearLevel: e.target.value })}
                        className="w-full input-glass"
                      >
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="4th Year">4th Year</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-border/30 flex gap-4">
                    <button 
                      type="button" 
                      onClick={() => setMode('landing')}
                      className="flex-1 py-4 px-6 rounded-xl border border-border text-text-muted font-bold hover:bg-surface-solid transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="flex-[2] btn-gold"
                    >
                      Review Details
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="p-6 bg-gold/10 rounded-2xl border border-gold/20">
                     <h3 className="font-headline font-bold text-primary dark:text-gold mb-4 text-center">Registration Summary</h3>
                     <div className="space-y-4">
                        {[
                          { label: 'Event', value: selectedEvent?.name },
                          { label: 'Name', value: formData.name },
                          { label: 'Student ID', value: formData.studentId },
                          { label: 'Program', value: formData.department },
                          { label: 'Email', value: formData.email }
                        ].map((item, i) => (
                          <div key={i} className="flex justify-between items-center text-sm">
                             <span className="text-text-muted font-medium">{item.label}</span>
                             <span className="text-primary dark:text-white font-bold text-right">{item.value}</span>
                          </div>
                        ))}
                     </div>
                  </div>

                  {formErrors.submit && (
                    <div className="p-4 bg-error/10 border border-error/20 rounded-xl text-error text-sm font-bold text-center">
                       {formErrors.submit}
                    </div>
                  )}

                  <div className="flex gap-4">
                    <button 
                      type="button" 
                      onClick={() => setStep(1)}
                      className="flex-1 py-4 px-6 rounded-xl border border-border text-text-muted font-bold hover:bg-surface-solid transition-all"
                    >
                      Go Back
                    </button>
                    <button 
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-[2] btn-gold relative overflow-hidden"
                    >
                      {isSubmitting ? (
                        <div className="w-5 h-5 border-2 border-primary-dark border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        'Confirm Registration'
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </motion.div>
        )}

        {mode === 'confirmation' && (
          <motion.div
            key="confirmation"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-20 px-4 flex flex-col items-center"
          >
            <div className="max-w-[560px] w-full glass-card p-8 md:p-12 flex flex-col items-center text-center">
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.3 }}
                className="w-24 h-24 bg-success rounded-full flex items-center justify-center text-white mb-8 shadow-[0_0_40px_rgba(16,185,129,0.3)]"
              >
                <span className="material-symbols-outlined text-[48px]">check_circle</span>
              </motion.div>

              <h2 className="font-headline font-black text-4xl text-primary dark:text-white mb-2">Registration Confirmed!</h2>
              <p className="text-gold font-bold uppercase tracking-widest text-lg mb-8">
                Code: {confirmationData?.id}
              </p>

              <div className="w-full text-left space-y-4 mb-10 p-6 bg-surface-solid rounded-2xl border border-border">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-text-muted uppercase">Student</p>
                      <p className="text-sm font-bold text-primary dark:text-primary-dark">{confirmationData?.name}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-text-muted uppercase">Student ID</p>
                      <p className="text-sm font-bold text-primary dark:text-primary-dark">{confirmationData?.studentId}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-text-muted uppercase">Event</p>
                    <p className="text-sm font-bold text-primary dark:text-primary-dark">{selectedEvent?.name}</p>
                  </div>
              </div>

              {/* QR Code Container */}
              <div className="relative p-6 bg-white rounded-3xl shadow-xl overflow-hidden mb-10 group" ref={qrRef}>
                 <div className="absolute inset-0 bg-gold/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 {confirmationData && (
                   <QrGenerator data={JSON.stringify({ 
                     id: confirmationData.id, 
                     token: confirmationData.token,
                     eventId: confirmationData.eventId 
                   })} />
                 )}
              </div>

              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/30 rounded-xl text-amber-800 dark:text-amber-300 text-xs text-left mb-10 flex gap-4">
                 <span className="material-symbols-outlined text-amber-600">warning</span>
                 <p>Present this QR code physically at the event entrance. Do not share it. It can only be scanned once.</p>
              </div>

              <div className="flex flex-col w-full gap-4">
                <button 
                  onClick={downloadQR}
                  className="btn-gold"
                >
                  <span className="material-symbols-outlined">download</span>
                  Download QR Code
                </button>
                <button 
                  onClick={() => setMode('landing')}
                  className="py-4 text-text-muted font-bold text-sm hover:text-primary transition-all"
                >
                  Register for Another Event
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const QrGenerator: React.FC<{ data: string }> = ({ data }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, data, {
        width: 200,
        margin: 2,
        color: {
          dark: '#1a3a6b',
          light: '#ffffff',
        },
      }, (error: any) => {
        if (error) console.error('QR Gen Error:', error);
      });
    }
  }, [data]);

  return <canvas ref={canvasRef} />;
};
