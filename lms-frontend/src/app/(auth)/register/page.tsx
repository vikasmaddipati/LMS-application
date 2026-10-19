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
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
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
        tenantId: 'global-university' 
      } as any);
      
      const role = userData?.userRole || userData?.role || activeTab.toUpperCase();

      let targetPath = '/student';
      if (role === 'SUPER_ADMIN') targetPath = '/super-admin';
      else if (role === 'ADMIN') targetPath = '/admin';
      else if (role === 'INSTRUCTOR' || role === 'TEACHER') targetPath = '/instructor';
      else if (role === 'PARENT') targetPath = '/parent';
      else if (role === 'PARTNER') targetPath = '/partner/dashboard';

      router.replace(targetPath);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Registration failed. Please try again.');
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
    <div className="w-full max-w-lg mx-auto py-8 px-4">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Create an account</h2>
        <p className="text-gray-500 mt-2">Join our enterprise learning platform today</p>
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
            <Card className="border border-slate-800 shadow-2xl bg-slate-900/90 text-white rounded-2xl p-6">
              <CardHeader className="px-0 pt-0">
                <CardTitle className="capitalize text-2xl font-bold">{activeTab} Registration</CardTitle>
                <CardDescription className="text-slate-400">
                  Enter your details to create a new {activeTab} account.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleRegister}>
                <CardContent className="space-y-4 px-0">
                  {errorMsg && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm font-medium">
                      {errorMsg}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="firstName" className="font-semibold text-slate-300 text-xs">First Name</Label>
                      <Input id="firstName" name="firstName" placeholder="John" required className="h-11 bg-slate-950/50 border-slate-800 rounded-lg text-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="lastName" className="font-semibold text-slate-300 text-xs">Last Name</Label>
                      <Input id="lastName" name="lastName" placeholder="Doe" required className="h-11 bg-slate-950/50 border-slate-800 rounded-lg text-white" />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="font-semibold text-slate-300 text-xs">Email Address</Label>
                    <Input id="email" name="email" type="email" placeholder="john@example.com" required className="h-11 bg-slate-950/50 border-slate-800 rounded-lg text-white" />
                  </div>
                  
                  <div className="space-y-1.5">
                    <Label htmlFor="password" className="font-semibold text-slate-300 text-xs">Password</Label>
                    <Input id="password" name="password" type="password" placeholder="••••••••" required className="h-11 bg-slate-950/50 border-slate-800 rounded-lg text-white" />
                  </div>
                </CardContent>

                <CardFooter className="flex flex-col space-y-4 px-0 pt-6 pb-0">
                  <Button type="submit" className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-md font-bold text-base transition-colors" disabled={isLoading}>
                    {isLoading ? "Creating account..." : "Create Account"}
                  </Button>
                  <div className="text-center text-sm font-medium text-slate-400">
                    Already have an account?{" "}
                    <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">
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
