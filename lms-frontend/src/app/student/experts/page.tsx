'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { UserCheck, Star, Clock } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import BackButton from '@/components/ui/BackButton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function ExpertDirectory() {
  const { user } = useAuth();
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExpert, setSelectedExpert] = useState<any>(null);
  const [slots, setSlots] = useState([]);

  useEffect(() => {
    fetchExperts();
  }, []);

  const [bookingStatus, setBookingStatus] = useState<string | null>(null);

  const fetchExperts = async () => {
    try {
      const res = await api.get('/mentorship/experts');
      setExperts(res.data);
    } catch (error) {
      console.error('Failed to fetch experts', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSlots = async (expertId: string) => {
    try {
      const res = await api.get(`/mentorship/experts/${expertId}/slots`);
      setSlots(res.data);
    } catch (error) {
      console.error('Failed to fetch slots', error);
    }
  };

  const bookSlot = async (slotId: string) => {
    try {
      setBookingStatus(null);
      await api.post(`/mentorship/book/${slotId}`, {});
      setBookingStatus('Session booked successfully!');
      if (selectedExpert) fetchSlots(selectedExpert.userId || selectedExpert.id);
    } catch (error: any) {
      console.error('Failed to book slot', error);
      const msg = error.response?.data?.message || 'Booking failed.';
      setBookingStatus(Array.isArray(msg) ? msg.join(', ') : msg);
    }
  };

  return (
    <div className="space-y-6">
      <BackButton href="/student" />
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Expert Directory</h1>
        <p className="text-muted-foreground mt-2">Book 1-on-1 coaching sessions with industry leaders and billionaire professors.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <div key={i} className="h-48 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {experts.map((expert: any) => (
            <Card key={expert.id} className="border-border hover:border-primary/50 transition-colors">
              <CardHeader className="flex flex-row items-center gap-4">
                <Avatar className="w-14 h-14 border-2 border-primary">
                  <AvatarImage src={expert.user.avatarUrl} />
                  <AvatarFallback>{expert.user.firstName[0]}{expert.user.lastName?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-lg">{expert.user.firstName} {expert.user.lastName}</CardTitle>
                  <CardDescription className="text-sm font-medium text-primary mt-1">
                    {expert.headline || "Business Strategy Expert"}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-4 text-sm">
                  <span className="flex items-center gap-1 font-semibold text-yellow-600"><Star className="w-4 h-4 fill-yellow-600" /> {expert.rating || "5.0"} ({expert.reviewCount} reviews)</span>
                  <span className="font-semibold text-green-600">${expert.hourlyRate}/hr</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{expert.bio || "No bio available."}</p>
                {expert.expertiseAreas && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {expert.expertiseAreas.map((area: string) => (
                      <span key={area} className="px-2 py-1 bg-secondary text-secondary-foreground text-xs rounded-md">{area}</span>
                    ))}
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Dialog>
                  <DialogTrigger
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white font-bold text-xs h-10 px-4 hover:bg-indigo-500 transition-colors shadow-sm cursor-pointer"
                    onClick={() => {
                      setSelectedExpert(expert);
                      setBookingStatus(null);
                      fetchSlots(expert.userId || expert.id);
                    }}
                  >
                    <UserCheck className="w-4 h-4" /> Book Session
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Book a Session with {expert.user.firstName}</DialogTitle>
                      <DialogDescription>Select an available time slot for your 1-on-1 coaching.</DialogDescription>
                    </DialogHeader>
                    {bookingStatus && (
                      <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200">
                        {bookingStatus}
                      </div>
                    )}
                    <div className="space-y-4 mt-4">
                      {slots.length > 0 ? (
                        slots.map((slot: any) => (
                          <div key={slot.id} className="flex justify-between items-center p-3 border rounded-md hover:bg-muted">
                            <div className="flex items-center gap-3">
                              <Clock className="w-5 h-5 text-primary" />
                              <span className="font-medium text-xs">{new Date(slot.startTime).toLocaleString()}</span>
                            </div>
                            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-500 font-bold text-xs" onClick={() => bookSlot(slot.id)}>Book</Button>
                          </div>
                        ))
                      ) : (
                        <p className="text-center text-muted-foreground py-4 text-xs">No available slots at the moment.</p>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
