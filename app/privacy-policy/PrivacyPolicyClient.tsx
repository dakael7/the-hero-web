'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const PrivacyPolicyClient = () => {
  return (
    <>
    <div className="min-h-screen bg-[#FAFAFA] text-gray-800 font-sans selection:bg-[#FF8500] selection:text-white pt-32 pb-12 px-4 sm:px-6 lg:px-8">

      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#FFF5D6]/80 backdrop-blur-md border-b-4 border-[#FF8500] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-24">
            <Link href="/" className="flex-shrink-0 flex items-center cursor-pointer hover:scale-105 transition-transform duration-300">
              <div className="relative w-48 h-16 md:w-80 md:h-20">
                 <Image 
                   src="/logo_1.png" 
                   alt="Logo The Hero" 
                   fill
                   className="object-contain"
                 />
              </div>
            </Link>
            
            {/* Botón Volver */}
            <Link href="/" className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-gray-800 text-lg hover:bg-[#FF8500] hover:text-white transition-all duration-300" prefetch={false}>
                <ArrowLeft size={24} strokeWidth={3} />
                <span className="hidden sm:inline">Volver</span>
            </Link>
          </div>
        </div>
      </nav>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto bg-white rounded-[2.5rem] shadow-xl border-4 border-gray-100 overflow-hidden"
      >
        
        {/* Header */}
        <div className="bg-gray-900 text-white p-8 md:p-12 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF8500] rounded-full mix-blend-multiply filter blur-3xl opacity-20 transform translate-x-1/2 -translate-y-1/2"></div>
           <h1 className="text-3xl md:text-4xl font-black leading-tight mb-4">
             TÉRMINOS Y CONDICIONES DE USO
           </h1>
           <div className="inline-block bg-[#FF8500] text-white px-3 py-1 rounded-lg font-bold text-xs uppercase tracking-wide shadow-sm">
             THE HERO SpA
           </div>
        </div>

        {/* Content */}
        <div className="p-8 md:p-16 space-y-8 text-lg leading-relaxed text-gray-600">
            
            <div className="prose prose-lg max-w-none prose-headings:font-black prose-headings:text-gray-900 prose-p:text-gray-600 prose-strong:text-gray-800 prose-li:text-gray-600">
                <p>
                    El presente Acuerdo de Políticas, Términos y Condiciones de Uso (en adelante, el "Acuerdo") regula de manera
                    exhaustiva, exclusiva y vinculante el acceso y utilización de los servicios prestados por THE HERO SpA, sociedad
                    por acciones constituida conforme a las leyes de la República de Chile (en adelante, "THE HERO"), relativos a la
                    intermediación, coordinación y gestión logística de donaciones y envíos (los "Servicios").
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">1. ACEPTACIÓN EXPRESA, IRREVOCABLE Y SIN RESERVAS</h3>
                <p>
                    La utilización de los Servicios, el registro en plataformas, la aceptación digital, el pago de envíos o la prestación de
                    servicios para THE HERO implica la aceptación expresa, automática, irrevocable y sin reservas del presente
                    Acuerdo, el cual se entenderá plenamente válido aun cuando el Usuario no lo haya leído.
                </p>
                <p>
                    De manera específica, la aceptación se produce en cualquiera de los siguientes actos, sin que esta enumeración
                    sea taxativa: (a) el pago de la comisión de servicio o cualquier otro cargo asociado a la plataforma; (b) la
                    publicación de un artículo para donación o intercambio; (c) la solicitud de retiro en persona de un artículo; (d) la
                    confirmación de entrega o recepción de un artículo, ya sea mediante envío logístico o retiro en persona.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">2. DEFINICIÓN DE USUARIO</h3>
                <p>
                    Para efectos de este Acuerdo, se entenderá por "Usuario" a toda persona natural o jurídica que utilice los
                    Servicios, incluyendo sin limitación a donantes, remitentes, destinatarios, clientes, transportistas, prestadores de
                    servicios independientes y cualquier tercero relacionado.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">3. NATURALEZA DEL SERVICIO Y AUSENCIA DE RESPONSABILIDAD</h3>
                <p>
                    THE HERO actúa única y exclusivamente como intermediario logístico y coordinador, sin asumir en caso alguno la
                    calidad de propietario, custodio, fabricante, vendedor, importador o responsable de la mercadería transportada.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">4. EXONERACIÓN TOTAL Y ABSOLUTA DE RESPONSABILIDAD</h3>
                <p>
                    El Usuario libera expresa, total, irrevocable y perpetuamente a THE HERO de toda responsabilidad civil, penal,
                    comercial, tributaria, administrativa o de cualquier otra naturaleza derivada directa o indirectamente de los
                    Servicios.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">5. LEGALIDAD Y CONTENIDO DE LA MERCADERÍA</h3>
                <p>
                    La responsabilidad sobre la legalidad, naturaleza, estado, origen, destino y contenido de la mercadería recae única
                    y exclusivamente en el Usuario.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">6. PAGOS, DONACIONES Y NO REEMBOLSOS</h3>
                <p>
                    Todo pago efectuado es definitivo, no reembolsable y constituye aceptación plena de este Acuerdo. La comisión
                    de servicio cobrada por THE HERO no será reembolsable bajo ninguna circunstancia, salvo que el incumplimiento
                    sea directa y exclusivamente imputable a THE HERO en su calidad de intermediario logístico, lo cual deberá ser
                    acreditado fehacientemente por el Usuario.
                </p>
                <p>
                    En particular y de manera expresa: la comisión de servicio no será reembolsable cuando el Usuario que retira un
                    artículo en persona manifieste, con posterioridad al retiro, disconformidad con el estado, características, calidad o
                    cualquier otro atributo del artículo recibido. La modalidad de retiro en persona implica la verificación directa del
                    artículo por parte del receptor al momento del retiro, asumiendo éste plena conformidad desde dicho acto.
                </p>
                <p>
                    Solo procederá la evaluación de un reembolso parcial o total de la comisión de servicio cuando el incumplimiento
                    involucre directamente a un rider o proveedor logístico gestionado por THE HERO en el marco de un envío a
                    domicilio, y siempre que el reclamo sea presentado dentro de las 24 horas siguientes a la entrega, adjuntando
                    respaldo fotográfico y descripción detallada del incidente.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">7. RENUNCIA A ACCIONES, RECLAMOS Y DEMANDAS</h3>
                <p>
                    El Usuario renuncia expresamente a ejercer cualquier acción judicial, administrativa o extrajudicial contra THE
                    HERO, sus accionistas, directores, representantes, trabajadores o contratistas.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">8. OBLIGACIÓN DE INDEMNIDAD</h3>
                <p>
                    El Usuario se obliga a indemnizar y mantener indemne a THE HERO frente a cualquier reclamo, sanción o multa.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">9. MODALIDAD DE RETIRO EN PERSONA – EXONERACIÓN TOTAL DE RESPONSABILIDAD DE THE HERO</h3>
                <p>
                    THE HERO podrá habilitar, a su exclusiva discreción, la modalidad de "Retiro en Persona", mediante la cual el
                    Usuario donante o remitente pone a disposición un artículo para que el Usuario receptor o destinatario lo retire
                    directamente, sin intervención logística de THE HERO ni de sus operadores de transporte.
                </p>
                <p>
                    Al activar, publicar, solicitar, confirmar o efectuar un retiro bajo esta modalidad, ambas partes del intercambio
                    –donante/remitente y receptor/destinatario– aceptan expresa, irrevocable y sin reservas las siguientes
                    condiciones:
                </p>
                <ul className="list-none pl-0 space-y-3 mt-4">
                    <li className="pl-4 border-l-4 border-[#FF8500] py-1">a) THE HERO actúa exclusivamente como plataforma de coordinación digital, sin intervenir en el encuentro físico entre los Usuarios, sin presencia en el lugar de intercambio y sin control alguno sobre las circunstancias, condiciones o resultados del encuentro.</li>
                    <li className="pl-4 border-l-4 border-[#FF8500] py-1">b) THE HERO queda total, absoluta e irrevocablemente eximido de cualquier responsabilidad civil, penal, administrativa o de cualquier otra naturaleza que derive o pueda derivar del encuentro físico entre los Usuarios, incluyendo sin limitación: accidentes, lesiones corporales, daños a la propiedad, pérdida o deterioro del artículo, conflictos interpersonales, hechos delictivos, situaciones de violencia, fraudes, estafas, incumplimientos de cualquier tipo u otros eventos de fuerza mayor o caso fortuito.</li>
                    <li className="pl-4 border-l-4 border-[#FF8500] py-1">c) Cada Usuario asume plena, exclusiva e indelegable responsabilidad sobre su propia seguridad personal, la elección del lugar y horario de encuentro, la verificación de la identidad de la contraparte y la evaluación del estado del artículo al momento del retiro.</li>
                    <li className="pl-4 border-l-4 border-[#FF8500] py-1">d) Se recomienda enfáticamente a los Usuarios realizar los retiros en lugares públicos, de amplia concurrencia y con adecuadas condiciones de seguridad. THE HERO no garantiza, supervisa ni valida las condiciones de seguridad de ningún punto de encuentro y no asume responsabilidad alguna derivada de la elección del lugar de retiro.</li>
                    <li className="pl-4 border-l-4 border-[#FF8500] py-1">e) La recepción física del artículo por parte del receptor constituye aceptación definitiva e irrevocable del estado, características y condiciones del mismo, sin posibilidad de reclamo posterior ante THE HERO.</li>
                    <li className="pl-4 border-l-4 border-[#FF8500] py-1">f) THE HERO no actúa como árbitro, mediador ni garante en disputas entre Usuarios derivadas de la modalidad de retiro en persona. Cualquier conflicto entre las partes deberá ser resuelto directamente entre ellas, sin responsabilidad ni intervención de THE HERO.</li>
                </ul>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">10. MANDATO ESPECIAL, AMPLIO E IRREVOCABLE PARA EMISIÓN DE BOLETAS DE HONORARIOS</h3>
                <p>
                    Exclusivamente para los prestadores de servicios de transporte que operen bajo el régimen de honorarios, el
                    Usuario confiere por este acto un mandato especial, amplio, suficiente e irrevocable a THE HERO SpA, para que,
                    actuando en su nombre y representación, pueda emitir boletas de honorarios electrónicas ante el Servicio de
                    Impuestos Internos de Chile (SII), declarar impuestos asociados, efectuar retenciones legales y realizar todas las
                    actuaciones administrativas necesarias o convenientes para el cumplimiento tributario.
                </p>
                <p className="mt-4 font-bold text-gray-800">El Usuario declara y garantiza que:</p>
                <ul className="list-none pl-0 space-y-3 mt-4">
                    <li className="pl-4 border-l-4 border-[#FF8500] py-1">a) Cuenta con inicio de actividades vigente y habilitación legal para emitir boletas de honorarios.</li>
                    <li className="pl-4 border-l-4 border-[#FF8500] py-1">b) La información tributaria proporcionada es veraz, completa y actualizada.</li>
                    <li className="pl-4 border-l-4 border-[#FF8500] py-1">c) Asume íntegra y exclusivamente cualquier consecuencia tributaria, fiscalización, multa, interés o sanción.</li>
                </ul>
                <p className="mt-4">
                    Este mandato no genera relación laboral, subordinación o dependencia alguna entre el Usuario y THE HERO,
                    siendo el prestador un contratista independiente.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">11. LIMITACIÓN MÁXIMA DE RESPONSABILIDAD</h3>
                <p>
                    En ningún caso THE HERO responderá por daños directos, indirectos, lucro cesante, daño emergente, daño moral
                    o punitivo.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">12. MODIFICACIONES UNILATERALES</h3>
                <p>
                    THE HERO podrá modificar el presente Acuerdo en cualquier momento, entendiéndose aceptadas las
                    modificaciones por el solo uso de los Servicios.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">13. LEGISLACIÓN APLICABLE Y JURISDICCIÓN EXCLUSIVA</h3>
                <p>
                    Este Acuerdo se regirá por las leyes de la República de Chile, sometiéndose las partes a la jurisdicción exclusiva
                    que THE HERO determine.
                </p>

                <h3 className="text-xl font-black mt-10 mb-4 text-gray-900">14. ACUERDO TOTAL</h3>
                <p>
                    El presente instrumento constituye el acuerdo total y definitivo entre las partes, reemplazando cualquier acuerdo
                    previo.
                </p>
                
                <div className="mt-12 p-8 bg-[#FFF5D6] rounded-2xl border-2 border-[#FF8500] text-center">
                    <p className="font-black text-gray-900 text-lg md:text-xl">
                        El Usuario declara haber leído, comprendido y aceptado íntegramente este Acuerdo.
                    </p>
                </div>
            </div>
        </div>
        
        {/* Footer simple */}
        <div className="bg-gray-900 text-white p-8 text-center text-sm border-t-8 border-[#FF8500]">
            &copy; 2024 The Hero. Todos los derechos reservados.
        </div>
      </motion.div>
    </div>
    </>
  );
};

export default PrivacyPolicyClient;