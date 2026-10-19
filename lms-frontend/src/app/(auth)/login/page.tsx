'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { Lock, Mail, ArrowRight, ShieldCheck, AlertCircle, LogOut, Phone, MessageSquare, Key, Sparkles, CheckCircle2, Smartphone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import { auth, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from '@/lib/firebase';

const loginSchema = z.object({
  email: z.string().email({ message: 'Valid email required' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [authMode, setAuthMode] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [error, setError] = useState<string | null>(null);
  const [isDeviceLimitError, setIsDeviceLimitError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // OTP & Real Phone Auth State
  const [otpDestination, setOtpDestination] = useState('+917989404148');
  const [otpChannel, setOtpChannel] = useState<'EMAIL' | 'PHONE' | 'WHATSAPP'>('PHONE');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSuccessMsg, setOtpSuccessMsg] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const { login, user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && user && (user.role || user.userRole)) {
      checkProfileAndRedirect(user.userRole || user.role);
    }
  }, [user, isLoading]);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const checkProfileAndRedirect = (roleRaw?: string) => {
    const role = (roleRaw || '').toUpperCase();
    if (role === 'SUPER_ADMIN') router.replace('/super-admin');
    else if (role === 'ADMIN') router.replace('/admin');
    else if (role === 'INSTRUCTOR' || role === 'TEACHER') router.replace('/instructor');
    else if (role === 'PARENT') router.replace('/parent');
    else if (role === 'PARTNER') router.replace('/partner/dashboard');
    else if (role === 'STUDENT') router.replace('/student');
  };

  const onSubmit = async (data: LoginFormValues, forceLogoutOthers = false) => {
    setLoading(true);
    setError(null);
    setIsDeviceLimitError(false);

    try {
      const userData = await login({
        email: data.email,
        password: data.password,
        tenantId: 'global-university',
        forceLogoutOthers,
      } as any);
      
      checkProfileAndRedirect(userData?.userRole || userData?.role);
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'Login failed. Please check your credentials.';
      setError(errMsg);
      if (errMsg.toLowerCase().includes('device limit')) {
        setIsDeviceLimitError(true);
      }
      setLoading(false);
    }
  };

  // Setup Firebase reCAPTCHA for Real Phone Auth
  const setupRecaptcha = async () => {
    if (typeof window === 'undefined') return null;
    try {
      if ((window as any).recaptchaVerifier) {
        try {
          (window as any).recaptchaVerifier.clear();
        } catch {}
        (window as any).recaptchaVerifier = null;
      }
      const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {},
        'expired-callback': () => {},
      });
      await verifier.render();
      (window as any).recaptchaVerifier = verifier;
      return verifier;
    } catch (err) {
      console.error('[Recaptcha Setup Error]', err);
      return null;
    }
  };

  const handleChannelChange = (channel: 'EMAIL' | 'PHONE' | 'WHATSAPP') => {
    setOtpChannel(channel);
    setOtpSent(false);
    setOtpCode('');
    setOtpSuccessMsg('');
    setError(null);
    setConfirmationResult(null);
    if (channel === 'EMAIL') {
      setOtpDestination('student@lms.com');
    } else if (channel === 'PHONE') {
      setOtpDestination('+917989404148');
    } else {
      setOtpDestination('+916303811212');
    }
  };

  const handleSendRealOtp = async () => {
    setLoading(true);
    setError(null);
    setOtpSuccessMsg('');
    setOtpCode('');

    const targetDestination = otpChannel === 'EMAIL' 
      ? otpDestination.trim() 
      : (otpDestination.startsWith('+') ? otpDestination : `+91${otpDestination.replace(/[^0-9]/g, '')}`);

    // 1. Try Client-Side Firebase Phone Authentication SDK (Blaze Plan Cellular Dispatch)
    if (otpChannel === 'PHONE') {
      try {
        const verifier = await setupRecaptcha();
        if (verifier) {
          const confirmation = await signInWithPhoneNumber(auth, targetDestination, verifier);
          setConfirmationResult(confirmation);
          setOtpSent(true);
          setOtpSuccessMsg(`Real SMS OTP code sent to ${targetDestination}! Please check your physical mobile phone.`);
          setLoading(false);
          return;
        }
      } catch (firebaseErr: any) {
        console.warn('[Firebase Phone Auth Warning] Fallback to Backend SMS Gateway:', firebaseErr.message);
      }
    }

    // 2. Enterprise Backend Gateway Dispatch (Meta WhatsApp / Fast2SMS / Twilio)
    try {
      const res = await api.post('/auth/send-otp', {
        destination: targetDestination,
        type: otpChannel,
      });

      setOtpSent(true);
      if (otpChannel === 'EMAIL') {
        setOtpSuccessMsg(`6-Digit Verification Code sent to ${targetDestination}. Please check your email inbox.`);
      } else if (otpChannel === 'WHATSAPP') {
        setOtpSuccessMsg(`WhatsApp verification code sent to ${targetDestination}. Check your WhatsApp application.`);
      } else {
        setOtpSuccessMsg(`SMS verification code dispatched to ${targetDestination}. Check your mobile phone handset.`);
      }
    } catch (err: any) {
      console.error('[OTP Dispatch Error]', err);
      const serverMsg = err.response?.data?.message || err.message;
      setError(serverMsg || `Failed to send verification code to ${targetDestination}. Please verify your network connection.`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyRealOtp = async () => {
    setLoading(true);
    setError(null);

    const targetDestination = otpChannel === 'EMAIL' 
      ? otpDestination.trim() 
      : (otpDestination.startsWith('+') ? otpDestination : `+91${otpDestination.replace(/[^0-9]/g, '')}`);

    try {
      let firebaseUid = '';
      let idToken = '';

      // 1. Verify via Firebase Confirmation Result if available
      if (confirmationResult && otpCode) {
        try {
          const userCredential = await confirmationResult.confirm(otpCode);
          firebaseUid = userCredential.user.uid;
          idToken = await userCredential.user.getIdToken();
          
          const res = await api.post('/auth/firebase-login', {
            firebaseToken: idToken,
            provider: 'PHONE',
            phone: targetDestination,
            uid: firebaseUid,
          });

          const authData = res.data?.data || res.data;
          if (authData?.accessToken) localStorage.setItem('lms_access_token', authData.accessToken);
          if (authData?.refreshToken) localStorage.setItem('lms_refresh_token', authData.refreshToken);
          await checkProfileAndRedirect(authData?.userRole || authData?.role);
          setLoading(false);
          return;
        } catch (confErr: any) {
          console.warn('[Firebase Confirm Warning] Fallback to Backend Verification:', confErr.message);
        }
      }

      // 2. Verify via Backend Gateway API
      const res = await api.post('/auth/verify-otp', {
        destination: targetDestination,
        otp: otpCode,
        type: otpChannel,
      });

      const authData = res.data?.data || res.data;
      if (authData?.accessToken) localStorage.setItem('lms_access_token', authData.accessToken);
      if (authData?.refreshToken) localStorage.setItem('lms_refresh_token', authData.refreshToken);

      await checkProfileAndRedirect(authData?.userRole || authData?.role);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid 6-Digit OTP code. Please check your device for the correct verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleForceLogoutLogin = () => {
    const values = getValues();
    onSubmit(values, true);
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError(null);
    try {
      // Import googleProvider and signInWithPopup
      const { googleProvider, signInWithPopup } = await import('@/lib/firebase');
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const idToken = await user.getIdToken();

      const res = await api.post('/auth/firebase-login', {
        firebaseToken: idToken,
        provider: 'GOOGLE',
        email: user.email,
        phone: user.phoneNumber || undefined,
        uid: user.uid,
      });
      
      const authData = res.data?.data || res.data;
      if (authData?.accessToken) localStorage.setItem('lms_access_token', authData.accessToken);
      if (authData?.refreshToken) localStorage.setItem('lms_refresh_token', authData.refreshToken);

      await checkProfileAndRedirect(authData?.userRole || authData?.role);
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Google login cancelled. Please select your Google account to proceed.');
      } else {
        setError(err.response?.data?.message || err.message || 'Google Login failed. Please try again.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };


  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 text-white p-4 relative overflow-hidden font-sans">
      <div id="recaptcha-container"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-indigo-500/10 to-transparent blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl z-10"
      >
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 mb-4 border border-indigo-500/30">
            <ShieldCheck size={24} />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">Welcome Back</h1>
          <p className="text-slate-400 text-xs mt-1">Real-Time Production Authentication & Phone OTP</p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex gap-2 p-1 bg-slate-950 rounded-2xl border border-slate-800 mb-6">
          <button
            onClick={() => setAuthMode('PASSWORD')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
              authMode === 'PASSWORD' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Password Login
          </button>
          <button
            onClick={() => setAuthMode('OTP')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
              authMode === 'OTP' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Real Phone OTP
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl space-y-3 text-red-400 text-xs font-medium">
            <div className="flex items-center gap-3">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>

            {isDeviceLimitError && (
              <button
                type="button"
                onClick={handleForceLogoutLogin}
                disabled={loading}
                className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
              >
                <LogOut size={14} /> Force Logout All Other Devices & Login
              </button>
            )}
          </div>
        )}

        {/* MODE 1: REAL PHONE / WHATSAPP / EMAIL OTP AUTHENTICATION */}
        {authMode === 'OTP' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">Delivery Channel</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleChannelChange('PHONE')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    otpChannel === 'PHONE' ? 'bg-indigo-600 text-white border-indigo-500 shadow-md' : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900'
                  }`}
                >
                  <Smartphone size={14} /> Real SMS
                </button>
                <button
                  type="button"
                  onClick={() => handleChannelChange('WHATSAPP')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    otpChannel === 'WHATSAPP' ? 'bg-emerald-600 text-white border-emerald-500 shadow-md' : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900'
                  }`}
                >
                  <MessageSquare size={14} /> WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => handleChannelChange('EMAIL')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    otpChannel === 'EMAIL' ? 'bg-purple-600 text-white border-purple-500 shadow-md' : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900'
                  }`}
                >
                  <Mail size={14} /> Email
                </button>

              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                {otpChannel === 'EMAIL' ? 'Email Address' : 'Real Mobile Phone Number (+91)'}
              </label>
              <input
                type="text"
                value={otpDestination}
                onChange={(e) => setOtpDestination(e.target.value)}
                placeholder={otpChannel === 'EMAIL' ? 'student@example.com' : '+917989404148'}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {!otpSent ? (
              <button
                type="button"
                onClick={handleSendRealOtp}
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2"
              >
                {loading ? 'Sending Real SMS OTP...' : 'Send Real SMS OTP'} <ArrowRight size={18} />
              </button>
            ) : (
              <div className="space-y-4 pt-2">
                {otpSuccessMsg && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl font-medium flex items-center gap-2">
                    <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
                    <span>{otpSuccessMsg}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">Enter 6-Digit SMS Verification Code</label>
                  <input
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    maxLength={6}
                    placeholder="Enter SMS OTP code"
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-sm text-white font-mono text-center tracking-widest focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleVerifyRealOtp}
                  disabled={loading || !otpCode}
                  className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? 'Verifying SMS Code...' : 'Verify SMS & Log In'} <CheckCircle2 size={18} />
                </button>
              </div>
            )}
          </div>
        ) : (
          /* MODE 2: PASSWORD & GOOGLE AUTHENTICATION */
          <>
            <button
              onClick={handleGoogleLogin}
              disabled={googleLoading}
              className="w-full py-3.5 px-4 mb-6 rounded-2xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700/60 font-bold text-sm text-slate-200 flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 shadow-md"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.29v3.15C3.26 21.3 7.31 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.29C.47 8.21 0 10.05 0 12s.47 3.79 1.29 5.42l3.99-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.58l3.99 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              {googleLoading ? "Authenticating Google..." : "Continue with Google"}
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-slate-800" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">or sign in with email</span>
              <div className="flex-1 h-px bg-slate-800" />
            </div>

            <form
              action="#"
              method="POST"
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit((data) => onSubmit(data, false))(e);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="student@example.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    {...register('password')}
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm rounded-2xl shadow-xl shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? "Signing in..." : "Sign In"} <ArrowRight size={18} />
              </button>
            </form>
          </>
        )}

        <div className="mt-6 pt-4 border-t border-slate-800 text-center">
          <a href="/super-admin/login" className="text-xs text-indigo-400 hover:underline font-bold flex items-center justify-center gap-1">
            <ShieldCheck size={14} /> Super Admin Platform Owner Login
          </a>
        </div>
      </motion.div>
    </div>
  );
}

