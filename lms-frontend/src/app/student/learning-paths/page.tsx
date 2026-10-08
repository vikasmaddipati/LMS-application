'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Route, PlayCircle, BookOpen, Layers, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import BackButton from '@/components/ui/BackButton';

export default function StudentLearningPaths() {
  const { token } = useAuth();
  const [paths, setPaths] = useState<any[]>([]);
  const [myEnrollments, setMyEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    if (!token) return;
    try {
      const [pathsRes, enrollmentsRes] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/learning-paths`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/learning-paths/my-enrollments`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setPaths(pathsRes.data);
      setMyEnrollments(enrollmentsRes.data);
    } catch (error) {
      console.error('Failed to fetch learning paths', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (pathId: string) => {
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/learning-paths/${pathId}/enroll`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Failed to enroll', error);
      alert('Failed to enroll in learning path');
    }
  };

  const isEnrolled = (pathId: string) => {
    return myEnrollments.some(e => e.learningPathId === pathId);
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BackButton label="Back to Dashboard" fallbackUrl="/student" />

      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Route className="w-8 h-8 text-primary" />
          Structured Learning Paths
        </h1>
        <p className="text-muted-foreground mt-2">Master complex subjects with our guided, step-by-step curriculum tracks.</p>
      </div>

      {paths.length === 0 ? (
        <Card className="border-dashed bg-muted/50">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Route className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
            <p className="text-muted-foreground font-medium">No learning paths available yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {paths.map((path) => (
            <Card key={path.id} className="overflow-hidden flex flex-col hover:border-primary/50 transition-colors shadow-sm">
              {path.thumbnailUrl && (
                <div className="w-full h-48 relative bg-muted">
                  <Image src={path.thumbnailUrl} alt={path.title} fill className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <Badge className="bg-primary hover:bg-primary mb-2">Premium Track</Badge>
                    <h2 className="text-2xl font-bold line-clamp-2">{path.title}</h2>
                  </div>
                </div>
              )}
              
              <CardContent className="p-6 flex-grow">
                {!path.thumbnailUrl && <h2 className="text-xl font-bold mb-2">{path.title}</h2>}
                <p className="text-muted-foreground text-sm mb-6 line-clamp-3">{path.description}</p>
                
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2 text-sm uppercase tracking-wider text-muted-foreground">
                    <Layers className="w-4 h-4" /> Curriculum ({path.courses?.length || 0} Courses)
                  </h3>
                  
                  <div className="space-y-3 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                    {path.courses?.map((pc: any, idx: number) => (
                      <div key={pc.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-200 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                          {idx + 1}
                        </div>
                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border border-slate-200 bg-white shadow-sm">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-bold text-slate-900 text-sm">{pc.course.title}</h4>
                          </div>
                          <div className="text-xs text-slate-500 line-clamp-1">{pc.course.description || 'Core module'}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="bg-muted/30 p-6 border-t flex items-center justify-between">
                <div className="font-bold text-lg">
                  {path.price > 0 ? `₹${Number(path.price).toLocaleString()}` : 'Free'}
                </div>
                {isEnrolled(path.id) ? (
                  <Button variant="outline" className="gap-2 bg-green-50 text-green-700 border-green-200 hover:bg-green-100 hover:text-green-800">
                    <CheckCircle2 className="w-4 h-4" /> Enrolled - Continue
                  </Button>
                ) : (
                  <Button onClick={() => handleEnroll(path.id)} className="gap-2 shadow-md">
                    <PlayCircle className="w-4 h-4" /> Start Learning Path
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
