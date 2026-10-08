'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { FileText, Download, Briefcase, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import BackButton from '@/components/ui/BackButton';

export default function ResourceToolkits() {
  const { token } = useAuth();
  const [toolkits, setToolkits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    fetchToolkits();
  }, [token, selectedCategory]);

  const fetchCategories = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/resources/toolkits/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategories(res.data);
    } catch (error) {
      console.error('Failed to fetch categories', error);
    }
  };

  const fetchToolkits = async () => {
    if (!token) return;
    try {
      let url = `${process.env.NEXT_PUBLIC_API_URL}/resources/toolkits`;
      if (selectedCategory) url += `?category=${selectedCategory}`;
      
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setToolkits(res.data);
    } catch (error) {
      console.error('Failed to fetch toolkits', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (id: string, fileUrl: string) => {
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/resources/toolkits/${id}/download`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      window.open(fileUrl, '_blank');
    } catch (error) {
      console.error('Failed to register download', error);
      // Still attempt to open
      window.open(fileUrl, '_blank');
    }
  };

  return (
    <div className="space-y-6">
      <BackButton href="/student" />
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Business Toolkits</h1>
        <p className="text-muted-foreground mt-2">Download frameworks, templates, and actionable business strategies.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        <Badge 
          variant={selectedCategory === null ? 'default' : 'outline'}
          className="cursor-pointer"
          onClick={() => setSelectedCategory(null)}
        >
          All Resources
        </Badge>
        {categories.map((cat: string) => (
          <Badge 
            key={cat}
            variant={selectedCategory === cat ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </Badge>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <div key={i} className="h-48 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {toolkits.map((toolkit: any) => (
            <Card key={toolkit.id} className="border-border hover:border-primary/50 transition-colors flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  {toolkit.isPremium && <Badge variant="secondary" className="gap-1 bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Lock className="w-3 h-3"/> Premium</Badge>}
                </div>
                <CardTitle className="text-xl line-clamp-1">{toolkit.title}</CardTitle>
                <CardDescription className="line-clamp-2 mt-2">{toolkit.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="px-2 py-1 bg-secondary rounded-md">{toolkit.category}</span>
                  <span className="flex items-center gap-1"><Download className="w-3 h-3" /> {toolkit.downloads}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  variant={toolkit.isPremium ? 'default' : 'outline'} 
                  className="w-full gap-2"
                  onClick={() => handleDownload(toolkit.id, toolkit.fileUrl)}
                >
                  <Download className="w-4 h-4" /> {toolkit.isPremium ? 'Unlock & Download' : 'Download Now'}
                </Button>
              </CardFooter>
            </Card>
          ))}
          
          {toolkits.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No business toolkits found in this category.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
