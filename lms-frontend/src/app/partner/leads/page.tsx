'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { Phone, Mail, Clock, MoreVertical, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function PartnerLeads() {
  const { token } = useAuth();
  const [leadGroups, setLeadGroups] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeads();
  }, [token]);

  const fetchLeads = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/crm/partner/leads`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeadGroups(res.data);
    } catch (error) {
      console.error('Failed to fetch leads', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { id: 'NEW', title: 'New Leads', color: 'border-blue-500' },
    { id: 'CONTACTED', title: 'Contacted', color: 'border-yellow-500' },
    { id: 'DEMO_SCHEDULED', title: 'In Discussion', color: 'border-purple-500' },
    { id: 'CONVERTED', title: 'Won', color: 'border-green-500' },
  ];

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 h-full flex flex-col overflow-hidden">
      <div className="flex justify-between items-center flex-shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lead Pipeline</h1>
          <p className="text-muted-foreground mt-2">Manage your prospects and track conversions.</p>
        </div>
        <Button className="gap-2"><Plus className="w-4 h-4" /> Add New Lead</Button>
      </div>

      <div className="flex-grow overflow-x-auto pb-4">
        <div className="flex gap-6 h-full min-w-max pb-2">
          {columns.map(col => (
            <div key={col.id} className="w-80 flex flex-col bg-muted/30 rounded-xl">
              <div className={`p-4 border-t-4 ${col.color} bg-card rounded-t-xl shadow-sm flex justify-between items-center`}>
                <h3 className="font-semibold">{col.title}</h3>
                <Badge variant="secondary">{leadGroups?.[col.id]?.length || 0}</Badge>
              </div>
              
              <div className="flex-1 p-3 space-y-3 overflow-y-auto">
                {leadGroups?.[col.id]?.map((lead: any) => (
                  <Card key={lead.id} className="cursor-pointer hover:border-primary/50 transition-colors shadow-sm">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="font-medium">{lead.name}</div>
                        <button className="text-muted-foreground hover:text-foreground"><MoreVertical className="w-4 h-4" /></button>
                      </div>
                      
                      <div className="text-xs text-muted-foreground space-y-1">
                        {lead.email && <div className="flex items-center gap-1.5"><Mail className="w-3 h-3" /> <span className="truncate">{lead.email}</span></div>}
                        {lead.phone && <div className="flex items-center gap-1.5"><Phone className="w-3 h-3" /> {lead.phone}</div>}
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t text-xs">
                        <span className="font-medium text-primary line-clamp-1 flex-1 pr-2">{lead.courseInterest || 'General Inquiry'}</span>
                        <div className="flex items-center gap-1 text-muted-foreground whitespace-nowrap">
                          <Clock className="w-3 h-3" /> {new Date(lead.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {(!leadGroups?.[col.id] || leadGroups[col.id].length === 0) && (
                  <div className="text-center p-4 text-sm text-muted-foreground border-2 border-dashed rounded-lg">
                    No leads in this stage
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
