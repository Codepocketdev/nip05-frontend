import React, { useState, useEffect } from 'react';
import { Zap, CheckCircle2, AlertCircle, Sparkles, Loader2, Copy, ExternalLink } from 'lucide-react';

const NIP05Service = () => {
  const [step, setStep] = useState('register');
  const [formData, setFormData] = useState({
    username: '',
    npub: '',
    email: ''
  });
  const [availability, setAvailability] = useState(null);
  const [checking, setChecking] = useState(false);
  const [price, setPrice] = useState(5000);
  const [invoice, setInvoice] = useState(null);
  const [paymentRequest, setPaymentRequest] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const API_URL = import.meta.env.VITE_API_URL || '/api';

  // Mouse tracking for effects
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Price calculator
  useEffect(() => {
    const len = formData.username.length;
    if (len >= 3 && len <= 5) setPrice(10000);
    else if (len >= 6 && len <= 10) setPrice(7000);
    else if (len >= 11) setPrice(5000);
    else setPrice(0);
  }, [formData.username]);

  const checkAvailability = async () => {
    if (formData.username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    
    setChecking(true);
    setError('');
    
    try {
      const res = await fetch(`${API_URL}/check-username`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: formData.username })
      });
      const data = await res.json();
      setAvailability(data.available);
      if (!data.available) setError('Username already taken');
    } catch (err) {
      setError('Error checking availability');
    } finally {
      setChecking(false);
    }
  };

  const generateInvoice = async () => {
    if (!availability) {
      setError('Please check username availability first');
      return;
    }

    if (!formData.npub.startsWith('npub1')) {
      setError('Invalid npub format');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/create-registration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          npub: formData.npub,
          email: formData.email,
          amount: price
        })
      });
      
      const data = await res.json();
      if (data.paymentRequest) {
        setPaymentRequest(data.paymentRequest);
        setInvoice(data);
        setStep('payment');
        startPaymentCheck(data.registrationId);
      } else {
        setError(data.error || 'Failed to generate invoice');
      }
    } catch (err) {
      setError('Error generating invoice: ' + err.message);
    }
  };

  const startPaymentCheck = (registrationId) => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${API_URL}/check-payment/${registrationId}`);
        const data = await res.json();
        
        if (data.status === 'paid') {
          setPaymentStatus('paid');
          setStep('success');
          clearInterval(interval);
        }
      } catch (err) {
        console.error('Payment check error:', err);
      }
    }, 3000);

    setTimeout(() => clearInterval(interval), 900000);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openInWallet = () => {
    window.location.href = `lightning:${paymentRequest}`;
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative">
      {/* Animated gradient background */}
      <div className="fixed inset-0 opacity-50">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-pink-900 animate-pulse"></div>
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(circle at ${mousePos.x}px ${mousePos.y}px, rgba(139, 92, 246, 0.3), transparent 50%)`
          }}
        ></div>
      </div>

      {/* Grid overlay */}
      <div className="fixed inset-0 opacity-10" style={{
        backgroundImage: 'linear-gradient(rgba(139, 92, 246, 0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(139, 92, 246, 0.5) 1px, transparent 1px)',
        backgroundSize: '50px 50px'
      }}></div>

      {/* Floating particles */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-purple-400 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          ></div>
        ))}
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-3 mb-6 px-6 py-3 bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-sm rounded-full border border-purple-500/30">
            <Zap className="w-8 h-8 text-yellow-400 animate-pulse" />
            <h1 className="text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
              HodlCurator
            </h1>
            <Sparkles className="w-6 h-6 text-pink-400" />
          </div>
          <p className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
            NIP-05 Identity Service
          </p>
          <p className="text-purple-300 text-sm">username@nip05hodlcurator.duckdns.org</p>
        </div>

        {/* Main Card */}
        <div className="relative group">
          {/* Glow effect */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-3xl blur opacity-30 group-hover:opacity-50 transition duration-1000"></div>
          
          <div className="relative bg-black/80 backdrop-blur-xl rounded-3xl p-8 border border-purple-500/30 shadow-2xl">
            
            {/* Registration Form */}
            {step === 'register' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold mb-3 text-purple-300 uppercase tracking-wider">
                    Choose Your Identity
                  </label>
                  <div className="flex gap-3">
                    <div className="flex-1 relative group">
                      <input
                        type="text"
                        value={formData.username}
                        onChange={(e) => {
                          const val = e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '');
                          setFormData({...formData, username: val});
                          setAvailability(null);
                        }}
                        placeholder="satoshi"
                        className="w-full px-6 py-4 bg-purple-900/20 rounded-xl border-2 border-purple-500/30 focus:border-purple-500 focus:outline-none text-white placeholder-purple-400/50 text-lg font-mono transition-all group-hover:border-purple-500/50"
                      />
                      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition"></div>
                    </div>
                    <button
                      onClick={checkAvailability}
                      disabled={checking || formData.username.length < 3}
                      className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:from-gray-700 disabled:to-gray-800 rounded-xl font-bold text-lg transition-all transform hover:scale-105 disabled:scale-100 shadow-lg shadow-purple-500/50 disabled:shadow-none"
                    >
                      {checking ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Check'}
                    </button>
                  </div>
                  
                  {availability !== null && (
                    <div className={`mt-3 flex items-center gap-2 px-4 py-2 rounded-lg ${availability ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {availability ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                      <span className="font-bold">{availability ? '✨ Available!' : '❌ Taken'}</span>
                    </div>
                  )}

                  {formData.username.length >= 3 && (
                    <div className="mt-3 flex items-center justify-between px-4 py-3 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg border border-yellow-500/30">
                      <span className="text-yellow-300 font-medium">Annual Price:</span>
                      <span className="text-2xl font-black text-yellow-400">{price.toLocaleString()} sats</span>
                    </div>
                  )}
                </div>

                <div className="relative group">
                  <label className="block text-sm font-bold mb-3 text-purple-300 uppercase tracking-wider">
                    Your Nostr Public Key
                  </label>
                  <input
                    type="text"
                    value={formData.npub}
                    onChange={(e) => setFormData({...formData, npub: e.target.value.trim()})}
                    placeholder="npub1..."
                    className="w-full px-6 py-4 bg-purple-900/20 rounded-xl border-2 border-purple-500/30 focus:border-purple-500 focus:outline-none text-white placeholder-purple-400/50 font-mono transition-all"
                  />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition"></div>
                </div>

                <div className="relative group">
                  <label className="block text-sm font-bold mb-3 text-purple-300 uppercase tracking-wider">
                    Email <span className="text-purple-500 text-xs">(Optional)</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="satoshi@example.com"
                    className="w-full px-6 py-4 bg-purple-900/20 rounded-xl border-2 border-purple-500/30 focus:border-purple-500 focus:outline-none text-white placeholder-purple-400/50 transition-all"
                  />
                </div>

                {error && (
                  <div className="flex items-center gap-3 text-red-400 bg-red-900/30 p-4 rounded-xl border border-red-500/30">
                    <AlertCircle className="w-6 h-6" />
                    <span className="font-medium">{error}</span>
                  </div>
                )}

                <button
                  onClick={generateInvoice}
                  disabled={!availability || !formData.npub}
                  className="w-full py-5 bg-gradient-to-r from-yellow-500 via-orange-500 to-pink-500 hover:from-yellow-400 hover:via-orange-400 hover:to-pink-400 disabled:from-gray-700 disabled:to-gray-800 rounded-xl font-black text-xl text-black disabled:text-gray-500 transition-all transform hover:scale-105 disabled:scale-100 shadow-2xl shadow-yellow-500/50 disabled:shadow-none relative overflow-hidden group"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <Zap className="w-6 h-6" />
                    Generate Invoice ({price.toLocaleString()} sats)
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 to-pink-300 opacity-0 group-hover:opacity-30 transition"></div>
                </button>
              </div>
            )}

            {/* Payment Step */}
            {step === 'payment' && paymentRequest && (
              <div className="space-y-6 text-center">
                <div className="relative">
                  <Loader2 className="w-20 h-20 mx-auto text-yellow-400 animate-spin" />
                  <div className="absolute inset-0 blur-2xl bg-yellow-400/30 rounded-full"></div>
                </div>
                
                <h2 className="text-3xl font-black bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                  Awaiting Payment
                </h2>

                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition"></div>
                  <div className="relative bg-gray-900 p-6 rounded-2xl border border-purple-500/30">
                    <div className="text-xs break-all text-purple-300 mb-4 font-mono bg-black/50 p-4 rounded-lg">
                      {paymentRequest}
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => copyToClipboard(paymentRequest)}
                        className="flex-1 px-6 py-3 bg-purple-600 hover:bg-purple-500 rounded-lg transition-all transform hover:scale-105 font-bold flex items-center justify-center gap-2"
                      >
                        {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                        {copied ? 'Copied!' : 'Copy Invoice'}
                      </button>
                      <button
                        onClick={openInWallet}
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 rounded-lg transition-all transform hover:scale-105 font-bold flex items-center justify-center gap-2 text-black"
                      >
                        <ExternalLink className="w-5 h-5" />
                        Open Wallet
                      </button>
                    </div>
                  </div>
                </div>

                <p className="text-purple-300 text-sm">
                  ⚡ Pay with any Lightning wallet
                </p>
                <p className="text-purple-400 text-xs">
                  Your NIP-05 activates automatically after payment confirmation
                </p>
              </div>
            )}

            {/* Success Step */}
            {step === 'success' && (
              <div className="space-y-6 text-center">
                <div className="relative">
                  <CheckCircle2 className="w-24 h-24 mx-auto text-green-400" />
                  <div className="absolute inset-0 blur-3xl bg-green-400/50 rounded-full animate-pulse"></div>
                </div>
                
                <h2 className="text-4xl font-black bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                  Payment Confirmed!
                </h2>
                
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition"></div>
                  <div className="relative bg-gradient-to-br from-green-900/30 to-emerald-900/30 p-8 rounded-2xl border border-green-500/30">
                    <p className="text-sm text-green-300 mb-3 font-bold uppercase tracking-wider">Your NIP-05 Identity:</p>
                    <p className="text-2xl font-black text-green-400 break-all font-mono">
                      {formData.username}@nip05hodlcurator.duckdns.org
                    </p>
                    <button
                      onClick={() => copyToClipboard(`${formData.username}@nip05hodlcurator.duckdns.org`)}
                      className="mt-4 px-6 py-2 bg-green-600 hover:bg-green-500 rounded-lg transition-all transform hover:scale-105 font-bold flex items-center justify-center gap-2 mx-auto"
                    >
                      <Copy className="w-4 h-4" />
                      Copy Identity
                    </button>
                  </div>
                </div>

                <div className="text-left bg-purple-900/20 p-6 rounded-xl border border-purple-500/30 space-y-3">
                  <p className="font-black text-lg text-purple-300 flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Next Steps:
                  </p>
                  <ol className="list-decimal list-inside space-y-2 text-purple-200">
                    <li>Open your Nostr client (Damus, Amethyst, Primal, etc.)</li>
                    <li>Go to Edit Profile</li>
                    <li>Find the NIP-05 field</li>
                    <li>Enter: <span className="text-green-400 font-bold">{formData.username}@nip05hodlcurator.duckdns.org</span></li>
                    <li>Save and wait for verification ✅</li>
                  </ol>
                </div>

                <button
                  onClick={() => {
                    setStep('register');
                    setFormData({username: '', npub: '', email: ''});
                    setAvailability(null);
                    setInvoice(null);
                  }}
                  className="px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-xl font-bold transition-all transform hover:scale-105 shadow-lg"
                >
                  Register Another Identity
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Feature Cards */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {[
            { icon: Zap, title: 'Lightning Fast', desc: 'Instant activation', color: 'from-yellow-500 to-orange-500' },
            { icon: Sparkles, title: 'Verified Identity', desc: 'Get that checkmark', color: 'from-blue-500 to-purple-500' },
            { icon: CheckCircle2, title: 'Annual Renewal', desc: 'Valid for 1 year', color: 'from-green-500 to-emerald-500' }
          ].map((feature, i) => (
            <div key={i} className="relative group">
              <div className={`absolute -inset-0.5 bg-gradient-to-r ${feature.color} rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500`}></div>
              <div className="relative bg-black/80 backdrop-blur-xl p-6 rounded-2xl border border-purple-500/20 text-center transform group-hover:scale-105 transition-all">
                <feature.icon className={`w-12 h-12 mx-auto mb-3 bg-gradient-to-r ${feature.color} bg-clip-text text-transparent`} style={{WebkitTextFillColor: 'transparent', WebkitBackgroundClip: 'text'}} />
                <h3 className="font-black text-lg mb-2 text-white">{feature.title}</h3>
                <p className="text-sm text-purple-300">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NIP05Service;
