'use client';

import { useState } from 'react';
import axios from 'axios';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/context/AuthContext';
import { Mail, MessageSquare, Share2, Copy, CheckCircle2, Sparkles } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import BackButton from '@/components/ui/BackButton';

export default function MarketingTools() {
  const { token } = useAuth();
  const [toolType, setToolType] = useState('EMAIL');
  const [brandName, setBrandName] = useState('');
  const [focusArea, setFocusArea] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const generateContent = async () => {
    if (!brandName || !focusArea || !token) return;
    setLoading(true);
    setResult('');
    setCopied(false);

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/ai/marketing-content`, {
        toolType,
        context: { brandName, focusArea }
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(res.data.output);
    } catch (error: any) {
      console.error('Failed to generate content', error);
      const msg = error.response?.data?.message || 'AI service is currently not configured or unavailable.';
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <BackButton href="/student" />
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="w-8 h-8 text-primary" />
          Marketing Content Generator
        </h1>
        <p className="text-muted-foreground mt-2">Generate professional emails, social media posts, and WhatsApp messages instantly.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Content Setup</CardTitle>
            <CardDescription>Provide details about your business and goals.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Tool Type</label>
              <Select value={toolType} onValueChange={(val) => setToolType(val || 'EMAIL')}>
                <SelectTrigger>
                  <SelectValue placeholder="Select content type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EMAIL">
                    <div className="flex items-center gap-2"><Mail className="w-4 h-4" /> Professional Email</div>
                  </SelectItem>
                  <SelectItem value="SOCIAL">
                    <div className="flex items-center gap-2"><Share2 className="w-4 h-4" /> Social Media Post</div>
                  </SelectItem>
                  <SelectItem value="WHATSAPP">
                    <div className="flex items-center gap-2"><MessageSquare className="w-4 h-4" /> WhatsApp Message</div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Brand / Business Name</label>
              <Input 
                placeholder="e.g. Acme Corp" 
                value={brandName} 
                onChange={(e) => setBrandName(e.target.value)} 
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Focus Area / Product</label>
              <Input 
                placeholder="e.g. Digital Marketing Services" 
                value={focusArea} 
                onChange={(e) => setFocusArea(e.target.value)} 
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={generateContent} disabled={loading || !brandName || !focusArea} className="w-full gap-2">
              <Sparkles className="w-4 h-4" /> {loading ? 'Generating...' : 'Generate Content'}
            </Button>
          </CardFooter>
        </Card>

        <Card className="border-primary/20 shadow-sm flex flex-col">
          <CardHeader>
            <CardTitle>Generated Result</CardTitle>
          </CardHeader>
          <CardContent className="flex-grow">
            {loading ? (
              <div className="h-full min-h-[200px] flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : result ? (
              <Textarea 
                readOnly 
                value={result} 
                className="h-full min-h-[250px] resize-none bg-muted"
              />
            ) : (
              <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-muted-foreground bg-muted/50 rounded-md border border-dashed">
                <Sparkles className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-sm">Your generated content will appear here.</p>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button 
              variant="outline" 
              className="w-full gap-2" 
              onClick={copyToClipboard}
              disabled={!result}
            >
              {copied ? <><CheckCircle2 className="w-4 h-4 text-green-500" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy to Clipboard</>}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
