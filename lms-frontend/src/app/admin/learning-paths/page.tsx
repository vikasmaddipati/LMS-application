'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Route, Plus, Sparkles } from 'lucide-react';
import BackButton from '@/components/BackButton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminLearningPaths() {
  const { token } = useAuth();
  const [paths, setPaths] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    fetchPaths();
  }, [token]);

  const fetchPaths = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/learning-paths`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPaths(res.data);
    } catch (error) {
      console.error('Failed to fetch learning paths', error);
    } finally {
      setLoading(false);
    }
  };

  const seedDemoPath = async () => {
    setSeeding(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/learning-paths/seed-demo`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchPaths();
    } catch (error) {
      console.error('Failed to seed demo path', error);
      alert('Failed to seed. Ensure you have at least a few courses in the system first.');
    } finally {
      setSeeding(false);
    }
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
      <BackButton fallbackUrl="/admin" />
      <div className="flex justify-between items-center flex-col sm:flex-row gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Route className="w-8 h-8 text-primary" />
            Learning Paths Management
          </h1>
          <p className="text-muted-foreground mt-2">Create and manage structured curriculum tracks (like EAE).</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" onClick={seedDemoPath} disabled={seeding} className="gap-2">
            <Sparkles className="w-4 h-4 text-yellow-500" />
            {seeding ? 'Seeding...' : 'Seed Demo Path'}
          </Button>
          <Button className="gap-2"><Plus className="w-4 h-4" /> Create New Path</Button>
        </div>
      </div>

      <Card className="border-border">
        <CardContent className="p-0">
          {paths.length > 0 ? (
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Path Title</TableHead>
                  <TableHead>Included Courses</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Active Enrollments</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paths.map((path) => (
                  <TableRow key={path.id}>
                    <TableCell className="font-semibold">{path.title}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center justify-center bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded-full">
                          {path.courses?.length || 0}
                        </span>
                        <span className="text-sm text-muted-foreground truncate max-w-[200px]">
                          {path.courses?.map((c: any) => c.course.title).join(', ')}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>₹{Number(path.price).toLocaleString()}</TableCell>
                    <TableCell>{path._count?.enrollments || 0}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm">Edit</Button>
                      <Button variant="destructive" size="sm">Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Route className="w-12 h-12 mb-4 opacity-20" />
              <p className="text-lg font-medium">No Learning Paths Found</p>
              <p className="text-sm mt-1 text-center max-w-sm">You haven't created any structured learning paths yet. Click "Seed Demo Path" to generate one from your existing courses.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
