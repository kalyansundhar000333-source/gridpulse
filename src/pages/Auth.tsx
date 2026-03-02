import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Auth = () => {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [exiting, setExiting] = useState(false);
  const [animStarted, setAnimStarted] = useState(false);

  useEffect(() => {
    // Start animation after mount
    setTimeout(() => setAnimStarted(true), 50);
  }, []);

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (email === 'demo@gridpulse.ai' && password === 'Demo@1234') {
        setSuccess('Demo login successful! Redirecting...');
        await signIn(email, password);
        setExiting(true);
        setTimeout(() => navigate('/'), 800);
        setLoading(false);
        return;
      }

      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setExiting(true);
        setTimeout(() => navigate('/'), 800);
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        setSuccess('Check your email for a verification link.');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoClick = async () => {
    setEmail('demo@gridpulse.ai');
    setPassword('Demo@1234');
    setSuccess('Demo login successful! Redirecting...');
    await signIn('demo@gridpulse.ai', 'Demo@1234');
    setExiting(true);
    setTimeout(() => navigate('/'), 800);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: `
        radial-gradient(circle at 20% 20%, rgba(0,255,255,0.15), transparent 40%),
        radial-gradient(circle at 80% 80%, rgba(255,0,255,0.12), transparent 40%),
        linear-gradient(180deg, #05060a, #02030a)
      `,
      color: '#ffffff',
      fontFamily: 'Arial, sans-serif',
      overflow: 'hidden',
    }}>
      {/* Animated background glow */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '600px',
        height: '600px',
        background: 'radial-gradient(circle, rgba(0,255,255,0.08) 0%, transparent 70%)',
        animation: 'pulse 4s ease-in-out infinite',
        pointerEvents: 'none',
      }} />
      
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(60px) scale(0.9); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.5; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
        }
        @keyframes zoomInExit {
          from { opacity: 1; transform: scale(1); }
          to { opacity: 0; transform: scale(1.3); }
        }
      `}</style>

      <div style={{
        width: '400px',
        background: 'rgba(10,15,30,0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: '20px',
        border: '1px solid rgba(0,255,255,0.35)',
        boxShadow: '0 0 30px rgba(0,255,255,0.25), 0 0 80px rgba(0,255,255,0.15)',
        padding: '36px',
        opacity: animStarted ? 1 : 0,
        transform: animStarted ? 'translateY(0) scale(1)' : 'translateY(60px) scale(0.9)',
        transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
      }}>
        <h1 style={{
          textAlign: 'center',
          color: '#00ffff',
          fontSize: '20px',
          marginBottom: '8px',
          letterSpacing: '4px',
          textShadow: '0 0 20px rgba(0,255,255,0.5)',
        }}>
          {isLogin ? 'SYSTEM ACCESS' : 'REGISTER'}
        </h1>
        
        <p style={{
          textAlign: 'center',
          color: '#888888',
          fontSize: '12px',
          marginBottom: '30px',
        }}>
          {isLogin ? 'Enter the Grid' : 'Create Account'}
        </p>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', color: '#aaaaaa', fontSize: '11px' }}>
                NAME
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: 'rgba(15,15,26,0.8)',
                  border: '1px solid rgba(0,255,255,0.2)',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'border-color 0.3s, box-shadow 0.3s',
                }}
                placeholder="Your name"
                required
              />
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', color: '#aaaaaa', fontSize: '11px' }}>
              EMAIL
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: 'rgba(15,15,26,0.8)',
                border: '1px solid rgba(0,255,255,0.2)',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '14px',
                outline: 'none',
                transition: 'border-color 0.3s, box-shadow 0.3s',
              }}
              placeholder="email@example.com"
              required
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '6px', color: '#aaaaaa', fontSize: '11px' }}>
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: 'rgba(15,15,26,0.8)',
                border: '1px solid rgba(0,255,255,0.2)',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '14px',
                outline: 'none',
                transition: 'border-color 0.3s, box-shadow 0.3s',
              }}
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          {error && (
            <div style={{
              padding: '12px',
              backgroundColor: 'rgba(255,0,0,0.1)',
              borderRadius: '8px',
              color: '#ff4444',
              fontSize: '12px',
              marginBottom: '16px',
              border: '1px solid rgba(255,0,0,0.3)',
            }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{
              padding: '12px',
              backgroundColor: 'rgba(0,255,0,0.1)',
              borderRadius: '8px',
              color: '#00ff00',
              fontSize: '12px',
              marginBottom: '16px',
              border: '1px solid rgba(0,255,0,0.3)',
            }}>
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || exiting}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: loading ? 'rgba(26,58,58,0.8)' : 'rgba(10,58,58,0.8)',
              border: '1px solid rgba(0,255,255,0.5)',
              borderRadius: '8px',
              color: '#00ffff',
              fontSize: '13px',
              fontWeight: 'bold',
              letterSpacing: '2px',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 0 15px rgba(0,255,255,0.2)',
            }}
          >
            {loading ? 'LOADING...' : (isLogin ? 'LOGIN' : 'REGISTER')}
          </button>
        </form>

        <button
          type="button"
          onClick={handleDemoClick}
          disabled={exiting}
          style={{
            width: '100%',
            marginTop: '14px',
            padding: '12px',
            backgroundColor: 'transparent',
            border: '1px dashed rgba(0,255,255,0.4)',
            borderRadius: '8px',
            color: '#00ffff',
            fontSize: '12px',
            cursor: exiting ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s ease',
            opacity: exiting ? 0.5 : 1,
          }}
        >
          DEMO ACCOUNT
        </button>

        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <button
            onClick={() => { setIsLogin(!isLogin); setError(''); setSuccess(''); }}
            disabled={exiting}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              color: '#888888',
              fontSize: '12px',
              cursor: exiting ? 'not-allowed' : 'pointer',
              opacity: exiting ? 0.5 : 1,
              transition: 'opacity 0.3s',
            }}
          >
            {isLogin ? 'Need account? ' : 'Have account? '}
            <span style={{ color: '#00ffff', textShadow: '0 0 10px rgba(0,255,255,0.5)' }}>
              {isLogin ? 'Register' : 'Login'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
