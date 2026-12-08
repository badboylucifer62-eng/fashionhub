import React, { useState } from 'react';
import type { ConfirmationResult } from 'firebase/auth';
import {
  CheckCircle2,
  Heart,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

type AuthMode = 'login' | 'register' | 'phone' | 'reset';
type AccountTab = 'profile' | 'addresses' | 'orders' | 'wishlist';

export const AccountPage: React.FC = () => {
  const {
    products,
    user,
    authReady,
    isVerifiedUser,
    displayName,
    userPhone,
    updateCustomerProfile,
    signInWithGoogle,
    registerWithEmail,
    loginWithEmail,
    resendVerificationEmail,
    refreshVerificationStatus,
    sendPasswordReset,
    startPhoneOtp,
    confirmPhoneOtp,
    logout,
    addresses,
    saveAddress,
    deleteAddress,
    orders,
    cancelOrder,
    wishlist,
    navigate,
  } = useStore();

  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [accountTab, setAccountTab] = useState<AccountTab>('profile');

  // Auth form fields
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('+91');
  const [otpCode, setOtpCode] = useState('');
  const [otpConfirmation, setOtpConfirmation] = useState<ConfirmationResult | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  // Profile edit state
  const [editName, setEditName] = useState(displayName);
  const [editPhone, setEditPhone] = useState(userPhone);
  const [savingProfile, setSavingProfile] = useState(false);

  // Address form state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    id: undefined as string | undefined,
    label: 'Home',
    fullName: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: true,
  });

  React.useEffect(() => {
    setEditName(displayName);
    setEditPhone(userPhone);
  }, [displayName, userPhone]);

  const formatAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/operation-not-allowed')) {
      return 'This sign-in method is not enabled yet in your Firebase project. Enable Email/Password or Phone under Firebase Console -> Authentication -> Sign-in method, or use Google Sign-In.';
    }
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return 'Incorrect email or password. Please verify your credentials or reset your password.';
    }
    if (msg.includes('auth/email-already-in-use')) {
      return 'An account with this email already exists. Please sign in instead.';
    }
    if (msg.includes('auth/weak-password')) {
      return 'Password must be at least 6 characters long.';
    }
    return msg;
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        await registerWithEmail(nameInput, emailInput, passwordInput);
        setAuthNotice('Verification email sent. Open the link in your inbox, then click Refresh Status.');
      } else if (authMode === 'login') {
        await loginWithEmail(emailInput, passwordInput);
      } else if (authMode === 'reset') {
        await sendPasswordReset(emailInput);
        setAuthNotice('Password reset instructions have been sent to your email.');
      }
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      const confirmation = await startPhoneOtp(phoneInput, 'fh-recaptcha-container');
      setOtpConfirmation(confirmation);
      setAuthNotice('OTP dispatched via SMS. Enter the 6-digit code below.');
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpConfirmation) return;
    setAuthError('');
    setAuthBusy(true);
    try {
      await confirmPhoneOtp(otpConfirmation, otpCode);
      setOtpConfirmation(null);
      setOtpCode('');
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateCustomerProfile(editName, editPhone);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveAddress(addrForm);
    setShowAddrForm(false);
    setAddrForm({
      id: undefined,
      label: 'Home',
      fullName: displayName,
      phone: userPhone,
      line1: '',
      line2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      isDefault: false,
    });
  };

  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        <p className="text-sm text-neutral-500">Loading your Fashion Hub account...</p>
      </div>
    );
  }

  // Signed-out Auth View
  if (!user) {
    return (
      <div className="bg-[#FAF9F7] min-h-[75vh] py-12 lg:py-16 px-4">
        <div className="max-w-lg mx-auto bg-white border border-neutral-200 p-8 sm:p-10">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-2">
            Client Portal
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 mb-2">
            {authMode === 'login'
              ? 'Sign In to Fashion Hub'
              : authMode === 'register'
              ? 'Create Your Account'
              : authMode === 'phone'
              ? 'Phone OTP Sign-In'
              : 'Reset Password'}
          </h1>
          <p className="text-sm text-neutral-600 mb-6">
            Access saved addresses, track orders, and sync your bag and wishlist across devices.
          </p>

          {/* Google Quick Sign-In */}
          <button
            type="button"
            disabled={authBusy}
            onClick={() => void handleGoogleSignIn()}
            className="w-full py-3 px-4 border border-neutral-900 bg-white hover:bg-neutral-50 text-xs font-semibold uppercase tracking-wider text-neutral-950 transition-colors cursor-pointer mb-6"
          >
            Continue with Google
          </button>

          <div className="relative flex py-2 items-center mb-6">
            <div className="flex-grow border-t border-neutral-200" />
            <span className="shrink mx-3 text-[11px] uppercase tracking-widest text-neutral-400">
              Or use email / phone
            </span>
            <div className="flex-grow border-t border-neutral-200" />
          </div>

          {/* Auth Mode Tabs */}
          <div className="flex border-b border-neutral-200 mb-6 text-xs font-medium">
            {[
              { id: 'login' as AuthMode, label: 'Sign In' },
              { id: 'register' as AuthMode, label: 'Register' },
              { id: 'phone' as AuthMode, label: 'Phone OTP' },
              { id: 'reset' as AuthMode, label: 'Reset' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setAuthMode(t.id);
                  setAuthError('');
                  setAuthNotice('');
                }}
                className={`px-3 py-2.5 border-b-2 transition-colors cursor-pointer ${
                  authMode === t.id
                    ? 'border-neutral-950 text-neutral-950 font-semibold'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {authError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
              {authError}
            </div>
          )}
          {authNotice && (
            <div className="mb-4 p-3 bg-[#F4F4F2] border border-[#1B4332]/30 text-xs text-[#1B4332] leading-relaxed">
              {authNotice}
            </div>
          )}

          {authMode === 'phone' ? (
            <div className="space-y-4">
              <form onSubmit={(e) => void handleSendOtp(e)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Phone Number (with country code)
                  </label>
                  <input
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-3 bg-[#111111] hover:bg-[#1B4332] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
                >
                  {authBusy ? 'Sending OTP...' : 'Send Verification OTP'}
                </button>
              </form>

              {otpConfirmation && (
                <form onSubmit={(e) => void handleVerifyOtp(e)} className="space-y-4 pt-4 border-t border-neutral-200">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                      Enter 6-Digit OTP
                    </label>
                    <input
                      type="text"
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm tracking-widest focus:outline-none focus:border-neutral-950"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full py-3 bg-[#1B4332] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Verify &amp; Sign In
                  </button>
                </form>
              )}
              <div id="fh-recaptcha-container" />
            </div>
          ) : (
            <form onSubmit={(e) => void handleEmailAuth(e)} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>

              {authMode !== 'reset' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 bg-[#111111] hover:bg-[#1B4332] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
              >
                {authBusy
                  ? 'Please wait...'
                  : authMode === 'register'
                  ? 'Create Account'
                  : authMode === 'reset'
                  ? 'Send Reset Link'
                  : 'Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const savedWishlistProducts = products.filter((p) => wishlist.includes(p.id));

  // Signed-in Dashboard
  return (
    <div className="bg-white min-h-[75vh]">
      <div className="border-b border-neutral-200 bg-[#FAF9F7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-1.5">
              My Account
            </p>
            <h1 className="font-display text-4xl font-semibold text-neutral-950">
              Welcome, {displayName}
            </h1>
            <p className="text-xs text-neutral-600 mt-1">
              {user.email || user.phoneNumber} &middot;{' '}
              {isVerifiedUser ? 'Verified Member' : 'Verification Pending'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 px-4 py-2 border border-neutral-300 text-xs font-medium text-neutral-800 hover:border-neutral-950 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        {!isVerifiedUser && (
          <div className="mb-8 border border-amber-300 bg-amber-50 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-950">
                  Verify your email to unlock checkout &amp; cloud sync
                </p>
                <p className="text-xs text-amber-900 mt-0.5">
                  We sent a verification link to {user.email}. Click it in your inbox, then refresh your status below.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => void resendVerificationEmail()}
                className="px-4 py-2 border border-amber-900 text-xs font-medium text-amber-950 hover:bg-amber-100 cursor-pointer"
              >
                Resend Email
              </button>
              <button
                type="button"
                onClick={() => void refreshVerificationStatus()}
                className="px-4 py-2 bg-neutral-950 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Status</span>
              </button>
            </div>
          </div>
        )}

        {/* Account Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-neutral-200 mb-8 overflow-x-auto">
          {[
            { id: 'profile' as AccountTab, label: 'Profile', icon: UserIcon },
            { id: 'addresses' as AccountTab, label: `Saved Addresses (${addresses.length})`, icon: MapPin },
            { id: 'orders' as AccountTab, label: `Order History (${orders.length})`, icon: Package },
            { id: 'wishlist' as AccountTab, label: `Wishlist (${savedWishlistProducts.length})`, icon: Heart },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAccountTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  accountTab === tab.id
                    ? 'border-neutral-950 text-neutral-950'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Profile Tab */}
        {accountTab === 'profile' && (
          <form onSubmit={(e) => void handleSaveProfile(e)} className="max-w-xl border border-neutral-200 p-6 lg:p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              Customer Profile
            </h2>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Email Address
              </label>
              <input
                type="text"
                disabled
                value={user.email || 'Phone authenticated account'}
                className="w-full px-3.5 py-2.5 border border-neutral-200 bg-neutral-50 text-sm text-neutral-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-9 pr-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#1B4332]">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isVerifiedUser
                  ? 'Account verified and encrypted via Firebase Authentication.'
                  : 'Complete email verification to save profile updates.'}
              </span>
            </div>
            <button
              type="submit"
              disabled={savingProfile || !isVerifiedUser}
              className="px-6 py-2.5 bg-[#111111] hover:bg-[#1B4332] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        )}

        {/* Saved Addresses Tab */}
        {accountTab === 'addresses' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                Saved Shipping Addresses
              </h2>
              <button
                type="button"
                disabled={!isVerifiedUser}
                onClick={() => {
                  setAddrForm({
                    id: undefined,
                    label: 'Home',
                    fullName: displayName,
                    phone: userPhone,
                    line1: '',
                    line2: '',
                    city: '',
                    state: '',
                    postalCode: '',
                    country: 'India',
                    isDefault: addresses.length === 0,
                  });
                  setShowAddrForm(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Address</span>
              </button>
            </div>

            {showAddrForm && (
              <form onSubmit={(e) => void handleSaveAddress(e)} className="border border-neutral-300 bg-[#FAF9F7] p-6 max-w-2xl space-y-4">
                <h3 className="text-sm font-semibold text-neutral-950">
                  {addrForm.id ? 'Edit Address' : 'New Shipping Address'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                    placeholder="Label (Home / Office)"
                    className="px-3 py-2 bg-white border border-neutral-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    placeholder="Recipient Full Name"
                    className="px-3 py-2 bg-white border border-neutral-300 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    placeholder="Phone (+91...)"
                    className="px-3 py-2 bg-white border border-neutral-300 text-sm"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={addrForm.line1}
                  onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                  placeholder="Street address, apartment, suite"
                  className="w-full px-3 py-2 bg-white border border-neutral-300 text-sm"
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <input
                    type="text"
                    required
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    placeholder="City"
                    className="px-3 py-2 bg-white border border-neutral-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                    placeholder="State"
                    className="px-3 py-2 bg-white border border-neutral-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={addrForm.postalCode}
                    onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                    placeholder="PIN / Postal Code"
                    className="px-3 py-2 bg-white border border-neutral-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={addrForm.country}
                    onChange={(e) => setAddrForm({ ...addrForm, country: e.target.value })}
                    placeholder="Country"
                    className="px-3 py-2 bg-white border border-neutral-300 text-sm"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Save Address
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddrForm(false)}
                    className="px-4 py-2.5 border border-neutral-300 text-xs text-neutral-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {addresses.length === 0 ? (
              <div className="border border-neutral-200 p-8 text-sm text-neutral-600">
                No saved addresses yet. Add a shipping address for faster checkout.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {addresses.map((addr) => (
                  <div key={addr.id} className="border border-neutral-200 p-6 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                        {addr.label} {addr.isDefault ? '· Default' : ''}
                      </p>
                      <p className="text-sm font-semibold text-neutral-950">{addr.fullName}</p>
                      <p className="text-sm text-neutral-600 mt-1">
                        {addr.line1}
                        {addr.line2 ? `, ${addr.line2}` : ''}
                      </p>
                      <p className="text-sm text-neutral-600">
                        {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p className="text-xs text-neutral-500 mt-2 tabular-nums">Phone: {addr.phone}</p>
                    </div>
                    <div className="flex items-center gap-4 pt-3 border-t border-neutral-100 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setAddrForm({
                            id: addr.id,
                            label: addr.label,
                            fullName: addr.fullName,
                            phone: addr.phone,
                            line1: addr.line1,
                            line2: addr.line2 || '',
                            city: addr.city,
                            state: addr.state,
                            postalCode: addr.postalCode,
                            country: addr.country,
                            isDefault: addr.isDefault,
                          });
                          setShowAddrForm(true);
                        }}
                        className="text-neutral-800 hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteAddress(addr.id)}
                        className="inline-flex items-center gap-1 text-neutral-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Order History Tab */}
        {accountTab === 'orders' && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              Order History
            </h2>

            {orders.length === 0 ? (
              <div className="border border-neutral-200 p-8 text-sm text-neutral-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span>You have not placed any orders yet.</span>
                <button
                  type="button"
                  onClick={() => navigate('new-arrivals')}
                  className="px-5 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer self-start"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order.id} className="border border-neutral-200 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-100">
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-neutral-950 tabular-nums">
                          Order #{order.orderNumber}
                        </p>
                        <p className="text-xs text-neutral-500">
                          Placed {order.createdAtLabel} &middot; {order.paymentMethod.toUpperCase()} ({order.paymentStatus.replace('_', ' ')})
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B4332]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {order.status}
                        </span>
                        <span className="text-base font-semibold text-neutral-950 tabular-nums">
                          ₹{order.total.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="py-4 space-y-2">
                      {order.items.map((item, idx) => (
                        <div key={`${item.productId}-${idx}`} className="flex items-center justify-between text-sm">
                          <span className="text-neutral-800">
                            {item.name} ({item.selectedSize}, {item.selectedColor}) &times; {item.quantity}
                          </span>
                          <span className="tabular-nums text-neutral-900 font-medium">
                            ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.status !== 'cancelled' && (
                      <div className="py-3 border-t border-neutral-100">
                        <div className="grid grid-cols-4 gap-2 text-[11px]">
                          {(['confirmed', 'processing', 'shipped', 'delivered'] as const).map((step, sIdx) => {
                            const stageRank: Record<string, number> = {
                              confirmed: 0,
                              processing: 1,
                              shipped: 2,
                              delivered: 3,
                            };
                            const reached = (stageRank[order.status] ?? 0) >= sIdx;
                            return (
                              <div key={step} className="flex flex-col gap-1">
                                <div className={`h-1 ${reached ? 'bg-[#8A6C3A]' : 'bg-neutral-200'}`} />
                                <span className={`capitalize ${reached ? 'font-semibold text-neutral-950' : 'text-neutral-400'}`}>
                                  {step}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-500">
                      <span>
                        Ship to: {order.shippingAddress.fullName}, {order.shippingAddress.line1}, {order.shippingAddress.city}
                      </span>
                      {(order.status === 'confirmed' || order.status === 'processing') && (
                        <button
                          type="button"
                          onClick={() => void cancelOrder(order.id)}
                          className="text-red-700 hover:underline font-medium cursor-pointer"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Wishlist Tab */}
        {accountTab === 'wishlist' && (
          <div>
            {savedWishlistProducts.length === 0 ? (
              <div className="border border-neutral-200 p-8 text-sm text-neutral-600">
                Your wishlist is empty. Tap the heart icon on any product to save it here.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {savedWishlistProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
