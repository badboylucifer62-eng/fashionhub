import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { EDITORIAL_IMAGES } from '../data/catalog';
import { useStore } from '../context/StoreContext';

export const AboutPage: React.FC = () => {
  const { navigate } = useStore();

  return (
    <div className="bg-white">
      <div className="border-b border-neutral-200 bg-[#FAF9F7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-3">
            Our House &amp; Craft
          </p>
          <h1 className="font-display text-4xl lg:text-6xl font-semibold text-neutral-950 max-w-3xl leading-[1.08] mb-5">
            Architectural Tailoring Meets Indian Textile Heritage
          </h1>
          <p className="text-base text-neutral-600 max-w-2xl leading-relaxed">
            Founded in Bengaluru with design studios in Mumbai and New Delhi, Fashion Hub unites clean European tailoring discipline with heirloom handloom weaving and GOTS-certified organic fibers.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div className="aspect-[4/3] bg-[#F4F4F2] overflow-hidden">
            <img
              src={EDITORIAL_IMAGES.festive}
              alt="Fashion Hub textile craftsmanship"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-5">
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-neutral-950">
              Material Integrity First
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Every garment in our catalog begins with traceable raw textiles—240 GSM long-staple Supima cotton, Belgian flax linen, 19-momme mulberry silk, and pure Chanderi zari weaves crafted alongside regional weaver clusters.
            </p>
            <p className="text-sm text-neutral-600 leading-relaxed">
              We produce in deliberate capsule runs to eliminate overstock waste, offering timeless silhouettes built to stay in your wardrobe across seasons.
            </p>
            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-neutral-200 tabular-nums">
              <div>
                <p className="font-display text-3xl font-semibold text-neutral-950">100%</p>
                <p className="text-xs text-neutral-500 mt-1">Traceable Natural Fibers</p>
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-neutral-950">48h</p>
                <p className="text-xs text-neutral-500 mt-1">Express Metro Dispatch</p>
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-neutral-950">14-Day</p>
                <p className="text-xs text-neutral-500 mt-1">Complimentary Exchanges</p>
              </div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate('collections')}
                className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#1B4332] transition-colors cursor-pointer"
              >
                Explore Collections
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { submitInquiry, user, displayName } = useStore();
  const [name, setName] = useState(displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 10) {
      setError('Please enter your name, valid email, and a message of at least 10 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await submitInquiry(name, email, subject || 'General Concierge Inquiry', message);
      setSubmitted(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <div className="border-b border-neutral-200 bg-[#FAF9F7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-2">
            Client Concierge
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-neutral-950 mb-3">
            Contact Fashion Hub
          </h1>
          <p className="text-sm text-neutral-600 max-w-xl leading-relaxed">
            Questions about sizing, bespoke festive styling, order tracking, or private appointments? Our client concierge responds within 24 hours.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-8">
            <div className="border border-neutral-200 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                Flagship Boutiques
              </h2>
              <div className="space-y-4 text-sm text-neutral-600">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-neutral-900 mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold text-neutral-950">Bengaluru — Lavelle Road</p>
                    <p>42 Vittal Mallya Road, Ashok Nagar, Bengaluru 560001</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-neutral-900 mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold text-neutral-950">Mumbai — Kala Ghoda</p>
                    <p>18 Rope Walk Lane, Fort, Mumbai 400001</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-neutral-900 mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold text-neutral-950">Concierge Desk</p>
                    <p className="tabular-nums">+91 80 4123 9800 (Mon–Sat, 10 AM – 8 PM IST)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-neutral-900 mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold text-neutral-950">Email Support</p>
                    <p>concierge@fashionhub.in</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={(e) => void handleSubmit(e)} className="border border-neutral-200 p-8 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                Send a Message
              </h2>

              {submitted && (
                <div className="p-4 bg-[#F4F4F2] border border-[#1B4332]/30 text-sm text-[#1B4332] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Thank you! Your inquiry has been logged and our team will reply shortly.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Sizing guidance, Order #FH-..., or Bridal appointment"
                  className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Message
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How may we assist you?"
                  className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>

              {error && <p className="text-xs text-red-700">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 bg-[#111111] hover:bg-[#1B4332] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Submit Inquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
