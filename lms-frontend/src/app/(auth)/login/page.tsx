"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, Briefcase, Shield, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState("student");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");
    
    const form = e.target as HTMLFormElement;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    const password = (form.elements.namedItem('password') as HTMLInputElement).value;

    try {
      // Simulate tenant ID for now or leave undefined if not needed for login
      // Usually login needs tenantId in a multi-tenant system. We will pass a dummy or let the backend handle it.
      await login({ email, password, tenantId: 'default' }); // Ensure 'default' matches your default tenant slug/id
      window.location.href = `/${activeTab}`; // Redirect to dashboard based on role
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const roles = [
    { id: "student", label: "Student", icon: GraduationCap },
    { id: "instructor", label: "Teacher", icon: Briefcase },
    { id: "parent", label: "Parent", icon: Users },
    { id: "admin", label: "Admin", icon: Shield },
  ];

  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Welcome back</h2>
        <p className="text-muted-foreground mt-2">Sign in to your account to continue</p>
      </div>

      <Tabs defaultValue="student" onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-4 w-full mb-8 h-14 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
          {roles.map((role) => (
            <TabsTrigger key={role.id} value={role.id} className="flex flex-col items-center justify-center py-1.5 h-full gap-1 rounded-md data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm transition-all">
              <role.icon className="w-4 h-4" />
              <span className="text-xs hidden sm:block font-medium">{role.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="border-0 shadow-xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-2xl">
              <CardHeader>
                <CardTitle className="capitalize text-2xl font-bold">{activeTab} Login</CardTitle>
                <CardDescription>
                  Enter your credentials to access the {activeTab} portal.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleLogin}>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="font-semibold text-slate-700 dark:text-slate-300">Email or Username</Label>
                    <Input id="email" type="email" placeholder="john@example.com" required className="h-11 rounded-lg" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="font-semibold text-slate-700 dark:text-slate-300">Password</Label>
                      <Link href="/forgot-password" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">
                        Forgot password?
                      </Link>
                    </div>
                    <Input id="password" type="password" placeholder="••••••••" required className="h-11 rounded-lg" />
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4 pb-8">
                  <Button type="submit" className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-md font-bold text-base transition-colors" disabled={isLoading}>
                    {isLoading ? "Signing in..." : "Sign in"}
                  </Button>
                  <div className="text-center text-sm font-medium text-slate-600 dark:text-slate-400">
                    Don't have an account?{" "}
                    <Link href="/register" className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-bold transition-colors">
                      Create one
                    </Link>
                  </div>
                </CardFooter>
              </form>
            </Card>
          </motion.div>
        </AnimatePresence>
      </Tabs>
    </div>
  );
}
