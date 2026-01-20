import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, Loader2, Mail, Lock, AlertTriangle, CreditCard, Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';

const NEXANO_CHECKOUT_URL = 'https://checkout.nexano.com.br/checkout/cmkk5hoaf09m7mu1rfoffgfxr?offer=ZRIAMTP';

const emailSchema = z.string().email('Email inválido');
const passwordSchema = z.string().min(6, 'Senha deve ter no mínimo 6 caracteres');

const Auth: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isPaymentDeclined, setIsPaymentDeclined] = useState(false);
  const [isProcessingLogin, setIsProcessingLogin] = useState(false);
  
  const { signIn, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Only redirect if user is logged in AND we're not in the middle of processing a login
    // This prevents race condition where redirect happens before blocked check completes
    if (user && !isProcessingLogin && !isPaymentDeclined) {
      navigate('/');
    }
  }, [user, navigate, isProcessingLogin, isPaymentDeclined]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsPaymentDeclined(false);
    setLoading(true);
    setIsProcessingLogin(true);

    try {
      emailSchema.parse(email);
      passwordSchema.parse(password);

      const { error } = await signIn(email, password);
      if (error) {
        if (error.message === 'PAYMENT_DECLINED') {
          setIsPaymentDeclined(true);
        } else if (error.message.includes('Invalid login credentials')) {
          setError('Email ou senha incorretos.');
        } else {
          setError(error.message);
        }
        // Keep isProcessingLogin true if payment declined to prevent redirect
        if (error.message !== 'PAYMENT_DECLINED') {
          setIsProcessingLogin(false);
        }
      } else {
        // Login successful, allow redirect
        setIsProcessingLogin(false);
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
      } else {
        setError('Ocorreu um erro. Tente novamente.');
      }
      setIsProcessingLogin(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 fade-in-up">
          <div className="inline-flex items-center gap-2 mb-4">
            <Sparkles className="h-10 w-10 text-accent" />
            <h1 className="text-3xl font-bold">QuestLife</h1>
          </div>
          <p className="text-muted-foreground">
            Transforme suas metas em conquistas épicas
          </p>
        </div>

        {/* Form Card */}
        <div className="glass-card p-8 fade-in-up" style={{ animationDelay: '0.1s' }}>
          {/* First Access Info Box */}
          <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 mb-6">
            <p className="text-sm font-medium text-accent mb-2">🎮 Primeiro acesso?</p>
            <p className="text-xs text-muted-foreground">
              Use o <strong>e-mail</strong> utilizado na compra como login e o <strong>CPF</strong> (apenas números) como senha.
            </p>
          </div>

          <h2 className="text-xl font-semibold mb-6 text-center">
            Entrar na sua conta
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {isPaymentDeclined && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                  <p className="font-medium">Pagamento Recusado</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  Seu acesso foi bloqueado devido a um problema com o pagamento. 
                  Para continuar usando o QuestLife, regularize sua assinatura.
                </p>
                <Button
                  type="button"
                  className="w-full btn-hero"
                  onClick={() => window.open(NEXANO_CHECKOUT_URL, '_blank')}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Regularizar Pagamento
                </Button>
              </div>
            )}

            {error && !isPaymentDeclined && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <Button
              type="submit"
              className="w-full btn-hero"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Entrar'
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Ainda não tem conta?{' '}
              <Link 
                to="/#pricing" 
                className="text-accent hover:underline font-medium"
              >
                Assine agora
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
