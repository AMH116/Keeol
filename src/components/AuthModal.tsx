import React, { useState, useEffect, useRef } from 'react';
import { X, Mail, Lock, User, Phone, CheckCircle, ShieldAlert, Key, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signInWithRedirect,
  signInWithPhoneNumber, 
  RecaptchaVerifier, 
  updateProfile 
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { saveUserToFirestore, getUserFromFirestore } from '../lib/firebaseSync';
import { UserAccount } from '../types';

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: (user: { uid: string; name: string; email: string; phone: string; photo?: string; role: 'customer' | 'chef' | 'cashier' | 'manager' }) => void;
}

export default function AuthModal({ onClose, onLoginSuccess }: AuthModalProps) {
  const [authType, setAuthType] = useState<'email' | 'phone'>('email');
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Email Auth state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  // Phone Auth state
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<any>(null);

  // Common UI State
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  // Clean up recaptcha verifier on unmount
  useEffect(() => {
    return () => {
      if (recaptchaVerifierRef.current) {
        try {
          recaptchaVerifierRef.current.clear();
        } catch (e) {
          console.error('Error clearing recaptcha verifier:', e);
        }
      }
    };
  }, []);

  const syncUserAccount = async (
    uid: string,
    name: string,
    email: string,
    phone: string,
    photoURL?: string
  ): Promise<{ uid: string; name: string; email: string; phone: string; photo?: string; role: 'customer' | 'chef' | 'cashier' | 'manager' }> => {
    try {
      const existingUser = await getUserFromFirestore(uid);
      if (existingUser) {
        return existingUser;
      }
      
      let defaultRole: 'customer' | 'chef' | 'cashier' | 'manager' = 'customer';
      if (email.toLowerCase() === 'manager@keeol.com' || email.toLowerCase() === 'admin@keeol.com') {
        defaultRole = 'manager';
      }
      
      const newUser: UserAccount = {
        uid,
        name,
        email,
        phone,
        photo: photoURL || undefined,
        role: defaultRole,
        createdAt: new Date().toISOString()
      };
      
      await saveUserToFirestore(newUser);
      return newUser;
    } catch (err) {
      console.error('Error syncing user account:', err);
      return {
        uid,
        name,
        email,
        phone,
        photo: photoURL || undefined,
        role: (email.toLowerCase() === 'manager@keeol.com' || email.toLowerCase() === 'admin@keeol.com') ? 'manager' : 'customer'
      };
    }
  };


  // Set up Recaptcha Verifier
  const initRecaptcha = () => {
    try {
      if (!recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
          callback: () => {
            // reCAPTCHA solved
          },
          'expired-callback': () => {
            setError('reCAPTCHA expired. Please request the code again.');
          }
        });
      }
    } catch (err: any) {
      console.error('Recaptcha init error:', err);
      setError('Failed to initialize security verification. Please try again.');
    }
  };

  // Google Provider Sign-In
  const handleGoogleSignIn = async () => {
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      const syncedUser = await syncUserAccount(
        user.uid,
        user.displayName || user.email?.split('@')[0] || 'Gourmet Guest',
        user.email || '',
        user.phoneNumber || '',
        user.photoURL || undefined
      );

      setSuccess('Successfully signed in with Google!');
      setTimeout(() => {
        onLoginSuccess(syncedUser);
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      if (err.code === 'auth/popup-blocked' || err.message?.includes('popup-blocked') || err.message?.includes('blocked')) {
        setError("Sign-In popup was blocked. Attempting redirect sign-in...");
        try {
          await signInWithRedirect(auth, googleProvider);
        } catch (redirectErr: any) {
          console.error('Google Redirect Sign-In Error:', redirectErr);
          setError("Google Sign-In popup was blocked by the browser. Please allow popups, click 'Open in New Tab' on the top right to log in, or use Email/Password.");
        }
      } else {
        setError(err.message || 'Google Authentication failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Email / Password Form Submission
  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    if (!email || !password) {
      setError('Please fill in your email and password.');
      setIsLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        if (!name) {
          setError('Please provide your full name for sign up.');
          setIsLoading(false);
          return;
        }

        // Register new account
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Set Display Name in Firebase auth profile
        await updateProfile(user, { displayName: name });

        const syncedUser = await syncUserAccount(
          user.uid,
          name,
          email,
          '',
          undefined
        );

        setSuccess('Account created successfully! Welcome to Kee\'ol Restaurant.');
        setTimeout(() => {
          onLoginSuccess(syncedUser);
          onClose();
        }, 1200);
      } else {
        // Sign in existing account
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        const syncedUser = await syncUserAccount(
          user.uid,
          user.displayName || user.email?.split('@')[0] || 'Valued Customer',
          user.email || '',
          user.phoneNumber || '',
          user.photoURL || undefined
        );

        setSuccess('Logged in successfully!');
        setTimeout(() => {
          onLoginSuccess(syncedUser);
          onClose();
        }, 1000);
      }
    } catch (err: any) {
      console.error('Email Auth Error:', err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Invalid credentials. Please verify your email and password.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('An account already exists with this email address.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password must be at least 6 characters long.');
      } else {
        setError(err.message || 'Authentication failed. Please verify and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Phone Authentication: Send OTP code
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    if (!phoneNumber) {
      setError('Please provide a valid phone number (e.g. +15551234567).');
      setIsLoading(false);
      return;
    }

    try {
      initRecaptcha();
      const appVerifier = recaptchaVerifierRef.current;
      
      if (!appVerifier) {
        throw new Error('Verification mechanism not initialized. Please try again.');
      }

      const confirmation = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      setConfirmationResult(confirmation);
      setIsOtpSent(true);
      setSuccess('Verification code sent successfully!');
    } catch (err: any) {
      console.error('Phone Sign-In Error:', err);
      if (err.code === 'auth/invalid-phone-number') {
        setError('Invalid phone number format. Please include country code (e.g., +15551234567).');
      } else {
        setError(err.message || 'Failed to send verification code. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Phone Authentication: Confirm OTP code
  const handleConfirmOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    if (!verificationCode) {
      setError('Please enter the 6-digit verification code.');
      setIsLoading(false);
      return;
    }

    try {
      const result = await confirmationResult.confirm(verificationCode);
      const user = result.user;

      const syncedUser = await syncUserAccount(
        user.uid,
        user.displayName || `Guest ${user.phoneNumber?.slice(-4)}`,
        user.email || '',
        user.phoneNumber || '',
        user.photoURL || undefined
      );

      setSuccess('Phone number verified! Logged in successfully.');
      setTimeout(() => {
        onLoginSuccess(syncedUser);
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error('OTP confirmation error:', err);
      if (err.code === 'auth/invalid-verification-code') {
        setError('Invalid verification code. Please check and try again.');
      } else if (err.code === 'auth/code-expired') {
        setError('The verification code has expired. Please send a new code.');
      } else {
        setError(err.message || 'Failed to verify code. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      transition={{ duration: 0.2 }}
      className="fixed inset-0 bg-[#1e3f32]/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
    >
      <motion.div 
        initial={{ opacity: 0, y: 15, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
        className="bg-[#fbf9f1] border-4 border-[#1e3f32] rounded-[36px] w-full max-w-md shadow-2xl flex flex-col overflow-hidden relative text-[#1e3f32]"
        id="auth-modal"
      >
        {/* Recaptcha invisible target */}
        <div id="recaptcha-container"></div>

        {/* Header */}
        <div className="bg-[#1e3f32] p-5 text-white flex items-center justify-between border-b-4 border-[#1e3f32]">
          <div>
            <h3 className="font-display font-black text-lg text-[#f5c249] uppercase tracking-wide">
              {isSignUp ? '📝 Join Kee\'ol' : '🔑 Customer Portal'}
            </h3>
            <p className="text-[10px] font-mono text-[#fbf9f1]/60">
              {isSignUp ? 'Create your gourmet profile' : 'Log in to your account'}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-white hover:text-[#f5c249] transition-colors cursor-pointer"
            id="close-auth-btn"
          >
            <X size={20} />
          </button>
        </div>

        {/* Security Alert: Stating role restrictions */}
        <div className="bg-[#1e3f32]/5 border-b border-[#1e3f32]/10 p-3.5 text-left text-[11px] text-[#1e3f32]/80 flex items-start gap-2">
          <ShieldAlert size={16} className="text-[#d94e34] shrink-0 mt-0.5" />
          <p className="font-sans leading-normal">
            <strong>Gourmet Identity Access:</strong> Real Firebase integration is online. Create a persistent profile or authenticate via Google or secure SMS.
          </p>
        </div>

        {/* Switcher Tabs (Email / Phone) */}
        <div className="flex border-b border-[#1e3f32]/10 bg-[#1e3f32]/5">
          <button
            onClick={() => {
              setAuthType('email');
              setError('');
              setSuccess('');
            }}
            className={`flex-1 py-3 text-center text-xs font-display font-black uppercase tracking-wider transition-colors cursor-pointer border-r border-[#1e3f32]/10 ${authType === 'email' ? 'bg-[#fbf9f1] border-b-2 border-b-[#d94e34] text-[#d94e34]' : 'text-[#1e3f32]/60 hover:text-[#1e3f32]'}`}
            id="auth-tab-email"
          >
            📧 Email Login
          </button>
          <button
            onClick={() => {
              setAuthType('phone');
              setError('');
              setSuccess('');
            }}
            className={`flex-1 py-3 text-center text-xs font-display font-black uppercase tracking-wider transition-colors cursor-pointer ${authType === 'phone' ? 'bg-[#fbf9f1] border-b-2 border-b-[#d94e34] text-[#d94e34]' : 'text-[#1e3f32]/60 hover:text-[#1e3f32]'}`}
            id="auth-tab-phone"
          >
            📱 SMS / Phone
          </button>
        </div>

        {/* Common Alerts */}
        <div className="px-6 pt-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle size={14} /> {success}
            </div>
          )}
        </div>

        {/* Auth Forms */}
        <div className="p-6">
          {authType === 'email' ? (
            /* ================= EMAIL AUTH ================= */
            <form onSubmit={handleEmailAuthSubmit} className="space-y-4 text-left">
              {/* Name field (Sign Up only) */}
              {isSignUp && (
                <div>
                  <label className="block font-mono text-[10px] font-bold text-[#1e3f32]/60 uppercase mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="E.g. Jane Doe"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none text-xs font-semibold text-[#1e3f32]"
                      id="auth-input-name"
                    />
                  </div>
                </div>
              )}

              {/* Email field */}
              <div>
                <label className="block font-mono text-[10px] font-bold text-[#1e3f32]/60 uppercase mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="E.g. customer@gourmet.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none text-xs font-semibold text-[#1e3f32]"
                    id="auth-input-email"
                  />
                </div>
              </div>

              {/* Password field */}
              <div>
                <label className="block font-mono text-[10px] font-bold text-[#1e3f32]/60 uppercase mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none text-xs font-semibold text-[#1e3f32]"
                    id="auth-input-password"
                  />
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#d94e34] hover:bg-[#1e3f32] disabled:bg-gray-400 text-white hover:text-[#f5c249] font-display font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
              >
                {isLoading ? 'Processing Ambiance...' : isSignUp ? 'Create Customer Account' : 'Log In Securely'}
              </button>
            </form>
          ) : (
            /* ================= PHONE / SMS AUTH ================= */
            <div className="space-y-4 text-left">
              {!isOtpSent ? (
                /* Stage 1: Phone input */
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="block font-mono text-[10px] font-bold text-[#1e3f32]/60 uppercase mb-1">
                      Phone Number (Include Country Code)
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                      <input
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="E.g. +15551234567"
                        className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none text-xs font-semibold text-[#1e3f32]"
                        id="auth-input-phone"
                      />
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1 font-mono">
                      Must include "+" and country code. E.g., +1 for USA/Canada.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-[#d94e34] hover:bg-[#1e3f32] disabled:bg-gray-400 text-white hover:text-[#f5c249] font-display font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Smartphone size={14} />
                    {isLoading ? 'Verifying Recaptcha...' : 'Send Verification SMS'}
                  </button>
                </form>
              ) : (
                /* Stage 2: OTP Confirm */
                <form onSubmit={handleConfirmOtp} className="space-y-4">
                  <div>
                    <label className="block font-mono text-[10px] font-bold text-[#1e3f32]/60 uppercase mb-1">
                      Enter 6-Digit SMS Verification Code
                    </label>
                    <div className="relative">
                      <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                      <input
                        type="text"
                        required
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                        placeholder="E.g. 123456"
                        maxLength={6}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none text-xs font-semibold tracking-widest text-[#1e3f32]"
                        id="auth-input-otp"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsOtpSent(false)}
                      className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-display font-black text-xs uppercase rounded-xl transition-all cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="flex-[2] py-3 bg-[#1e3f32] hover:bg-[#d94e34] text-[#fbf9f1] hover:text-white disabled:bg-gray-400 font-display font-black text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isLoading ? 'Authorizing Code...' : 'Verify & Log In'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Divider */}
          <div className="relative my-5 flex items-center">
            <div className="flex-grow border-t border-[#1e3f32]/10"></div>
            <span className="flex-shrink mx-4 text-[10px] font-mono text-[#1e3f32]/40 uppercase">Or Continue with</span>
            <div className="flex-grow border-t border-[#1e3f32]/10"></div>
          </div>

          {/* Social Sign In (Google Option) */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full py-2.5 border-2 border-[#1e3f32]/20 hover:border-[#1e3f32] bg-white text-[#1e3f32] hover:bg-[#1e3f32]/5 font-display font-black text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            id="google-signin-btn"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                style={{ fill: '#4285F4' }}
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                style={{ fill: '#34A853' }}
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z"
                style={{ fill: '#FBBC05' }}
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z"
                style={{ fill: '#EA4335' }}
              />
            </svg>
            Sign In with Google
          </button>
        </div>

        {/* Tab Switcher Footer (Email Sign Up / Log In toggles, only relevant for Email option) */}
        {authType === 'email' && (
          <div className="bg-[#f2ebd1] p-4 border-t border-[#1e3f32]/10 text-center text-xs text-[#1e3f32]/80">
            <span>{isSignUp ? 'Already have an account?' : 'New to Kee\'ol Restaurant?'}</span>{' '}
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
                setSuccess('');
              }}
              className="font-bold text-[#d94e34] hover:underline cursor-pointer"
              id="auth-toggle-btn"
            >
              {isSignUp ? 'Log In' : 'Sign Up as Customer'}
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
