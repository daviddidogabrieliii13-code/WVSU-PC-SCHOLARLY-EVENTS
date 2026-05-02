import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import { Event, Registration } from '../types.ts';
import { motion, AnimatePresence } from 'motion/react';

interface QrScannerProps {
  events: Event[];
  registrations: Registration[];
  onUpdateRegistration: (r: Registration) => void;
}

export const QrScanner: React.FC<QrScannerProps> = ({ events, registrations, onUpdateRegistration }) => {
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [isScanning, setIsScanning] = useState(false);
  const [scannerResult, setScannerResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [manualId, setManualId] = useState('');
  
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerId = "qr-reader";

  const selectedEvent = events.find(e => e.id === selectedEventId);
  const eventRegs = registrations.filter(r => r.eventId === selectedEventId);
  
  const stats = {
    present: eventRegs.filter(r => r.attendanceStatus === 'Present').length,
    late: eventRegs.filter(r => r.attendanceStatus === 'Late').length,
    absent: eventRegs.filter(r => r.attendanceStatus === 'Absent').length,
    pending: eventRegs.filter(r => r.attendanceStatus === 'Pending').length,
  };

  const handleScanSuccess = (decodedText: string) => {
    if (!selectedEventId) {
      setScannerResult({ type: 'error', message: 'Please select an event first' });
      return;
    }

    try {
      const data = JSON.parse(decodedText);
      const reg = registrations.find(r => r.id === data.id);

      if (!reg) {
        setScannerResult({ type: 'error', message: 'QR code not recognized' });
      } else if (reg.eventId !== selectedEventId) {
        setScannerResult({ type: 'error', message: 'QR is for a different event' });
      } else if (reg.token !== data.token) {
        setScannerResult({ type: 'error', message: 'Invalid token detected' });
      } else if (reg.qrUsed) {
        setScannerResult({ type: 'error', message: `Already checked in: ${reg.name} at ${reg.checkInTime}` });
      } else {
        // Success
        onUpdateRegistration({ 
          ...reg, 
          attendanceStatus: 'Present', 
          qrUsed: true, 
          checkInTime: new Date().toLocaleTimeString() 
        });
        setScannerResult({ type: 'success', message: `${reg.name} successfully checked in!` });
        
        // Green flash effect is handled via UI overlay
        setTimeout(() => setScannerResult(null), 1500);
      }
    } catch (err) {
      setScannerResult({ type: 'error', message: 'Malformed QR data' });
    }
  };

  const startScanner = async () => {
    if (!selectedEventId) return;
    setIsScanning(true);
    
    // Small delay to ensure div is mounted
    setTimeout(async () => {
      const html5QrCode = new Html5Qrcode(scannerId);
      scannerRef.current = html5QrCode;
      
      try {
        await html5QrCode.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          handleScanSuccess,
          () => {} // silent error
        );
      } catch (err) {
        console.error("Scanner failed:", err);
        setIsScanning(false);
      }
    }, 100);
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      await scannerRef.current.stop();
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  const handleManualCheckIn = (reg: Registration) => {
    onUpdateRegistration({ 
      ...reg, 
      attendanceStatus: reg.attendanceStatus === 'Present' ? 'Pending' : 'Present',
      qrUsed: reg.attendanceStatus !== 'Present',
      checkInTime: reg.attendanceStatus !== 'Present' ? new Date().toLocaleTimeString() : null
    });
  };

  const filteredManual = eventRegs.filter(r => 
    r.name.toLowerCase().includes(manualId.toLowerCase()) || 
    r.studentId.includes(manualId)
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
      {/* Left Panel: Event Selection */}
      <div className="md:col-span-4 space-y-6">
         <div className="glass-card p-6">
            <h3 className="font-headline font-bold text-primary dark:text-gold mb-6 flex items-center gap-2">
               <span className="material-symbols-outlined">event_list</span>
               Select Active Event
            </h3>
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
               {events.map((e) => (
                 <button
                    key={e.id}
                    onClick={() => {
                      if (isScanning) stopScanner();
                      setSelectedEventId(e.id);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      selectedEventId === e.id 
                        ? 'border-gold bg-gold/10' 
                        : 'border-border hover:bg-primary/5'
                    }`}
                 >
                    <div className="flex justify-between items-start mb-2">
                       <p className="font-bold text-sm text-primary dark:text-white line-clamp-1">{e.name}</p>
                       {selectedEventId === e.id && <span className="material-symbols-outlined text-gold text-[18px]">check_circle</span>}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-text-muted font-medium">
                       <span className="material-symbols-outlined text-[14px]">calendar_month</span>
                       {e.date}
                       <span className="ml-2 px-2 py-0.5 bg-primary/10 rounded font-bold">{registrations.filter(r => r.eventId === e.id).length} Reg</span>
                    </div>
                 </button>
               ))}
               {events.length === 0 && <p className="text-sm text-text-muted italic p-4 text-center">No events available</p>}
            </div>
         </div>

         {selectedEvent && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-2 gap-4"
            >
               {[
                 { label: 'Present', val: stats.present, color: 'text-success bg-success/10' },
                 { label: 'Late', val: stats.late, color: 'text-amber-500 bg-amber-500/10' },
                 { label: 'Absent', val: stats.absent, color: 'text-error bg-error/10' },
                 { label: 'Pending', val: stats.pending, color: 'text-text-muted bg-text-muted/10' }
               ].map((s, i) => (
                 <div key={i} className={`glass-card p-4 text-center ${s.color}`}>
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-70 mb-1">{s.label}</p>
                    <p className="text-xl font-headline font-black">{s.val}</p>
                 </div>
               ))}
            </motion.div>
         )}
      </div>

      {/* Right Panel: Scanning & Manual */}
      <div className="md:col-span-8 space-y-8">
         <div className="glass-card overflow-hidden relative min-h-[400px] flex flex-col">
            <AnimatePresence>
               {scannerResult && (
                 <motion.div
                   initial={{ opacity: 0, y: -20 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0 }}
                   className={`absolute top-4 left-4 right-4 z-[50] p-4 rounded-xl flex items-center gap-4 shadow-2xl ${
                     scannerResult.type === 'success' ? 'bg-success text-white' : 'bg-error text-white'
                   }`}
                 >
                    <span className="material-symbols-outlined text-[32px]">
                      {scannerResult.type === 'success' ? 'check_circle' : 'error'}
                    </span>
                    <div>
                       <p className="font-bold">{scannerResult.type === 'success' ? '✓ Checked In!' : '× Scan Error'}</p>
                       <p className="text-xs opacity-90">{scannerResult.message}</p>
                    </div>
                 </motion.div>
               )}
            </AnimatePresence>

            {/* Scanning Overlay (Success Flash) */}
            {scannerResult?.type === 'success' && (
              <div className="absolute inset-0 bg-success/40 backdrop-blur-[2px] transition-all z-40 pointer-events-none animate-pulse"></div>
            )}

            <div className="p-8 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
               <div>
                  <h3 className="font-headline font-black text-2xl text-primary dark:text-white">QR Access Control</h3>
                  <p className="text-text-muted text-xs font-medium">Point camera at the student's digital pass.</p>
               </div>
               {!isScanning ? (
                 <button 
                  onClick={startScanner}
                  disabled={!selectedEventId}
                  className="btn-gold disabled:opacity-50 disabled:grayscale"
                 >
                    <span className="material-symbols-outlined">camera</span>
                    Start Camera Scanner
                 </button>
               ) : (
                 <button 
                  onClick={stopScanner}
                  className="px-6 py-3 rounded-lg bg-error text-white font-bold flex items-center gap-2 hover:bg-error-dark transition-all"
                 >
                    <span className="material-symbols-outlined">stop_circle</span>
                    Stop Scanner
                 </button>
               )}
            </div>

            <div className="flex-grow flex items-center justify-center p-8 bg-black/5 dark:bg-white/5 relative">
               {!isScanning && (
                 <div className="text-center opacity-30">
                    <span className="material-symbols-outlined text-[80px]">qr_code_scanner</span>
                    <p className="font-bold text-sm">Scanner Inactive</p>
                 </div>
               )}
               <div id={scannerId} className={`w-full max-w-[400px] rounded-3xl overflow-hidden ${!isScanning ? 'hidden' : 'block'}`}></div>
               
               {isScanning && (
                 <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-[250px] h-[250px] border-2 border-primary-light dark:border-gold rounded-3xl relative">
                       <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-gold rounded-tl-lg"></div>
                       <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-gold rounded-tr-lg"></div>
                       <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-gold rounded-bl-lg"></div>
                       <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-gold rounded-br-lg"></div>
                       <div className="absolute top-0 left-0 w-full h-[2px] bg-gold/50 shadow-[0_0_15px_rgba(245,158,11,0.5)] animate-scan-move"></div>
                    </div>
                 </div>
               )}
            </div>
         </div>

         {/* Manual Check-in */}
         <div className="glass-card p-8">
            <h3 className="font-headline font-bold text-xl text-primary dark:text-white mb-6">Manual Registry Access</h3>
            <div className="relative mb-6">
               <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">search</span>
               <input 
                type="text" 
                placeholder="Search Student ID or Full Name..."
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                disabled={!selectedEventId}
                className="w-full input-glass pl-12 disabled:opacity-40"
               />
            </div>
            
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
               {selectedEventId ? (
                 filteredManual.map(reg => (
                   <div 
                    key={reg.id} 
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                      reg.attendanceStatus === 'Present' ? 'bg-success/5 border-success/20' : 
                      reg.attendanceStatus === 'Late' ? 'bg-amber-500/5 border-amber-500/20' :
                      reg.attendanceStatus === 'Absent' ? 'bg-error/5 border-error/20' :
                      'bg-bg-primary border-border hover:border-gold/30'
                    }`}
                   >
                      <div className="flex items-center gap-3">
                         <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] text-white ${
                           reg.attendanceStatus === 'Present' ? 'bg-success' : 
                           reg.attendanceStatus === 'Late' ? 'bg-amber-500' :
                           reg.attendanceStatus === 'Absent' ? 'bg-error' :
                           'bg-text-muted'
                         }`}>
                           {reg.name[0]}
                         </div>
                         <div>
                            <p className="font-bold text-xs text-primary dark:text-white">{reg.name}</p>
                            <p className="text-[10px] text-text-muted">{reg.studentId}</p>
                         </div>
                      </div>
                      <div className="flex items-center gap-4">
                         {reg.checkInTime && <span className="text-[10px] font-bold text-text-muted">{reg.checkInTime}</span>}
                         <button 
                          onClick={() => handleManualCheckIn(reg)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                            reg.attendanceStatus === 'Present' 
                              ? 'bg-success text-white' 
                              : 'bg-primary text-white hover:bg-gold hover:text-primary-dark shadow-sm'
                          }`}
                         >
                            {reg.attendanceStatus === 'Present' ? '✓ Present' : 'Mark Present'}
                         </button>
                      </div>
                   </div>
                 ))
               ) : (
                 <p className="text-center text-text-muted italic py-10 opacity-60">Select an event to enable manual check-in</p>
               )}
               {selectedEventId && filteredManual.length === 0 && (
                 <p className="text-center text-text-muted italic py-10 opacity-60">No participants found</p>
               )}
            </div>
         </div>
      </div>

      <style>{`
        @keyframes scan-move {
          0% { top: 0; }
          50% { top: 100%; }
          100% { top: 0; }
        }
        .animate-scan-move {
          animation: scan-move 3s ease-in-out infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0,0,0,0.1);
          border-radius: 10px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
        }
      `}</style>
    </div>
  );
};
