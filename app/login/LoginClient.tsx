'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Mail, Lock, Loader2, ShieldAlert } from 'lucide-react';
import { signInWithEmailAndPassword, signOut, setPersistence, browserSessionPersistence } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import ReCAPTCHA from 'react-google-recaptcha';

const LoginClient = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const captchaRef = useRef<ReCAPTCHA>(null);
  const router = useRouter();

  // Configuración de burbujas para el fondo animado
  const bubbles = [
    { size: 400, color: 'bg-[#FF8500]', x: '5%', y: '10%', delay: 0 },
    { size: 300, color: 'bg-[#FFF5D6]', x: '85%', y: '15%', delay: 2 },
    { size: 350, color: 'bg-[#E65100]', x: '75%', y: '75%', delay: 4 },
    { size: 250, color: 'bg-gray-200', x: '15%', y: '65%', delay: 1 },
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor, completa todos los campos.');
      return;
    }

    // 2. Verificación de reCAPTCHA
    const captchaToken = captchaRef.current?.getValue();
    if (!captchaToken) {
      setError("Por favor, verifica que no eres un robot.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      // Configura la persistencia de la sesión para que termine al cerrar la pestaña/navegador
      await setPersistence(auth, browserSessionPersistence);

      // 1. Autenticar con Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (user) {
        // 2. Autorizar: Verificar si el UID del usuario existe en la colección 'web_admins'
        const adminDocRef = doc(db, 'web_admins', user.uid);
        const adminDocSnap = await getDoc(adminDocRef);

        if (adminDocSnap.exists()) {
          // ¡Éxito! El usuario es un admin. Redirigir al dashboard.
          const idToken = await user.getIdToken();
          sessionStorage.setItem('hero_session_token', idToken);
          setLoginAttempts(0); // Reiniciar intentos en éxito
          router.push('/dashboard');
        } else {
          // El usuario existe en Auth pero no es admin. Denegar acceso.
          await signOut(auth); // Cerrar la sesión inmediatamente
          setError('Acceso denegado. No tienes permisos de administrador.');
          setLoginAttempts(prev => prev + 1);
          captchaRef.current?.reset();
        }
      }
    } catch (err: any) {
      // Mensaje de error genérico para no dar pistas a los atacantes
      setError('Correo o contraseña incorrectos.');
      setLoginAttempts(prev => prev + 1);
      // Reseteamos el CAPTCHA para que deba ser resuelto de nuevo
      captchaRef.current?.reset();
    } finally {
      setLoading(false);
    }
  };

  // El botón de login se deshabilita por más tiempo con más intentos fallidos
  const isThrottled = loginAttempts >= 4;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-gray-800 font-sans selection:bg-[#FF8500] selection:text-white overflow-x-hidden flex flex-col relative">
      
      {/* --- FONDO ANIMADO --- */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {bubbles.map((bubble, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full mix-blend-multiply filter blur-[60px] opacity-20 ${bubble.color}`}
            style={{ width: bubble.size, height: bubble.size, left: bubble.x, top: bubble.y }}
            animate={{
              x: [0, 100, -100, 0],
              y: [0, -100, 100, 0],
              scale: [1, 1.1, 0.9, 1],
            }}
            transition={{
              duration: 15 + i * 2,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
              delay: bubble.delay,
            }}
          />
        ))}
      </div>

      {/* --- NAVBAR SIMPLIFICADA --- */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#FFF5D6]/80 backdrop-blur-md border-b-4 border-[#FF8500] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-24">
            {/* Logo que redirige al Home */}
            <Link href="/" className="flex-shrink-0 flex items-center cursor-pointer hover:scale-105 transition-transform duration-300">
              <div className="relative w-48 h-20">
                 <Image 
                   src="/logo_1.png" 
                   alt="Logo The Hero" 
                   fill
                   className="object-contain"
                 />
              </div>
            </Link>
            
            {/* Botón Volver */}
            <Link href="/" className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-gray-800 text-lg hover:bg-[#FF8500] hover:text-white transition-all duration-300">
                <ArrowLeft size={24} strokeWidth={3} />
                <span className="hidden sm:inline">Volver</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* --- LOGIN FORM SECTION --- */}
      <div className="flex-grow flex items-center justify-center pt-32 pb-20 px-4 relative z-10">
        <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
            className="bg-white/90 backdrop-blur-sm border-4 border-gray-100 rounded-[2.5rem] p-8 md:p-12 shadow-2xl w-full max-w-md relative overflow-hidden"
        >
            <div className="relative z-10">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-center mb-10"
                >
                    <h1 className="text-4xl font-black text-gray-900 mb-2">¡Bienvenido de vuelta!</h1>
                    <p className="text-gray-500 font-medium text-lg">Ingresa a tu cuenta para continuar.</p>
                </motion.div>

                <form onSubmit={handleLogin} className="space-y-6">
                    {/* Campo Correo */}
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                        <label className="block text-sm font-black text-gray-700 mb-2 ml-1 uppercase tracking-wider">Correo Electrónico</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-[#FF8500] transition-colors duration-300">
                                <Mail size={24} strokeWidth={2.5} />
                            </div>
                            <motion.input 
                                whileFocus={{ scale: 1.02, borderColor: '#FF8500', backgroundColor: '#fff' }}
                                type="email" 
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="ejemplo@thehero.cl"
                                className="w-full pl-12 pr-4 py-4 rounded-xl bg-gray-50 border-4 border-gray-200 focus:border-[#FF8500] focus:bg-white focus:outline-none transition-all font-bold text-gray-800 placeholder-gray-400"
                            />
                        </div>
                    </motion.div>

                    {/* Campo Contraseña */}
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.4 }}
                    >
                        <label className="block text-sm font-black text-gray-700 mb-2 ml-1 uppercase tracking-wider">Contraseña</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-[#FF8500] transition-colors duration-300">
                                <Lock size={24} strokeWidth={2.5} />
                            </div>
                            <motion.input 
                                whileFocus={{ scale: 1.02, borderColor: '#FF8500', backgroundColor: '#fff' }}
                                type="password" 
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full pl-12 pr-4 py-4 rounded-xl bg-gray-50 border-4 border-gray-200 focus:border-[#FF8500] focus:bg-white focus:outline-none transition-all font-bold text-gray-800 placeholder-gray-400"
                            />
                        </div>
                    </motion.div>

                    {/* reCAPTCHA */}
                    <div className="flex justify-center pt-2">
                      <ReCAPTCHA
                        ref={captchaRef}
                        sitekey="6Ld1lossAAAAAL4XfkI5bgLD9Ak5vuB-diwoWv7L"
                        hl="es"
                      />
                    </div>

                    {/* Mensaje de Error */}
                    {error && (
                      <motion.div initial={{opacity: 0, y: -10}} animate={{opacity: 1, y: 0}} className="flex items-center p-3 text-sm text-red-700 bg-red-100 rounded-lg" role="alert">
                        <ShieldAlert className="w-5 h-5 mr-2 flex-shrink-0" />
                        <span className="font-medium">{error}</span>
                      </motion.div>
                    )}

                    {/* Botón Ingresar (Estilo Hero) */}
                    <motion.button 
                        type="submit"
                        disabled={loading || isThrottled}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        whileHover={{ scale: 1.05, y: -4, boxShadow: "0px 10px 20px rgba(255, 133, 0, 0.3)" }}
                        whileTap={{ scale: 0.98, y: 0 }}
                        className="w-full flex items-center justify-center gap-3 bg-[#FF8500] text-white font-black text-xl py-4 rounded-2xl border-b-8 border-[#E65100] active:border-b-0 active:translate-y-2 transition-all shadow-lg hover:shadow-xl mt-6 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:shadow-lg disabled:hover:y-0"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : 'INGRESAR'}
                    </motion.button>
                    {isThrottled && (
                        <p className="text-xs text-center text-red-600 -mt-4 pt-2 font-medium">Demasiados intentos fallidos. Por favor, espera un momento.</p>
                    )}
                </form>
            </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginClient;