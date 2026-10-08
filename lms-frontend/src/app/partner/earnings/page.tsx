'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { DollarSign, FileText, CheckCircle2, Clock } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';

export default function PartnerEarnings() {
  const { token } = useAuth();
  const [commissions, setCommissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCommissions();
  }, [token]);

  const fetchCommissions = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/crm/partner/commissions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCommissions(res.data);
    } catch (error) {
      console.error('Failed to fetch commissions', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Earnings & Commissions</h1>
        <p className="text-muted-foreground mt-2">View your commission history and payment status.</p>
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg">Commission History</CardTitle>
        </CardHeader>
        <CardContent>
          {commissions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Lead Name</TableHead>
                  <TableHead>Course / Product</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {commissions.map((comm) => (
                  <TableRow key={comm.id}>
                    <TableCell className="font-medium">{new Date(comm.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>{comm.lead?.name || 'Unknown'}</TableCell>
                    <TableCell className="text-muted-foreground">{comm.lead?.courseInterest || 'N/A'}</TableCell>
                    <TableCell>
                      {comm.status === 'PAID' ? (
                        <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle2 className="w-3 h-3 mr-1"/> Paid</Badge>
                      ) : (
                        <Badge variant="outline" className="text-yellow-600 border-yellow-600"><Clock className="w-3 h-3 mr-1"/> Pending</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-semibold">₹{comm.amount.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No commissions earned yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
