'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Truck, MapPin, ArrowRight, CheckCircle, Menu, X } from 'lucide-react';
import Link from 'next/link';

const HeroLanding = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Configuración de burbujas para el fondo animado
  const bubbles = [
    { size: 400, color: 'bg-[#FF8500]', x: '5%', y: '10%', delay: 0 },
    { size: 300, color: 'bg-[#FFF5D6]', x: '85%', y: '15%', delay: 2 },
    { size: 350, color: 'bg-[#E65100]', x: '75%', y: '75%', delay: 4 },
    { size: 250, color: 'bg-gray-200', x: '15%', y: '65%', delay: 1 },
  ];

  // Botones reutilizables para Desktop y Mobile
  const storeButtons = (
    <>
      <motion.button 
        whileHover={{ y: -4 }}
        className="flex items-center justify-center gap-3 bg-black text-white px-5 py-3 rounded-xl border-b-4 border-gray-800 active:border-b-0 active:translate-y-1 transition-all w-full sm:w-auto"
      >
         <div className="relative w-6 h-6">
            <Image src="/appstore.png" alt="Apple" fill className="object-contain" />
         </div> 
         <div className="text-left">
            <div className="text-[10px] font-bold">Download on </div>
            <div className="text-sm font-black leading-none">App Store</div>
         </div>
      </motion.button>

      <motion.button 
        whileHover={{ y: -4 }}
        className="flex items-center justify-center gap-3 bg-[#FF8500] text-white px-5 py-3 rounded-xl border-b-4 border-[#E65100] active:border-b-0 active:translate-y-1 transition-all w-full sm:w-auto"
      >
         <div className="relative w-6 h-6">
            <Image src="/playstore.png" alt="Google Play" fill className="object-contain" />
         </div>
         <div className="text-left">
            <div className="text-[10px] font-bold">GET IT ON</div>
            <div className="text-sm font-black leading-none">Google Play</div>
         </div>
      </motion.button>
    </>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-gray-800 font-sans selection:bg-[#FF8500] selection:text-white overflow-x-hidden relative">
      
      {/* --- FONDO ANIMADO --- */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {bubbles.map((bubble, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full mix-blend-multiply filter blur-3xl opacity-25 ${bubble.color}`}
            style={{ width: bubble.size, height: bubble.size, left: bubble.x, top: bubble.y }}
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 20 + i * 5,
              repeat: Infinity,
              repeatType: "mirror",
              ease: "easeInOut",
              delay: bubble.delay,
            }}
          />
        ))}
      </div>
      
      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#FFFBE6]/95 backdrop-blur-md border-b-4 border-[#FF8500] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-24">
            {/* Logo Placeholder */}
            <div className="flex-shrink-0 flex items-center cursor-pointer hover:scale-105 transition-transform duration-300">
              <div className="relative w-48 h-16 md:w-80 md:h-20">
                 <Image 
                   src="/logo_1.png" 
                   alt="Logo The Hero" 
                   fill
                   className="object-contain"
                 />
              </div>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-6">
              <a href="#features" className="px-5 py-2.5 rounded-xl font-black text-gray-800 text-lg hover:bg-[#FF8500] hover:text-white transition-all duration-300">
                ¿Cómo funciona?
              </a>
              <a href="#drivers" className="px-5 py-2.5 rounded-xl font-black text-gray-800 text-lg hover:bg-[#FF8500] hover:text-white transition-all duration-300">
                Ser Rider
              </a>
              <Link href="/login" className="px-5 py-2.5 rounded-xl font-black text-white bg-gray-900 text-lg hover:bg-gray-800 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5">
                Iniciar Sesión
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-[#FF8500] p-2 hover:bg-[#FF8500]/10 rounded-lg transition-colors"
              >
                {isMobileMenuOpen ? <X size={32} strokeWidth={3} /> : <Menu size={32} strokeWidth={3} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#FFFBE6] border-t-4 border-[#FF8500] overflow-hidden shadow-xl"
            >
              <div className="flex flex-col p-6 space-y-4">
                <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-3 rounded-xl font-black text-gray-800 text-xl hover:bg-[#FF8500] hover:text-white transition-all">
                  ¿Cómo funciona?
                </a>
                <a href="#drivers" onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-3 rounded-xl font-black text-gray-800 text-xl hover:bg-[#FF8500] hover:text-white transition-all">
                  Ser Rider
                </a>
                <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-3 rounded-xl font-black text-white bg-gray-900 text-xl text-center shadow-md active:scale-95 transition-all">
                  Iniciar Sesión
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <div className="relative z-10">
      {/* --- HERO SECTION --- */}
      <section className="pt-32 pb-12 md:pt-40 md:pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          
          {/* Texto Hero */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-black leading-tight text-gray-900 mb-4 md:mb-6">
              Transforma lo que ya no usas <br/>
              <span className="text-[#FF8500] drop-shadow-sm">en soluciones para quien lo necesita.</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-6 md:mb-8 font-medium max-w-lg">
              Conectamos personas que quieren dar con aquellas que necesitan recibir. Una plataforma simple y segura para que tus donaciones lleguen a quienes más lo valoran, con un servicio de flete que lo hace posible.
            </p>
            
            {/* Botones Desktop (Ocultos en móvil) */}
            <div className="hidden lg:flex flex-col sm:flex-row gap-4">
              {storeButtons}
            </div>
          </motion.div>

          {/* Imagen Hero (Animada) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="relative flex flex-col items-center justify-center"
          >
            {/* Círculo decorativo de fondo */}
            <div className="absolute w-[500px] h-[500px] bg-[#FFF5D6] rounded-full filter blur-3xl opacity-70 -z-10 animate-pulse"></div>
            
            {/* Mockup Teléfono */}
            <div className="relative w-[270px] h-[600px] sm:w-[315px] sm:h-[700px] md:w-[360px] md:h-[800px] bg-gray-900 rounded-[2.5rem] md:rounded-[3rem] border-[6px] md:border-[8px] border-gray-900 shadow-2xl flex flex-col overflow-hidden transform -rotate-6 hover:rotate-0 transition-all duration-500">
                {/* Notch */}
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-7 bg-gray-900 rounded-b-2xl z-20"></div>
                
                {/* Pantalla */}
                <div className="w-full h-full bg-white relative overflow-hidden">
                     <Image 
                        src="/mockup.jpeg" 
                        alt="App Mockup" 
                        fill
                        className="object-cover"
                     />
                </div>
            </div>

            {/* Botones Mobile (Debajo del mockup) */}
            <div className="flex lg:hidden flex-col sm:flex-row gap-4 mt-8 w-full max-w-xs">
              {storeButtons}
            </div>
            
            {/* Elemento flotante 1 */}
            <motion.div 
                animate={{ y: [0, -20, 0] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className="absolute top-20 right-0 md:-right-4 w-20 h-20 bg-white rounded-2xl border-4 border-[#FF8500] shadow-[4px_4px_0px_0px_#E65100] flex items-center justify-center z-20"
            >
                <Truck className="text-[#FF8500]" size={32} />
            </motion.div>

             {/* Elemento flotante 2 */}
             <motion.div 
                animate={{ y: [0, 20, 0] }}
                transition={{ repeat: Infinity, duration: 4, delay: 1 }}
                className="absolute bottom-32 left-0 md:-left-4 w-16 h-16 bg-[#FFF5D6] rounded-2xl border-4 border-[#E65100] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] flex items-center justify-center z-20"
            >
                <ShoppingBag className="text-[#E65100]" size={28} />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* --- CINTA MARCAS --- */}
      <div className="bg-[#FF8500] py-4 rotate-1 scale-105 shadow-lg overflow-hidden">
        <div className="flex justify-center items-center gap-12 md:gap-24 text-white font-black text-2xl uppercase tracking-widest whitespace-nowrap animate-marquee">
          <span>Fácil</span> • <span>Rápido</span> • <span>Seguro</span> • <span>Solidario</span> • <span>Para Todos</span>
        </div>
      </div>

      {/* --- FEATURES SECTION --- */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-gray-900 mb-4">Una nueva forma de conectar</h2>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">Facilitamos el proceso de donar y recibir artículos de segunda mano. Nuestra comunidad se basa en la confianza y el deseo de dar una nueva vida a las cosas.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <FeatureCard 
            icon={<ShoppingBag size={40} className="text-[#FFF5D6]" />}
            title="Publica tu Donación"
            desc="Toma una foto de lo que ya no usas y súbelo en segundos. Tu donación puede ser el tesoro de otra persona."
            color="bg-[#FF8500]"
          />
          {/* Feature 2 */}
          <FeatureCard 
            icon={<Truck size={40} className="text-[#FF8500]" />}
            title="Coordinamos el Envío"
            desc="Olvídate de la logística. Un RIDER de nuestra red pasará a buscar la donación y la entregará de forma segura."
            color="bg-gray-900"
            textColor="text-white"
          />
          {/* Feature 3 */}
          <FeatureCard 
            icon={<MapPin size={40} className="text-[#FFF5D6]" />}
            title="Recibe lo que Necesitas"
            desc="Explora las donaciones disponibles en tu comunidad y solicita lo que te haga falta. Simple, rápido y solidario."
            color="bg-[#E65100]"
          />
        </div>
      </section>

      {/* --- HOW IT WORKS --- */}
      <section className="bg-[#FFF5D6] py-24 rounded-[3rem] mx-4 md:mx-8 mb-20 relative overflow-hidden">
         {/* Decoración de fondo */}
         <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF8500] rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
         
         <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-4xl font-black text-[#E65100] mb-12">¿Cómo funciona?</h2>
            
            <div className="flex flex-col md:flex-row justify-center items-center gap-8 relative z-10">
                <Step number="1" title="Publica" desc="Sube el artículo que quieres donar." />
                <ArrowRight className="hidden md:block text-[#FF8500] w-12 h-12" />
                <Step number="2" title="Conecta" desc="Alguien necesita tu donación." />
                <ArrowRight className="hidden md:block text-[#FF8500] w-12 h-12" />
                <Step number="3" title="Hero Recoge" desc="Un RIDER pasa por él." />
                <ArrowRight className="hidden md:block text-[#FF8500] w-12 h-12" />
                <Step number="4" title="Entrega" desc="El beneficiario lo recibe en su puerta." />
            </div>
         </div>
      </section>

      {/* --- DRIVER CTA SECTION --- */}
      <section id="drivers" className="py-20 max-w-5xl mx-auto px-4">
        <div className="bg-white border-4 border-gray-100 rounded-[2.5rem] p-8 md:p-16 shadow-xl flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 text-left">
                <div className="inline-block bg-[#E65100] text-white px-3 py-1 rounded-lg font-bold text-xs mb-4 uppercase tracking-wide">
                    ¿Tienes un vehículo, moto o bicicleta?
                </div>
                <h2 className="text-4xl font-black text-gray-900 mb-6">Conviértete en RIDER</h2>
                <p className="text-lg text-gray-600 mb-8">
                    Únete a nuestra comunidad. Tú decides tus horarios y zonas. Gana dinero por cada entrega realizada de forma segura.
                </p>
                <ul className="space-y-3 mb-8">
                    <li className="flex items-center gap-2 font-medium"><CheckCircle size={20} className="text-[#FF8500]"/> Flexibilidad total</li>
                    <li className="flex items-center gap-2 font-medium"><CheckCircle size={20} className="text-[#FF8500]"/> Rutas optimizadas</li>
                    <li className="flex items-center gap-2 font-medium"><CheckCircle size={20} className="text-[#FF8500]"/> Comunidad solidaria</li>
                </ul>
                <button className="bg-gray-900 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transition shadow-lg">
                    Registrarme como RIDER
                </button>
            </div>
            <div className="flex-1 relative">
                 {/* Imagen del mapa de la app */}
                 <div className="w-full h-80 rounded-3xl overflow-hidden relative border-4 border-gray-100">
                     <Image 
                        src="/map.jpeg" 
                        alt="Mapa App Driver" 
                        fill
                        className="object-cover"
                     />
                 </div>
                 {/* Badge flotante */}
                 <div className="absolute bottom-4 -left-6 bg-[#FF8500] text-white p-4 rounded-xl shadow-lg font-bold border-4 border-white transform -rotate-6">
                    Ganancias Claras
                 </div>
            </div>
        </div>
      </section>

      {/* --- MISIÓN, VISIÓN Y VALORES --- */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-gray-900 mb-4">Nuestro Propósito</h2>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">Construyendo una comunidad solidaria a través de la economía circular</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* MISIÓN */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white border-4 border-gray-100 rounded-[2.5rem] p-8 md:p-12 shadow-xl"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-[#FF8500] rounded-full flex items-center justify-center">
                <span className="text-white font-black text-2xl">M</span>
              </div>
              <h3 className="text-3xl font-black text-gray-900">MISIÓN</h3>
            </div>
            <p className="text-lg text-gray-600 leading-relaxed">
              Impulsar una economía solidaria y circular que permita que lo que para unos ya no tiene uso se convierta en soluciones para otros, reduciendo el desperdicio y promoviendo el bienestar colectivo mediante acciones concretas de ayuda y cooperación.
            </p>
          </motion.div>

          {/* VISIÓN */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white border-4 border-gray-100 rounded-[2.5rem] p-8 md:p-12 shadow-xl"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center">
                <span className="text-white font-black text-2xl">V</span>
              </div>
              <h3 className="text-3xl font-black text-gray-900">VISIÓN</h3>
            </div>
            <p className="text-lg text-gray-600 leading-relaxed">
              Fortalecer la solidaridad social mediante una plataforma digital que permita facilitar bienes, recursos y objetos que para algunos ya no resultan útiles o funcionales puedan convertirse en una oportunidad de apoyo y solución para otros, impulsando una economía solidaria y circular que reduce el desperdicio y genera impacto social en beneficio de quienes más lo necesitan.
            </p>
          </motion.div>
        </div>

        {/* VALORES */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-[#FFF5D6] border-4 border-[#FF8500] rounded-[2.5rem] p-8 md:p-12"
        >
          <h3 className="text-3xl font-black text-[#E65100] mb-8 text-center">NUESTROS VALORES</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {[
              { title: "Solidaridad", color: "bg-[#FF8500]" },
              { title: "Transparencia", color: "bg-gray-900" },
              { title: "Circularidad", color: "bg-[#E65100]" },
              { title: "Accesibilidad", color: "bg-[#FF8500]" },
              { title: "Colaboración", color: "bg-gray-900" },
              { title: "Inclusión", color: "bg-[#E65100]" }
            ].map((valor, index) => (
              <div key={index} className="text-center">
                <div className={`w-20 h-20 ${valor.color} rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                  <span className="text-white font-black text-lg">
                    {valor.title.charAt(0)}
                  </span>
                </div>
                <h4 className="font-black text-gray-900 text-sm">{valor.title}</h4>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-gray-900 text-white py-12 border-t-8 border-[#FF8500]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3">
                 <div className="relative w-10 h-10 bg-white rounded-lg flex items-center justify-center overflow-hidden">
                    <Image 
                        src="/wheel.png" 
                        alt="Logo Footer" 
                        fill
                        className="object-contain p-1"
                    />
                 </div>
                 <span className="font-bold text-xl">THE HERO</span>
            </div>
            
            {/* Social Media Icons */}
            <div className="flex gap-5">
                <a href="https://www.facebook.com/share/1Fa63SbU2f/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" className="hover:scale-110 transition-transform">
                    <div className="relative w-6 h-6">
                        <Image src="/facebook.png" alt="Facebook" fill className="object-contain" />
                    </div>
                </a>
                <a href="https://www.instagram.com/theheroprojects?igsh=MXRrZ2pncmltYmZydQ%3D%3D&utm_source=qr" target="_blank" rel="noopener noreferrer" className="hover:scale-110 transition-transform">
                    <div className="relative w-6 h-6">
                        <Image src="/instagram.png" alt="Instagram" fill className="object-contain" />
                    </div>
                </a>
                <a href="https://www.tiktok.com/@theheroprojects?_r=1&_t=ZS-93s9CWdOsKe" target="_blank" rel="noopener noreferrer" className="hover:scale-110 transition-transform">
                    <div className="relative w-6 h-6">
                        <Image src="/tiktok.png" alt="TikTok" fill className="object-contain" />
                    </div>
                </a>
                <a href="https://www.linkedin.com/company/theheroprojects/" target="_blank" rel="noopener noreferrer" className="hover:scale-110 transition-transform">
                    <div className="relative w-6 h-6">
                        <Image src="/linkedin.png" alt="LinkedIn" fill className="object-contain" />
                    </div>
                </a>
            </div>

            <div className="text-gray-400 text-sm">
                2026 The Hero. Todos los derechos reservados.
            </div>
            <div className="flex gap-6">
                <Link href="/privacy-policy" className="hover:text-[#FF8500] transition">Privacidad</Link>
                <a href="#" className="hover:text-[#FF8500] transition">Soporte</a>
            </div>
        </div>
      </footer>
      </div>

    </div>
  );
};

// Componentes auxiliares para limpieza del código

const FeatureCard = ({ icon, title, desc, color, textColor = "text-white" }: any) => (
  <motion.div 
    whileHover={{ y: -10 }}
    className={`${color} ${textColor} p-8 rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,0.15)] border-4 border-transparent hover:border-white/20 transition-all cursor-default relative overflow-hidden group`}
  >
    <div className="absolute top-0 right-0 p-10 bg-white/10 rounded-bl-[50%] transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform"></div>
    <div className="relative z-10">
        <div className="mb-6 bg-white/20 w-fit p-4 rounded-2xl backdrop-blur-sm">
            {icon}
        </div>
        <h3 className="text-2xl font-black mb-3">{title}</h3>
        <p className="font-medium opacity-90 leading-relaxed">{desc}</p>
    </div>
  </motion.div>
);

const Step = ({ number, title, desc }: any) => (
    <div className="flex flex-col items-center text-center max-w-[200px]">
        <div className="w-16 h-16 bg-white text-[#FF8500] rounded-full flex items-center justify-center font-black text-2xl shadow-md mb-4 border-4 border-[#FF8500] relative">
            {number}
            <div className="absolute inset-0 border-2 border-gray-300 rounded-full scale-110"></div>
        </div>
        <h4 className="font-black text-xl text-gray-800 mb-2">{title}</h4>
        <p className="text-gray-600 font-medium text-sm">{desc}</p>
    </div>
);

export default HeroLanding;