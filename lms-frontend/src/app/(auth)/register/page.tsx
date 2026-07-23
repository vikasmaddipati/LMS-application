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

export default function RegisterPage() {
  const [activeTab, setActiveTab] = useState("student");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const { register } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    const form = e.target as HTMLFormElement;
    const firstName = (form.elements.namedItem('firstName') as HTMLInputElement).value;
    const lastName = (form.elements.namedItem('lastName') as HTMLInputElement).value;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    const password = (form.elements.namedItem('password') as HTMLInputElement).value;

    try {
      const userData = await register({ 
        firstName, 
        lastName, 
        email, 
        password,
        role: activeTab.toUpperCase(),
        tenantId: 'default' 
      });
      
      // Navigate based on their actual role in the database
      if (userData?.role === 'SUPERADMIN') window.location.href = '/tenant-management';
      else if (userData?.role === 'ADMIN') window.location.href = '/admin';
      else if (userData?.role === 'INSTRUCTOR') window.location.href = '/instructor';
      else if (userData?.role === 'PARENT') window.location.href = '/parent';
      else window.location.href = '/student';
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Registration failed. Please try again.');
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
        <h2 className="text-3xl font-bold tracking-tight">Create an account</h2>
        <p className="text-muted-foreground mt-2">Join our learning ecosystem today</p>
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
                <CardTitle className="capitalize text-2xl font-bold">{activeTab} Registration</CardTitle>
                <CardDescription>
                  Enter your details to create a new {activeTab} account.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleRegister}>
                <CardContent className="space-y-4">
                  {errorMsg && (
                    <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-md text-sm font-medium">
                      {errorMsg}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName" className="font-semibold text-slate-700 dark:text-slate-300">First Name</Label>
                      <Input id="firstName" placeholder="John" required className="h-11 rounded-lg" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName" className="font-semibold text-slate-700 dark:text-slate-300">Last Name</Label>
                      <Input id="lastName" placeholder="Doe" required className="h-11 rounded-lg" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email" className="font-semibold text-slate-700 dark:text-slate-300">Email Address</Label>
                    <Input id="email" type="email" placeholder="john@example.com" required className="h-11 rounded-lg" />
                  </div>
                  
                  {activeTab === "instructor" && (
                    <div className="space-y-2">
                      <Label htmlFor="department" className="font-semibold text-slate-700 dark:text-slate-300">Department / Specialization</Label>
                      <Input id="department" placeholder="E.g. Mathematics" required className="h-11 rounded-lg" />
                    </div>
                  )}

                  {activeTab === "student" && (
                    <div className="space-y-2">
                      <Label htmlFor="enrollmentId" className="font-semibold text-slate-700 dark:text-slate-300">Enrollment ID (Optional)</Label>
                      <Input id="enrollmentId" placeholder="LMS-2026-..." className="h-11 rounded-lg" />
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="password" className="font-semibold text-slate-700 dark:text-slate-300">Password</Label>
                    <Input id="password" type="password" placeholder="••••••••" required className="h-11 rounded-lg" />
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4 pb-8">
                  <Button type="submit" className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-md font-bold text-base transition-colors" disabled={isLoading}>
                    {isLoading ? "Creating account..." : "Create account"}
                  </Button>
                  <div className="text-center text-sm font-medium text-slate-600 dark:text-slate-400">
                    Already have an account?{" "}
                    <Link href="/login" className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-bold transition-colors">
                      Sign in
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
