"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert, KeyRound } from 'lucide-react';

export default function SuperAdminLoginPage() {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      window.location.href = `/tenant-management`; // Redirect to super admin dashboard
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full relative"
    >
      {/* Super Admin Glow Effect */}
      <div className="absolute -inset-1 bg-gradient-to-r from-red-500 to-purple-600 rounded-2xl blur-lg opacity-40 animate-pulse"></div>
      
      <Card className="border border-slate-800 shadow-2xl bg-slate-950 text-slate-100 rounded-2xl relative z-10 overflow-hidden">
        
        {/* Terminal Header Bar */}
        <div className="h-8 bg-slate-900 border-b border-slate-800 flex items-center px-4 gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-[10px] uppercase font-mono text-slate-500 ml-2 tracking-widest">Super_Admin_Terminal</span>
        </div>

        <CardHeader className="pt-8 pb-4 text-center">
          <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4 border border-red-500/20">
            <ShieldAlert className="w-8 h-8 text-red-500" />
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight text-white uppercase font-mono">
            System Override
          </CardTitle>
          <CardDescription className="text-slate-400 font-mono text-sm mt-2">
            WARNING: You are accessing the global multi-tenant control plane. All actions are logged.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-6 pt-4">
            <div className="space-y-2">
              <Label htmlFor="passkey" className="font-mono text-slate-300 flex items-center gap-2">
                <KeyRound className="w-4 h-4" /> Global Access Passkey
              </Label>
              <Input 
                id="passkey" 
                type="password" 
                placeholder="****************" 
                required 
                className="h-12 bg-slate-900 border-slate-800 text-red-400 font-mono tracking-[0.2em] focus-visible:ring-red-500" 
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="mfa" className="font-mono text-slate-300">
                MFA Token (Authenticator)
              </Label>
              <Input 
                id="mfa" 
                type="text" 
                placeholder="000000" 
                required 
                maxLength={6}
                className="h-12 bg-slate-900 border-slate-800 text-slate-100 font-mono tracking-widest text-center focus-visible:ring-red-500" 
              />
            </div>
          </CardContent>
          <CardFooter className="pb-8 pt-4">
            <Button 
              type="submit" 
              className="w-full h-12 bg-red-600 hover:bg-red-700 text-white font-bold uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(220,38,38,0.5)] hover:shadow-[0_0_25px_rgba(220,38,38,0.7)]" 
              disabled={isLoading}
            >
              {isLoading ? "Authenticating..." : "Initialize Session"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}
