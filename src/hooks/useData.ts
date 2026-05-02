import { useState, useEffect, useMemo } from 'react';
import { Event, Registration, SEED_EVENTS, SEED_REGISTRATIONS } from '../types.ts';

export function useData() {
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize data from localStorage
  useEffect(() => {
    const storedEvents = localStorage.getItem('wvsu_events');
    const storedRegs = localStorage.getItem('wvsu_registrations');

    if (storedEvents) {
      setEvents(JSON.parse(storedEvents));
    } else {
      setEvents(SEED_EVENTS);
      localStorage.setItem('wvsu_events', JSON.stringify(SEED_EVENTS));
    }

    if (storedRegs) {
      setRegistrations(JSON.parse(storedRegs));
    } else {
      setRegistrations(SEED_REGISTRATIONS);
      localStorage.setItem('wvsu_registrations', JSON.stringify(SEED_REGISTRATIONS));
    }

    setIsLoaded(true);
  }, []);

  // Helpers to persist data
  const saveEvents = (newEvents: Event[]) => {
    setEvents(newEvents);
    localStorage.setItem('wvsu_events', JSON.stringify(newEvents));
  };

  const saveRegistrations = (newRegs: Registration[]) => {
    setRegistrations(newRegs);
    localStorage.setItem('wvsu_registrations', JSON.stringify(newRegs));
  };

  const addEvent = (event: Omit<Event, 'id'>) => {
    const newEvent = { ...event, id: `evt-${Date.now()}` } as Event;
    saveEvents([...events, newEvent]);
    return newEvent;
  };

  const updateEvent = (event: Event) => {
    saveEvents(events.map(e => e.id === event.id ? event : e));
  };

  const deleteEvent = (id: string) => {
    saveEvents(events.filter(e => e.id !== id));
    saveRegistrations(registrations.filter(r => r.eventId !== id));
  };

  const addRegistration = (data: Omit<Registration, 'id' | 'attendanceStatus' | 'checkInTime' | 'registrationDate' | 'qrUsed' | 'token'>) => {
    const regId = `REG-${Math.floor(1000 + Math.random() * 9000)}`;
    const token = Math.random().toString(16).substring(2, 10);
    const newReg: Registration = {
      ...data,
      id: regId,
      attendanceStatus: 'Pending',
      checkInTime: null,
      registrationDate: new Date().toISOString(),
      qrUsed: false,
      token
    };
    
    // Check for duplicate Student ID per event
    const exists = registrations.find(r => r.studentId === data.studentId && r.eventId === data.eventId);
    if (exists) throw new Error('You are already registered for this event');

    // Check slots
    const event = events.find(e => e.id === data.eventId);
    if (!event) throw new Error('Event not found');
    const count = registrations.filter(r => r.eventId === data.eventId).length;
    if (count >= event.maxSlots) throw new Error('This event is fully booked');

    saveRegistrations([...registrations, newReg]);
    return newReg;
  };

  const updateRegistration = (reg: Registration) => {
    saveRegistrations(registrations.map(r => r.id === reg.id ? reg : r));
  };

  const deleteRegistration = (id: string) => {
    saveRegistrations(registrations.filter(r => r.id !== id));
  };

  const stats = useMemo(() => {
    const totalRegistrants = registrations.length;
    const present = registrations.filter(r => r.attendanceStatus === 'Present').length;
    const absent = registrations.filter(r => r.attendanceStatus === 'Absent').length;
    const late = registrations.filter(r => r.attendanceStatus === 'Late').length;
    const attendanceRate = totalRegistrants > 0 ? (present / totalRegistrants) * 100 : 0;

    return {
      totalEvents: events.length,
      totalRegistrants,
      presentToday: present,
      absentToday: absent,
      lateToday: late,
      attendanceRate
    };
  }, [events, registrations]);

  return {
    events,
    registrations,
    isLoaded,
    addEvent,
    updateEvent,
    deleteEvent,
    addRegistration,
    updateRegistration,
    deleteRegistration,
    stats
  };
}
