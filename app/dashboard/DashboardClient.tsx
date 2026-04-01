'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Tag, 
  LogOut, 
    Loader2,
  Lock,
  Car,
  Bike,
  Truck,
  TrendingUp, 
  Package, 
  Users, 
  DollarSign,
  ArrowUpRight,
  Bell,
  ShieldAlert,
  User as UserIcon,
  Settings,
  Search,
  CheckCircle,
  MoreVertical,
  UserPlus,
  Fingerprint,
  Calendar,
  Filter,
  RotateCcw,
  Percent,
  Menu
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { auth, db } from '../firebase';
import { signOut, onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';

const DashboardClient = () => {
  const [activeTab, setActiveTab] = useState('inicio');
  const [authStatus, setAuthStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('TODOS');
  
  // --- ESTADO PARA ADMINISTRACIÓN DE PRECIOS ---
  const [pricingData, setPricingData] = useState({
    taxPercent: 19,
    pricePerKm: {
      bicycle: 500,
      motorcycle: 650,
      car: 1000,
      truck: 1500,
    },
    minimumCharge: {
      bicycle: 2000,
      motorcycle: 3000,
      car: 4500,
      truck: 10000,
    },
    maxDistanceKm: {
      bicycle: 5 as number | null,
      motorcycle: 15 as number | null,
      car: null as number | null,
      truck: null as number | null,
    },
    riderCommission: {
      serviceFeeCLP: 2000,
      taxPercent: 7,
    },
    distanceDiscount: {
      bicycle: null as { thresholdKm: number; reducedPricePerKm: number } | null,
      motorcycle: null as { thresholdKm: number; reducedPricePerKm: number } | null,
      car: { thresholdKm: 30, reducedPricePerKm: 800 } as { thresholdKm: number; reducedPricePerKm: number } | null,
      truck: { thresholdKm: 30, reducedPricePerKm: 1200 } as { thresholdKm: number; reducedPricePerKm: number } | null,
    },
  });
  const [updatingPricing, setUpdatingPricing] = useState(false);
  const [loadingPricing, setLoadingPricing] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<{ open: boolean; success: boolean; message: string } | null>(null);

  // Estado para los usuarios reales de la base de datos
  const [authUsers, setAuthUsers] = useState<any[]>([]);

  // Lógica de filtrado y conteo organizativo
  const roleCounts = {
    TODOS: authUsers.length,
    ADMINISTRADOR: authUsers.filter(u => u.role?.includes('ADMINISTRADOR')).length,
    HERO: authUsers.filter(u => u.role?.includes('HERO')).length,
    RIDER: authUsers.filter(u => u.role?.includes('RIDER')).length,
  };

  const filteredUsers = authUsers.filter(u => {
    const matchesSearch = (u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) || 
                          (u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
                          (u.uid?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchesRole = filterRole === 'TODOS' || u.role?.includes(filterRole);
    return matchesSearch && matchesRole;
  });

  const [user, setUser] = useState<User | null>(null);
  const [adminName, setAdminName] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showPerfilesWarningModal, setShowPerfilesWarningModal] = useState(false);

  // --- ESTADOS PARA TEMPORIZADOR DE SESIÓN ---
  const [isMounted, setIsMounted] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3600); // 1 hora

  // Estados de Configuración Funcionales
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isCounterVisible, setIsCounterVisible] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // FUNCIÓN PARA ACTUALIZAR PRECIOS EN EL ENDPOINT
  const handleUpdatePricing = async (isSilent = false) => {
    // Es más seguro obtener el token directamente de Firebase Auth
    const idToken = await auth.currentUser?.getIdToken(true);
    
    if (!idToken) {
      if (!isSilent) alert("Error de sesión: No se pudo verificar tu identidad de administrador.");
      // else console.error("UPDATE ERROR: No se pudo verificar tu identidad de administrador."); // Silenciado
      return;
    }

    if (!isSilent) setUpdatingPricing(true);
    try {
      const res = await fetch(
        "https://southamerica-west1-the-hero-67d93.cloudfunctions.net/adminUpdatePricing",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${idToken}`,
          },
          body: JSON.stringify(pricingData),
        }
      );

      const json = await res.json();
      if (!isSilent) {
        setUpdateStatus({ open: true, success: res.ok, message: res.ok ? "¡Tarifas actualizadas con éxito!" : `Error: ${json.message || 'No se pudo actualizar'}` });
      } else {
        if (res.ok) {
          // console.log("✅ Operación de precios silenciosa (seed) completada con éxito."); // Silenciado
        } else {
          // console.error("Error en operación de precios silenciosa (seed):", res.status, json); // Silenciado
        }
      }
    } catch (err) {
      if (!isSilent && err instanceof Error) {
        setUpdateStatus({ open: true, success: false, message: `Error de conexión: ${err.message}` });
      } else {
        // console.error("Error de red en operación de precios silenciosa (seed):", err); // Silenciado
      }
    } finally {
      if (!isSilent) setUpdatingPricing(false);
    }
  };

  // Función para solicitar permisos de notificación
  const handleNotificationToggle = async (enabled: boolean) => {
    if (enabled) {
      if (!("Notification" in window)) {
        alert("Este navegador no soporta notificaciones de escritorio.");
        setNotificationsEnabled(false);
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setNotificationsEnabled(true);
      } else {
        setNotificationsEnabled(false);
      }
    } else {
      setNotificationsEnabled(false);
    }
  };

  // Gestión del temporizador de sesión
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const adminDocRef = doc(db, 'web_admins', currentUser.uid);
          const adminDocSnap = await getDoc(adminDocRef);
          
          if (adminDocSnap.exists()) {
            // Usuario es admin, sesión válida
            setUser(currentUser);
            const data = adminDocSnap.data();
            setAdminName(data.nombre || data.name || null);
            setAuthStatus('authenticated');
            const token = await currentUser.getIdToken();
            sessionStorage.setItem('hero_session_token', token);
          } else {
            // Usuario autenticado pero no es admin, denegar acceso
            await signOut(auth);
          }
        } catch (error) {
          console.error("Error al obtener datos del administrador:", error);
          await signOut(auth);
        }
      } else {
        // No hay usuario, sesión no válida
        sessionStorage.removeItem('hero_session_token');
        setAuthStatus('unauthenticated');
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.push('/login');
    }
  }, [authStatus, router]);

  // Efecto para saber si el componente está montado (evita errores de hidratación)
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Efecto para el temporizador de sesión
  useEffect(() => {
    if (authStatus !== 'authenticated' || !isCounterVisible) return;

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          handleLogout();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [authStatus, isCounterVisible]); // handleLogout es estable

  // Efecto para cargar los precios actuales desde el endpoint al entrar a la pestaña
  useEffect(() => {
    // Dependemos de `user.uid` para estabilidad. El objeto `user` puede cambiar entre renders.
    if (activeTab === 'precios' && user?.uid) {
      const fetchCurrentPricing = async () => {
        setLoadingPricing(true);
        try {
          // --- PREPARADO PARA EL ENDPOINT GET ---
          const GET_PRICING_ENDPOINT_URL = "https://southamerica-west1-the-hero-67d93.cloudfunctions.net/adminGetPricing";

          const idToken = await auth.currentUser?.getIdToken(true);
          if (!idToken) throw new Error("Token de autorización no disponible.");

          const response = await fetch(GET_PRICING_ENDPOINT_URL, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${idToken}`
            }
          });

          if (!response.ok) {
            throw new Error(`Error del servidor: ${response.status}`);
          }

          const apiResponse = await response.json();
          // console.log("📊 Datos de precios recibidos del endpoint GET:", apiResponse); // Limpiado
          
          // Si el documento de precios no existe en el backend, lo creamos con los valores por defecto.
          if (apiResponse.ok && !apiResponse.exists) {
            // console.log("ℹ️ El documento de precios no existe. Creándolo ahora con los valores por defecto..."); // Silenciado
            // Llamamos a la función de POST para crear el documento inicial de forma silenciosa.
            await handleUpdatePricing(true); 
          } else {
            // El backend devuelve los datos reales dentro de la propiedad 'pricing'
            const data = apiResponse.pricing || {};
            
            // Actualizamos el estado con los datos recibidos del endpoint
            // De forma segura, para evitar errores si el objeto viene incompleto.
            setPricingData(prev => ({
              taxPercent: data.taxPercent ?? prev.taxPercent,
              pricePerKm: {
                ...prev.pricePerKm,
                ...(data.pricePerKm || {})
              },
              minimumCharge: {
                ...prev.minimumCharge,
                ...(data.minimumCharge || {})
              },
              maxDistanceKm: {
                ...prev.maxDistanceKm,
                ...(data.maxDistanceKm || {})
              },
              riderCommission: {
                ...prev.riderCommission,
                ...(data.riderCommission || {})
              },
              distanceDiscount: {
                ...prev.distanceDiscount,
                ...(data.distanceDiscount || {})
              },
            }));
          }

        } catch (error) {
          console.error("Error al obtener precios desde el endpoint GET:", error);
        } finally {
          setLoadingPricing(false);
        }
      };
      fetchCurrentPricing();
    }
  }, [activeTab, user?.uid]);

  // Efecto para cargar todos los usuarios (Admins + Users) desde Firestore
  useEffect(() => {
    if (activeTab === 'perfiles' && user) {
      const fetchAllUsers = async () => {
        try {
          const combinedUsers = new Map();

          // 1. Obtener Administradores
          const adminsSnapshot = await getDocs(collection(db, 'web_admins'));
          adminsSnapshot.docs.forEach(doc => {
            const data = doc.data();
            combinedUsers.set(doc.id, {
              uid: doc.id,
              name: data.nombre || data.name || 'Admin',
              email: data.email || 'Sin correo',
              created: formatTimestamp(data.createdAt),
              lastSignIn: formatTimestamp(data.lastLogin),
              provider: data.provider || 'password',
              role: ['ADMINISTRADOR'],
              photo: null
            });
          });

          // 2. Obtener Usuarios (Héroes y Riders)
          const usersSnapshot = await getDocs(collection(db, 'users'));
          usersSnapshot.docs.forEach(doc => {
            const data = doc.data();
            const roles = (data.roles || []).map((r: string) => r.toUpperCase());
            
            if (combinedUsers.has(doc.id)) {
              // Si ya existe (es admin), combinamos los roles y preferimos datos de identidad de 'users'
              const existing = combinedUsers.get(doc.id);
              combinedUsers.set(doc.id, {
                ...existing,
                name: data.identity ? `${data.identity.firstName} ${data.identity.lastName}` : existing.name,
                photo: data.identity?.profilePhotoUrl || existing.photo,
                role: Array.from(new Set([...existing.role, ...roles]))
              });
            } else {
              combinedUsers.set(doc.id, {
                uid: doc.id,
                name: data.identity ? `${data.identity.firstName} ${data.identity.lastName}` : 'Usuario Hero',
                email: data.email || 'Sin correo',
                created: formatTimestamp(data.status?.createdAt),
                lastSignIn: formatTimestamp(data.status?.lastUpdated),
                provider: data.authProvider || 'password',
                role: roles,
                photo: data.identity?.profilePhotoUrl || null
              });
            }
          });

          setAuthUsers(Array.from(combinedUsers.values()));
        } catch (error) {
          console.error("Error al obtener la lista de usuarios:", error);
        }
      };
      fetchAllUsers();
    }
  }, [activeTab, user]);

  // Función auxiliar para convertir Timestamps o Strings de Firestore a String legible
  const formatTimestamp = (ts: any) => {
    if (!ts) return 'N/A';
    // Si es un Timestamp de Firestore
    if (ts.toDate && typeof ts.toDate === 'function') {
      return ts.toDate().toLocaleDateString('es-CL');
    }
    // Si es un String ISO (como en tu colección users)
    if (typeof ts === 'string') {
      try {
        return new Date(ts).toLocaleDateString('es-CL');
      } catch (e) { return ts; }
    }
    return String(ts);
  };

  // Burbujas de fondo (Identidad visual)
  const bubbles = [
    { size: 400, color: 'bg-[#FF8500]', x: '10%', y: '20%', delay: 0 },
    { size: 300, color: 'bg-[#FFF5D6]', x: '80%', y: '10%', delay: 2 },
    { size: 350, color: 'bg-[#E65100]', x: '70%', y: '80%', delay: 4 },
  ];

  const kpis = [
    { title: 'Donaciones Hoy', value: 'N/A', icon: <Package />, change: '+12%', color: 'text-blue-600' },
    { title: 'Riders Activos', value: 'N/A', icon: <Users />, change: '+5%', color: 'text-green-600' },
    { title: 'Ingresos Estimados', value: 'CLP 000.000', icon: <TrendingUp />, change: '+18%', color: 'text-[#FF8500]' },
  ];

  if (authStatus === 'loading') {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-950 gap-4">
        <Loader2 className="animate-spin text-[#FF8500]" size={48} />
        <p className="font-bold text-gray-400 uppercase tracking-widest text-sm">Verificando sesión...</p>
      </div>
    );
  }

  return authStatus === 'authenticated' ? (
    <div className={`h-screen transition-colors duration-500 font-sans flex overflow-hidden ${
      isDarkMode 
        ? 'bg-slate-950 text-slate-100' 
        : 'bg-[#FAFAFA] text-gray-800'
    }`}>
      
      {/* --- OVERLAY for mobile sidebar --- */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* --- FONDO ANIMADO --- */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {bubbles.map((bubble, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full mix-blend-multiply filter blur-[80px] opacity-10 ${bubble.color}`}
            style={{ width: bubble.size, height: bubble.size, left: bubble.x, top: bubble.y }}
            animate={{
              x: [0, 50, -50, 0],
              y: [0, -50, 50, 0],
              scale: [1, 1.1, 0.9, 1],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: bubble.delay }}
          />
        ))}
      </div>

      {/* --- SIDEBAR --- */}
      <aside className={`w-72 border-r-4 flex flex-col transition-transform duration-300 ease-in-out
        fixed top-0 left-0 h-full z-40 lg:relative lg:z-20 lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        ${isDarkMode 
          ? 'bg-slate-900 border-slate-800' 
          : 'bg-white border-gray-100'
      }`}>
        <div className="p-8">
          <div className="relative w-full h-16 mb-10">
            <Image src="/logo_1.png" alt="The Hero" fill className="object-contain" />
          </div>

          <nav className="space-y-4">
            <SidebarItem 
              icon={<LayoutDashboard />} 
              label="Inicio" 
              active={activeTab === 'inicio'} 
              onClick={() => { setActiveTab('inicio'); setIsSidebarOpen(false); }}
            />
            <SidebarItem 
              icon={<Tag />} 
              label="Adm. de Precios" 
              active={activeTab === 'precios'} 
              onClick={() => { setActiveTab('precios'); setIsSidebarOpen(false); }}
            />
            <SidebarItem 
              icon={<Users />} 
              label="Adm. de Perfiles" 
              active={activeTab === 'perfiles'} 
              onClick={() => { setShowPerfilesWarningModal(true); setIsSidebarOpen(false); }}
            />
          </nav>
        </div>

        <div className={`mt-auto p-8 border-t-4 ${isDarkMode ? 'border-slate-800' : 'border-gray-50'}`}>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 font-black text-gray-400 hover:text-red-500 transition-colors w-full group"
          >
            <LogOut className="group-hover:-translate-x-1 transition-transform" />
            CERRAR SESIÓN
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-grow relative z-10 overflow-y-auto p-4 sm:p-8 md:p-12">
        
        {/* Top Header */}
        <header className="flex justify-between items-center mb-12 gap-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)} 
              className={`lg:hidden p-2 rounded-lg ${isDarkMode ? 'hover:bg-slate-800' : 'hover:bg-gray-100'}`}
            >
              <Menu size={28} />
            </button>
            <div>
              <h1 className={`text-2xl sm:text-4xl font-black uppercase tracking-tight ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                {activeTab === 'inicio' 
                  ? 'Panel de Control' 
                  : activeTab === 'precios' 
                    ? 'Gestión de Tarifas' 
                    : 'Usuarios de Auth'}
              </h1>
              <p className={`font-medium text-sm sm:text-lg ${
                isDarkMode ? 'text-slate-400' : 'text-gray-500'
              }`}>
                Hola, <span className="text-[#FF8500]">{adminName || user?.displayName || 'Administrador'}</span>. Revisa las novedades.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            {/* --- DROPDOWN NOTIFICACIONES --- */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
                className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-2xl border-4 transition-all shadow-sm overflow-hidden ${
                  showNotifications 
                    ? 'bg-[#FF8500] border-[#FF8500] text-white shadow-[#E65100]' 
                    : isDarkMode
                      ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-[#FF8500] hover:border-[#FF8500]'
                      : 'bg-white border-gray-100 text-gray-400 hover:text-[#FF8500] hover:border-[#FF8500]'
                }`}
              >
                <Bell size={24} strokeWidth={2.5} />
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className={`absolute right-0 mt-4 w-80 border-4 rounded-[2rem] shadow-2xl p-6 z-50 ${
                      isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-gray-100 text-gray-800'
                    }`}
                  >
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-[10px] font-black text-[#FF8500] uppercase tracking-widest mb-3 flex items-center gap-2">
                          <span className="w-2 h-2 bg-[#FF8500] rounded-full animate-pulse" />
                          Prioritarias
                        </h4>
                        <div className="space-y-3">
                          <div className="p-3 bg-orange-50 rounded-xl border-2 border-orange-100 hover:border-[#FF8500] transition-colors cursor-pointer group">
                            <p className="text-xs font-bold text-gray-700 group-hover:text-[#FF8500]">Nueva actualización de tarifas</p>
                            <span className="text-[10px] text-gray-400">Hace 2 min</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className={`h-px ${isDarkMode ? 'bg-slate-800' : 'bg-gray-100'}`} />
                      
                      <div>
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">
                          Generales
                        </h4>
                        <div className="space-y-3 text-center py-4">
                          <p className={`text-xs font-medium italic ${
                            isDarkMode ? 'text-slate-500' : 'text-gray-400'
                          }`}>
                            No hay más notificaciones por ahora
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* --- DROPDOWN PERFIL --- */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
                className={`relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-2xl border-4 transition-all shadow-sm overflow-hidden ${
                  showProfileMenu
                    ? 'bg-[#FF8500] border-[#FF8500] text-white shadow-[#E65100]' 
                    : isDarkMode
                      ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-[#FF8500] hover:border-[#FF8500]'
                      : 'bg-white border-gray-100 text-gray-400 hover:text-[#FF8500] hover:border-[#FF8500]'
                }`}
              >
                {user?.photoURL ? (
                  <div className={`relative w-full h-full transition-opacity ${showProfileMenu ? 'opacity-20' : 'opacity-100'}`}>
                    <Image src={user.photoURL} alt="Perfil" fill className="object-cover" />
                  </div>
                ) : (
                  <Users size={24} strokeWidth={2.5} className={showProfileMenu ? 'text-white' : isDarkMode ? 'text-slate-500' : 'text-gray-300'} />
                )}
                {showProfileMenu && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <UserIcon size={24} strokeWidth={3} className="text-white" />
                  </div>
                )}
              </button>

              <AnimatePresence>
                {showProfileMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className={`absolute right-0 mt-4 w-64 border-4 rounded-[2.5rem] shadow-2xl p-5 z-50 ${
                      isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-gray-100 text-gray-800'
                    }`}
                  >
                    <div className={`pb-4 mb-4 border-b-2 ${isDarkMode ? 'border-slate-800' : 'border-gray-50'}`}>
                      <p className={`text-xs font-black uppercase truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {adminName || 'Admin'}
                      </p>
                      <p className="text-[10px] font-bold text-gray-400 truncate uppercase">
                        {user?.email}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <button
                        onClick={() => {
                          setShowProfileModal(true);
                          setShowProfileMenu(false);
                        }}
                        className={`flex items-center gap-3 w-full p-3 rounded-xl font-black text-xs transition-all group ${
                          isDarkMode ? 'text-slate-300 hover:bg-slate-800' : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        <UserIcon size={18} className="group-hover:text-[#FF8500]" />
                        PERFIL
                      </button>
                      <button
                        onClick={() => {
                          setShowSettingsModal(true);
                          setShowProfileMenu(false);
                        }}
                        className={`flex items-center gap-3 w-full p-3 rounded-xl font-black text-xs transition-all group ${
                          isDarkMode ? 'text-slate-300 hover:bg-slate-800' : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        <Settings size={18} className="group-hover:text-[#FF8500]" />
                        CONFIGURACIÓN
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'inicio' && (
            <motion.div
              key="inicio"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-10"
            >
              {/* KPIs Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {kpis.map((kpi, i) => (
                  <KPICard key={i} {...kpi} delay={i * 0.1} isDarkMode={isDarkMode} />
                ))}
              </div>

              {/* Welcome Banner */}
              <div className="bg-[#FFF5D6] border-4 border-[#FF8500] rounded-[2.5rem] p-10 relative overflow-hidden group">
                <div className="relative z-10">
                  <h2 className="text-3xl font-black text-gray-900 mb-4">¡Tu comunidad está creciendo!</h2>
                  <p className="text-lg text-gray-700 font-medium max-w-xl">
                    Has alcanzado un 20% más de entregas exitosas esta semana. Revisa la administración de precios para optimizar las rutas.
                  </p>
                </div>
                <div className="absolute right-0 bottom-0 p-8 opacity-20 group-hover:scale-110 transition-transform">
                  <TrendingUp size={160} className="text-[#FF8500]" />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'precios' && (
            <motion.div
              key="precios"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`border-4 rounded-[2.5rem] p-6 md:p-12 shadow-xl transition-colors duration-500 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'}`}
            >
              {loadingPricing ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 className="animate-spin text-[#FF8500]" size={48} />
                  <p className="font-bold text-gray-400 uppercase tracking-widest text-sm">Cargando tarifas vigentes...</p>
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-4">
                    <h2 className={`text-2xl sm:text-3xl font-black ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Gestión de Tarifas</h2>
                    <button  
                      onClick={() => handleUpdatePricing()}
                      disabled={updatingPricing}
                      className="bg-[#FF8500] text-white px-8 py-4 rounded-2xl font-black border-b-8 border-[#E65100] active:border-b-0 active:translate-y-2 transition-all flex items-center gap-3 disabled:opacity-50"
                    >
                      {updatingPricing ? <Loader2 className="animate-spin" /> : 'ACTUALIZAR TARIFAS'}
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    {/* Configuración General */}
                    <div className="space-y-6">
                      <h3 className="font-black uppercase tracking-widest text-gray-400 text-xs">Configuración General</h3>
                      <div className={`p-6 rounded-[2rem] border-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
                        <label className="block text-[10px] font-black text-gray-400 uppercase mb-3 ml-1">Porcentaje de Impuestos (IVA/Servicio)</label>
                        <div className="relative">
                          <Percent className="absolute left-4 top-1/2 -translate-y-1/2 text-[#FF8500]" size={20} />
                          <input 
                            type="number" 
                            value={pricingData.taxPercent}
                            onChange={(e) => setPricingData({...pricingData, taxPercent: Number(e.target.value)})}
                            className="w-full pl-12 pr-4 py-3 sm:py-4 rounded-xl bg-white border-4 border-gray-200 focus:border-[#FF8500] outline-none font-black text-lg sm:text-xl"
                          />
                        </div>
                      </div>

                      <h3 className="font-black uppercase tracking-widest text-gray-400 text-xs mt-6">Comisiones de Rider</h3>
                      <div className={`p-6 rounded-[2rem] border-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
                          <div className="flex items-center gap-3 mb-4">
                              <div className="p-2 bg-green-50 rounded-lg text-green-600"><DollarSign size={20} /></div>
                              <span className="font-black uppercase text-sm">Comisión y Retención</span>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                              <div>
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Comisión Servicio (CLP)</label>
                                  <input 
                                      type="number" 
                                      value={pricingData.riderCommission.serviceFeeCLP}
                                      onChange={(e) => setPricingData({...pricingData, riderCommission: {...pricingData.riderCommission, serviceFeeCLP: Number(e.target.value)}})}
                                      className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                                  />
                              </div>
                              <div>
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Retención Impuesto (%)</label>
                                  <input 
                                      type="number" 
                                      value={pricingData.riderCommission.taxPercent}
                                      onChange={(e) => setPricingData({...pricingData, riderCommission: {...pricingData.riderCommission, taxPercent: Number(e.target.value)}})}
                                      className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                                  />
                              </div>
                          </div>
                      </div>
                    </div>

                    {/* Tarifas por Vehículo */}
                    <div className="space-y-6">
                      <h3 className="font-black uppercase tracking-widest text-gray-400 text-xs">Tarifas por Vehículo</h3>
                      
                      {/* Bicicleta */}
                      <div className={`p-6 rounded-[2rem] border-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-purple-50 rounded-lg text-purple-600"><Bike size={20} /></div>
                          <span className="font-black uppercase text-sm">Tarifas Bicicleta</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Precio x Km</label>
                            <input 
                              type="number" 
                              value={pricingData.pricePerKm.bicycle}
                              onChange={(e) => setPricingData({...pricingData, pricePerKm: {...pricingData.pricePerKm, bicycle: Number(e.target.value)}})}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Cobro Mínimo</label>
                            <input 
                              type="number" 
                              value={pricingData.minimumCharge.bicycle}
                              onChange={(e) => setPricingData({...pricingData, minimumCharge: {...pricingData.minimumCharge, bicycle: Number(e.target.value)}})}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Distancia Máx. (Km)</label>
                            <input 
                              type="number"
                              placeholder="Sin límite"
                              value={pricingData.maxDistanceKm.bicycle ?? ''}
                              onChange={(e) => {
                                const value = e.target.value;
                                setPricingData({...pricingData, maxDistanceKm: {...pricingData.maxDistanceKm, bicycle: value === '' ? null : Number(value)}})
                              }}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t-2 border-gray-100 dark:border-slate-700/50">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2 ml-1">Descuento por Distancia</label>
                          <div className="grid grid-cols-2 gap-4">
                              <div>
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Umbral (Km)</label>
                                  <input 
                                      type="number"
                                      placeholder="N/A"
                                      value={pricingData.distanceDiscount.bicycle?.thresholdKm ?? ''}
                                      onChange={(e) => setPricingData(prev => ({ ...prev, distanceDiscount: { ...prev.distanceDiscount, bicycle: { ...(prev.distanceDiscount.bicycle || { reducedPricePerKm: 0 }), thresholdKm: Number(e.target.value) } } }))}
                                      className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                                  />
                              </div>
                              <div>
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Precio Reducido x Km</label>
                                  <input 
                                      type="number"
                                      placeholder="N/A"
                                      value={pricingData.distanceDiscount.bicycle?.reducedPricePerKm ?? ''}
                                      onChange={(e) => setPricingData(prev => ({ ...prev, distanceDiscount: { ...prev.distanceDiscount, bicycle: { ...(prev.distanceDiscount.bicycle || { thresholdKm: 0 }), reducedPricePerKm: Number(e.target.value) } } }))}
                                      className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                                  />
                              </div>
                          </div>
                        </div>
                      </div>

                      {/* Moto */}
                      <div className={`p-6 rounded-[2rem] border-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-[#FFF5D6] rounded-lg text-[#FF8500]"><Package size={20} /></div>
                          <span className="font-black uppercase text-sm">Tarifas Moto</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Precio x Km</label>
                            <input 
                              type="number" 
                              value={pricingData.pricePerKm.motorcycle}
                              onChange={(e) => setPricingData({...pricingData, pricePerKm: {...pricingData.pricePerKm, motorcycle: Number(e.target.value)}})}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Cobro Mínimo</label>
                            <input 
                              type="number" 
                              value={pricingData.minimumCharge.motorcycle}
                              onChange={(e) => setPricingData({...pricingData, minimumCharge: {...pricingData.minimumCharge, motorcycle: Number(e.target.value)}})}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Distancia Máx. (Km)</label>
                            <input 
                              type="number"
                              placeholder="Sin límite"
                              value={pricingData.maxDistanceKm.motorcycle ?? ''}
                              onChange={(e) => {
                                const value = e.target.value;
                                setPricingData({...pricingData, maxDistanceKm: {...pricingData.maxDistanceKm, motorcycle: value === '' ? null : Number(value)}})
                              }}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t-2 border-gray-100 dark:border-slate-700/50">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2 ml-1">Descuento por Distancia</label>
                          <div className="grid grid-cols-2 gap-4">
                              <div>
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Umbral (Km)</label>
                                  <input 
                                      type="number"
                                      placeholder="N/A"
                                      value={pricingData.distanceDiscount.motorcycle?.thresholdKm ?? ''}
                                      onChange={(e) => setPricingData(prev => ({ ...prev, distanceDiscount: { ...prev.distanceDiscount, motorcycle: { ...(prev.distanceDiscount.motorcycle || { reducedPricePerKm: 0 }), thresholdKm: Number(e.target.value) } } }))}
                                      className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                                  />
                              </div>
                              <div>
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Precio Reducido x Km</label>
                                  <input 
                                      type="number"
                                      placeholder="N/A"
                                      value={pricingData.distanceDiscount.motorcycle?.reducedPricePerKm ?? ''}
                                      onChange={(e) => setPricingData(prev => ({ ...prev, distanceDiscount: { ...prev.distanceDiscount, motorcycle: { ...(prev.distanceDiscount.motorcycle || { thresholdKm: 0 }), reducedPricePerKm: Number(e.target.value) } } }))}
                                      className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                                  />
                              </div>
                          </div>
                        </div>
                      </div>

                      {/* Auto */}
                      <div className={`p-6 rounded-[2rem] border-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><Car size={20} /></div>
                          <span className="font-black uppercase text-sm">Tarifas Auto</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Precio x Km</label>
                            <input 
                              type="number" 
                              value={pricingData.pricePerKm.car}
                              onChange={(e) => setPricingData({...pricingData, pricePerKm: {...pricingData.pricePerKm, car: Number(e.target.value)}})}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Cobro Mínimo</label>
                            <input 
                              type="number" 
                              value={pricingData.minimumCharge.car}
                              onChange={(e) => setPricingData({...pricingData, minimumCharge: {...pricingData.minimumCharge, car: Number(e.target.value)}})}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Distancia Máx. (Km)</label>
                            <input 
                              type="number"
                              placeholder="Sin límite"
                              value={pricingData.maxDistanceKm.car ?? ''}
                              onChange={(e) => {
                                const value = e.target.value;
                                setPricingData({...pricingData, maxDistanceKm: {...pricingData.maxDistanceKm, car: value === '' ? null : Number(value)}})
                              }}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t-2 border-gray-100 dark:border-slate-700/50">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2 ml-1">Descuento por Distancia</label>
                          <div className="grid grid-cols-2 gap-4">
                              <div>
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Umbral (Km)</label>
                                  <input
                                      type="number"
                                      placeholder="N/A"
                                      value={pricingData.distanceDiscount.car?.thresholdKm ?? ''}
                                      onChange={(e) => setPricingData(prev => ({ ...prev, distanceDiscount: { ...prev.distanceDiscount, car: { ...(prev.distanceDiscount.car || { reducedPricePerKm: 0 }), thresholdKm: Number(e.target.value) } } }))}
                                      className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                                  />
                              </div>
                              <div>
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Precio Reducido x Km</label>
                                  <input
                                      type="number"
                                      placeholder="N/A"
                                      value={pricingData.distanceDiscount.car?.reducedPricePerKm ?? ''}
                                      onChange={(e) => setPricingData(prev => ({ ...prev, distanceDiscount: { ...prev.distanceDiscount, car: { ...(prev.distanceDiscount.car || { thresholdKm: 0 }), reducedPricePerKm: Number(e.target.value) } } }))}
                                      className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                                  />
                              </div>
                          </div>
                        </div>
                      </div>

                      {/* Camión */}
                      <div className={`p-6 rounded-[2rem] border-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-yellow-50 rounded-lg text-yellow-600"><Truck size={20} /></div>
                          <span className="font-black uppercase text-sm">Tarifas Camión</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Precio x Km</label>
                            <input 
                              type="number" 
                              value={pricingData.pricePerKm.truck}
                              onChange={(e) => setPricingData({...pricingData, pricePerKm: {...pricingData.pricePerKm, truck: Number(e.target.value)}})}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Cobro Mínimo</label>
                            <input 
                              type="number" 
                              value={pricingData.minimumCharge.truck}
                              onChange={(e) => setPricingData({...pricingData, minimumCharge: {...pricingData.minimumCharge, truck: Number(e.target.value)}})}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Distancia Máx. (Km)</label>
                            <input 
                              type="number"
                              placeholder="Sin límite"
                              value={pricingData.maxDistanceKm.truck ?? ''}
                              onChange={(e) => {
                                const value = e.target.value;
                                setPricingData({...pricingData, maxDistanceKm: {...pricingData.maxDistanceKm, truck: value === '' ? null : Number(value)}})
                              }}
                              className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                            />
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t-2 border-gray-100 dark:border-slate-700/50">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2 ml-1">Descuento por Distancia</label>
                          <div className="grid grid-cols-2 gap-4">
                              <div>
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Umbral (Km)</label>
                                  <input 
                                      type="number"
                                      placeholder="N/A"
                                      value={pricingData.distanceDiscount.truck?.thresholdKm ?? ''}
                                      onChange={(e) => setPricingData(prev => ({ ...prev, distanceDiscount: { ...prev.distanceDiscount, truck: { ...(prev.distanceDiscount.truck || { reducedPricePerKm: 0 }), thresholdKm: Number(e.target.value) } } }))}
                                      className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                                  />
                              </div>
                              <div>
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 ml-1">Precio Reducido x Km</label>
                                  <input 
                                      type="number"
                                      placeholder="N/A"
                                      value={pricingData.distanceDiscount.truck?.reducedPricePerKm ?? ''}
                                      onChange={(e) => setPricingData(prev => ({ ...prev, distanceDiscount: { ...prev.distanceDiscount, truck: { ...(prev.distanceDiscount.truck || { thresholdKm: 0 }), reducedPricePerKm: Number(e.target.value) } } }))}
                                      className="w-full p-2.5 sm:p-3 rounded-xl border-2 border-gray-200 font-bold text-sm sm:text-base"
                                  />
                              </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {activeTab === 'perfiles' && (
            <motion.div
              key="perfiles"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`border-4 rounded-[2.5rem] overflow-hidden shadow-xl transition-colors duration-500 ${
                isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'
              }`}
            >
              {/* Header de la Tabla */}
              <div className="p-4 md:p-8 border-b-4 border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-grow max-w-md">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input 
                    type="text"
                    placeholder="Buscar por correo o UID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`w-full pl-12 pr-4 py-3 rounded-xl border-2 outline-none transition-all font-bold ${
                      isDarkMode 
                        ? 'bg-slate-800 border-slate-700 text-white focus:border-[#FF8500]' 
                        : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-[#FF8500]'
                    }`}
                  />
                </div>
                <button className="bg-[#FF8500] text-white px-6 py-3 rounded-xl font-black border-b-4 border-[#E65100] active:border-0 active:translate-y-1 transition-all flex items-center justify-center gap-2">
                  <UserPlus size={20} strokeWidth={3} />
                  AGREGAR USUARIO
                </button>
              </div>

              {/* Barra de Filtros Organizativos y Descarte */}
              <div className={`px-4 md:px-8 py-4 border-b-4 flex items-center justify-between gap-4 overflow-x-auto scrollbar-hide ${
                isDarkMode ? 'border-slate-800 bg-slate-900/50' : 'border-gray-50 bg-gray-50/30'
              }`}>
                <div className="flex items-center gap-2">
                  <Filter size={16} className="text-gray-400 mr-2" />
                  {(['TODOS', 'ADMINISTRADOR', 'HERO', 'RIDER'] as const).map((role) => (
                    <button
                      key={role}
                      onClick={() => setFilterRole(role)}
                      className={`px-4 py-2 rounded-xl font-black text-[10px] uppercase transition-all flex items-center gap-2 whitespace-nowrap ${
                        filterRole === role 
                          ? 'bg-[#FF8500] text-white shadow-lg shadow-orange-500/20' 
                          : isDarkMode ? 'text-slate-400 hover:bg-slate-800' : 'text-gray-400 hover:bg-gray-100'
                      }`}
                    >
                      {role}
                      <span className={`px-1.5 py-0.5 rounded-md text-[8px] ${
                        filterRole === role ? 'bg-white/20' : isDarkMode ? 'bg-slate-800' : 'bg-gray-200'
                      }`}>
                        {roleCounts[role]}
                      </span>
                    </button>
                  ))}
                </div>

                {(searchTerm || filterRole !== 'TODOS') && (
                  <button 
                    onClick={() => { setSearchTerm(''); setFilterRole('TODOS'); }}
                    className="flex items-center gap-2 text-[10px] font-black text-red-500 hover:text-red-600 transition-colors uppercase shrink-0"
                  >
                    <RotateCcw size={14} />
                    Limpiar Filtros
                  </button>
                )}
              </div>

              {/* Tabla Estilo Firebase */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`uppercase text-[10px] font-black tracking-widest ${isDarkMode ? 'text-slate-500 bg-slate-950/30' : 'text-gray-400 bg-gray-50/50'}`}>
                      <th className="px-8 py-4">Usuario</th>
                      <th className="px-8 py-4">Identificador</th>
                      <th className="px-8 py-4">Proveedores</th>
                      <th className="px-8 py-4">Fecha de creación</th>
                      <th className="px-8 py-4">Último inicio de sesión</th>
                      <th className="px-8 py-4">UID del usuario</th>
                      <th className="px-8 py-4 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-gray-50">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-8 py-20 text-center">
                          <div className="flex flex-col items-center gap-4 text-gray-400">
                            <Search size={48} strokeWidth={1} />
                            <p className="font-bold uppercase tracking-widest text-xs">No se encontraron usuarios con estos filtros</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={u.uid} className={`group transition-colors ${isDarkMode ? 'hover:bg-slate-800/50 divide-slate-800' : 'hover:bg-orange-50/30 divide-gray-50'}`}>
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-2 flex-wrap">
                              {u.role?.map((r: string) => (
                                <span 
                                  key={r}
                                  className={`text-[9px] font-black px-2 py-0.5 rounded-md border-2 ${
                                    r === 'ADMINISTRADOR' 
                                      ? 'bg-red-50 border-red-200 text-red-600' 
                                      : r === 'HERO' 
                                        ? 'bg-blue-50 border-blue-200 text-blue-600'
                                        : 'bg-green-50 border-green-200 text-green-600'
                                  }`}
                                >
                                  {r}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-gray-100 relative overflow-hidden flex items-center justify-center text-gray-400 group-hover:text-[#FF8500] transition-colors border-2 border-gray-100">
                                {u.photo ? <Image src={u.photo} alt="P" fill className="object-cover" /> : <UserIcon size={16} />}
                              </div>
                              <div className="flex flex-col">
                                <span className="font-bold text-sm leading-tight">{u.name}</span>
                                <span className="text-[10px] text-gray-400 font-medium">{u.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-2">
                              {u.provider === 'password' ? (
                                <div title="Email/Password" className="p-1.5 bg-gray-100 rounded-md text-gray-500">
                                  <Lock size={14} />
                                </div>
                              ) : (
                                <div title="Google" className="p-1.5 bg-blue-50 rounded-md text-blue-600 font-black text-[10px]">
                                  G
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
                              <Calendar size={14} />
                              {u.created}
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                              u.lastSignIn === 'Hoy' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                            }`}>
                              {u.lastSignIn}
                            </span>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-2 font-mono text-[10px] text-gray-400 bg-gray-50 dark:bg-slate-800 px-2 py-1 rounded-md w-fit">
                              <Fingerprint size={12} />
                              {u.uid}
                            </div>
                          </td>
                          <td className="px-8 py-5 text-center">
                            <button className="p-2 hover:bg-white rounded-lg transition-all text-gray-400 hover:text-red-500 shadow-none hover:shadow-sm">
                              <MoreVertical size={20} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              
              {/* Footer de la Tabla */}
              <div className={`p-6 text-center border-t-2 ${isDarkMode ? 'border-slate-800' : 'border-gray-50'}`}>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Mostrando {authUsers.length} usuarios de la base de datos de autenticación
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* --- MINI CONTADOR DE SESIÓN --- */}
      {isMounted && isCounterVisible && (
        <div className={`fixed bottom-6 right-6 z-40 backdrop-blur-sm border-4 rounded-full py-2.5 px-6 shadow-xl flex items-center gap-4 transition-all ${
          isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-gray-50'
        }`}>
          <div className="flex items-center gap-3">
            <ShieldAlert size={16} className="text-[#FF8500]" />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest whitespace-nowrap">
              Sesión: <span className={`text-base ml-1 tabular-nums ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{formatTime(timeLeft)}</span>
            </p>
          </div>
          <div className={`w-px h-4 ${isDarkMode ? 'bg-slate-700' : 'bg-gray-200'}`} />
          <button 
            onClick={() => setShowWarning(true)}
            className="text-[10px] font-bold text-[#FF8500] hover:text-[#E65100] underline underline-offset-2 transition-colors whitespace-nowrap"
          >
            INFO
          </button>
        </div>
      )}

      {/* --- MODAL DE AVISO DE SESIÓN --- */}
      <AnimatePresence>
        {showWarning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white border-4 border-[#FF8500] rounded-[2rem] p-8 max-w-sm w-full shadow-2xl text-center"
            >
              <div className="bg-[#FFF5D6] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldAlert className="text-[#FF8500]" size={40} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2 uppercase">Sesión por expirar</h3>
              <p className="text-gray-600 font-medium mb-6">
                Por razones de seguridad y encriptación, tu sesión se cerrará automáticamente en:
                <span className="block text-[#FF8500] text-3xl font-black mt-2">{formatTime(timeLeft)}</span>
              </p>
              <button 
                onClick={() => setShowWarning(false)}
                className="w-full bg-gray-900 text-white font-black py-4 rounded-xl border-b-4 border-gray-700 active:border-0 active:translate-y-1 transition-all"
              >
                ENTENDIDO
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MODAL DE PERFIL --- */}
      <AnimatePresence>
        {showProfileModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
              className={`border-4 rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl relative overflow-hidden transition-colors ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-gray-100 text-gray-800'
              }`}
            >
              <div className="relative z-10">
                <div className={`w-24 h-24 rounded-[2rem] border-4 border-[#FF8500] mx-auto mb-6 overflow-hidden flex items-center justify-center ${
                  isDarkMode ? 'bg-slate-800' : 'bg-gray-50'
                }`}>
                   {user?.photoURL ? <Image src={user.photoURL} alt="Avatar" width={96} height={96} /> : <UserIcon size={40} className="text-gray-300" />}
                </div>
                <h3 className="text-2xl font-black text-center mb-8 uppercase tracking-tight">Información del Héroe</h3>
                <div className="space-y-4">
                  <div className={`p-4 rounded-2xl border-2 ${
                    isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'
                  }`}>
                    <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Nombre Completo</p>
                    <p className="font-bold">{adminName || 'No configurado'}</p>
                  </div>
                  <div className={`p-4 rounded-2xl border-2 ${
                    isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'
                  }`}>
                    <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Correo Electrónico</p>
                    <p className="font-bold">{user?.email}</p>
                  </div>
                  <div className={`p-4 rounded-2xl border-2 ${
                    isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'
                  }`}>
                    <p className="text-[10px] font-black text-gray-400 uppercase mb-1">ID de Administrador</p>
                    <p className="text-xs font-mono text-gray-500 break-all">{user?.uid}</p>
                  </div>
                </div>
                <button onClick={() => setShowProfileModal(false)} className="w-full mt-8 bg-[#FF8500] text-white font-black py-4 rounded-2xl border-b-4 border-[#E65100] active:border-0 active:translate-y-1 transition-all">
                  CERRAR PERFIL
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MODAL DE CONFIGURACIÓN --- */}
      <AnimatePresence>
        {showSettingsModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
              className={`border-4 rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl transition-colors ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-gray-100 text-gray-800'
              }`}
            >
              <h3 className="text-2xl font-black mb-8 uppercase tracking-tight">Preferencias del Sistema</h3>
              <div className="space-y-6">
                <SettingToggle 
                  label="Modo Oscuro (Beta)" 
                  desc="Cambia la interfaz a colores profundos." 
                  checked={isDarkMode} 
                  onChange={setIsDarkMode} 
                />
                <SettingToggle 
                  label="Notificaciones" 
                  desc="Recibe notificaciones al instante." 
                  checked={notificationsEnabled} 
                  onChange={handleNotificationToggle} 
                />
                <SettingToggle 
                  label="Contador de Sesión" 
                  desc="Mostrar u ocultar el widget de expiración." 
                  checked={isCounterVisible} 
                  onChange={setIsCounterVisible} 
                />
              </div>
              <button onClick={() => setShowSettingsModal(false)} className="w-full mt-10 bg-gray-900 text-white font-black py-4 rounded-2xl border-b-4 border-gray-700 active:border-0 active:translate-y-1 transition-all">
                GUARDAR CAMBIOS
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MODAL DE AVISO DE SECCIÓN EN DESARROLLO --- */}
      <AnimatePresence>
        {showPerfilesWarningModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white border-4 border-blue-500 rounded-[2rem] p-8 max-w-sm w-full shadow-2xl text-center"
            >
              <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Lock className="text-blue-600" size={40} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2 uppercase">En Desarrollo</h3>
              <p className="text-gray-600 font-medium mb-6">
                Este apartado se encuentra actualmente en desarrollo y estará disponible próximamente.
              </p>
              <button
                onClick={() => setShowPerfilesWarningModal(false)}
                className="w-full bg-gray-900 text-white font-black py-4 rounded-xl border-b-4 border-gray-700 active:border-0 active:translate-y-1 transition-all"
              >
                ENTENDIDO
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MODAL DE ESTADO DE ACTUALIZACIÓN DE TARIFAS --- */}
      <AnimatePresence>
        {updateStatus?.open && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
              className={`border-4 rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl text-center ${
                updateStatus.success ? 'border-green-500' : 'border-red-500'
              } ${isDarkMode ? 'bg-slate-900' : 'bg-white'}`}
            >
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${
                updateStatus.success ? 'bg-green-100' : 'bg-red-100'
              }`}>
                {updateStatus.success ? (
                  <CheckCircle className="text-green-600" size={40} />
                ) : (
                  <ShieldAlert className="text-red-600" size={40} />
                )}
              </div>
              <h3 className={`text-2xl font-black mb-2 uppercase ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{updateStatus.success ? 'Éxito' : 'Error'}</h3>
              <p className={`font-medium mb-8 ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}>{updateStatus.message}</p>
              <button onClick={() => setUpdateStatus(null)} className="w-full bg-gray-900 text-white font-black py-4 rounded-2xl border-b-4 border-gray-700 active:border-0 active:translate-y-1 transition-all">
                CERRAR
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  ) : null;
};

// --- COMPONENTES AUXILIARES ---

const SettingToggle = ({ label, desc, checked, onChange }: any) => (
  <div className="flex items-center justify-between gap-4">
    <div>
      <p className="font-black text-sm uppercase">{label}</p>
      <p className="text-[10px] text-gray-400 font-medium">{desc}</p>
    </div>
    <label className="relative inline-flex items-center cursor-pointer">
      <input 
        type="checkbox" 
        className="sr-only peer" 
        checked={checked} 
        onChange={(e) => onChange(e.target.checked)} 
      />
      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF8500]"></div>
    </label>
  </div>
);

const SidebarItem = ({ icon, label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-base lg:text-lg transition-all ${
      active 
        ? 'bg-[#FF8500] text-white shadow-[0px_8px_0px_0px_#E65100] -translate-y-1' 
        : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600 dark:hover:bg-slate-800 dark:hover:text-slate-300'
    }`}
  >
    {React.cloneElement(icon, { strokeWidth: 3 })}
    <span className="uppercase tracking-wide">{label}</span>
  </button>
);

const KPICard = ({ title, value, icon, change, color, delay, isDarkMode }: any) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay }}
    whileHover={{ y: -8 }}
    className={`border-4 p-8 rounded-[2rem] shadow-sm hover:shadow-xl transition-all relative overflow-hidden ${
      isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'
    }`}
  >
    <div className="flex justify-between items-start mb-6">
      <div className={`p-4 rounded-2xl text-[#FF8500] ${isDarkMode ? 'bg-slate-800' : 'bg-gray-50'}`}>
        {React.cloneElement(icon, { size: 32, strokeWidth: 2.5 })}
      </div>
      <div className={`flex items-center gap-1 font-black text-sm ${color} bg-opacity-10 bg-current px-3 py-1 rounded-full`}>
        <ArrowUpRight size={16} />
        {change}
      </div>
    </div>
    <div>
      <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-1">{title}</p>
      <h3 className={`text-4xl font-black ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{value}</h3>
    </div>
    <div className="absolute -right-4 -bottom-4 opacity-5 rotate-12">
       {React.cloneElement(icon, { size: 100 })}
    </div>
  </motion.div>
);

export default DashboardClient;