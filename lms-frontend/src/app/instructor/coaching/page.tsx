'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { Calendar, Clock, Video, Plus, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import BackButton from '@/components/BackButton';

export default function CoachingDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [mySlots, setMySlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bookingsRes, slotsRes] = await Promise.all([
        api.get('/mentorship/instructor-bookings').catch(() => ({ data: [] })),
        api.get('/mentorship/my-slots').catch(() => ({ data: [] }))
      ]);

      setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : []);
      setMySlots(Array.isArray(slotsRes.data) ? slotsRes.data : []);
    } catch (error) {
      console.error('Failed to fetch mentorship data', error);
    } finally {
      setLoading(false);
    }
  };

  const createSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startTime || !endTime) {
      setMessage({ type: 'error', text: 'Please specify both start time and end time.' });
      return;
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      setMessage({ type: 'error', text: 'Invalid date/time format.' });
      return;
    }

    if (end <= start) {
      setMessage({ type: 'error', text: 'End time must be after start time.' });
      return;
    }

    try {
      setSubmitting(true);
      setMessage(null);

      await api.post('/mentorship/slots', {
        startTime: start.toISOString(),
        endTime: end.toISOString()
      });

      setMessage({ type: 'success', text: 'Coaching availability slot successfully created and saved to database!' });
      setStartTime('');
      setEndTime('');
      await fetchData();
    } catch (error: any) {
      console.error('Failed to create slot', error);
      const errText = error.response?.data?.message || 'Failed to create slot. Please check date/time inputs.';
      setMessage({ type: 'error', text: Array.isArray(errText) ? errText.join(', ') : errText });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      <BackButton href="/instructor" />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">1-on-1 Coaching</h1>
          <p className="text-muted-foreground mt-1 text-sm">Manage your mentorship sessions, availability slots, and student bookings.</p>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 border ${
          message.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
            : 'bg-red-50 text-red-800 border-red-200'
        }`}>
          {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Availability Creation */}
        <div className="space-y-6 md:col-span-1">
          <Card className="border-primary/20 shadow-sm h-fit">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 font-bold">
                <Plus className="w-5 h-5 text-indigo-600" />
                Add Availability Slot
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={createSlot} className="space-y-4 text-xs">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Session Start Time</label>
                  <Input 
                    type="datetime-local" 
                    value={startTime} 
                    onChange={(e) => setStartTime(e.target.value)} 
                    required
                    className="font-medium text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Session End Time</label>
                  <Input 
                    type="datetime-local" 
                    value={endTime} 
                    onChange={(e) => setEndTime(e.target.value)} 
                    required
                    className="font-medium text-xs"
                  />
                </div>
                <Button 
                  type="submit" 
                  disabled={submitting} 
                  className="w-full bg-indigo-600 hover:bg-indigo-500 font-bold text-xs"
                >
                  {submitting ? 'Creating Slot in Database...' : 'Create Availability Slot'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Active Open Slots */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-600" />
                Your Open Slots ({mySlots.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mySlots.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">No open slots created yet.</p>
              ) : (
                mySlots.slice(0, 5).map((s) => (
                  <div key={s.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl text-xs flex justify-between items-center border border-gray-100 dark:border-gray-700">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">
                        {new Date(s.startTime).toLocaleDateString()}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(s.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      s.isBooked ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {s.isBooked ? 'BOOKED' : 'OPEN'}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Booked Sessions */}
        <Card className="md:col-span-2 border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 font-bold">
              <Calendar className="w-5 h-5 text-indigo-600" />
              Booked Student Sessions ({bookings.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="animate-pulse flex flex-col gap-4">
                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-muted rounded-md" />)}
              </div>
            ) : bookings.length > 0 ? (
              <div className="space-y-4">
                {bookings.map((booking: any) => (
                  <div key={booking.id} className="flex justify-between items-center p-4 border rounded-2xl bg-card hover:border-primary/50 transition-colors shadow-sm">
                    <div>
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white">
                        {booking.student ? `${booking.student.firstName} ${booking.student.lastName || ''}`.trim() : 'Enrolled Student'}
                      </h4>
                      <p className="text-xs text-gray-500">{booking.student?.email || 'student@domain.com'}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1 font-bold text-indigo-600">
                          <Clock className="w-3.5 h-3.5" /> 
                          {new Date(booking.slot?.startTime || booking.createdAt).toLocaleString()}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                          {booking.status}
                        </span>
                      </div>
                      {booking.studentNotes && (
                        <p className="text-xs mt-2 text-muted-foreground italic bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                          Student Goal: "{booking.studentNotes}"
                        </p>
                      )}
                    </div>
                    {booking.meetingUrl && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="gap-2 border-indigo-500/50 text-indigo-600 hover:bg-indigo-50 font-bold text-xs" 
                        onClick={() => window.open(booking.meetingUrl, '_blank')}
                      >
                        <Video className="w-4 h-4" /> Join Room
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-bold text-sm">No booked coaching sessions yet.</p>
                <p className="text-xs text-gray-400 mt-1">Once students book your open availability slots, their sessions will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
