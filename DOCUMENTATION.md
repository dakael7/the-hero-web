# Documentación Técnica - The Hero Web App

## 1. Descripción General
**The Hero** es una plataforma web desarrollada para conectar a donantes con beneficiarios mediante una red de logística (Riders). La aplicación web sirve como punto de entrada público (Landing Page) y como centro de control administrativo (Dashboard).

## 2. Stack Tecnológico

- **Framework Frontend**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **Librería UI**: React
- **Estilos**: Tailwind CSS
- **Animaciones**: Framer Motion
- **Iconografía**: Lucide React
- **Backend & Auth**: Firebase (Authentication, Firestore, Cloud Functions)

## 3. Estructura de Componentes Clave

### 3.1. Landing Page (`app/HeroLanding.tsx`)
Es la cara pública de la aplicación. Diseñada para la conversión de usuarios (Descarga de App) y captación de Riders.
- **Características**:
  - Diseño responsivo con menú móvil animado (`AnimatePresence`).
  - Secciones de navegación por anclas (`#features`, `#drivers`).
  - Animaciones de entrada y fondo con burbujas flotantes.
  - Enlaces a tiendas de aplicaciones y login.

### 3.2. Dashboard Administrativo (`app/dashboard/DashboardClient.tsx`)
El núcleo de la gestión de la plataforma. Es una ruta protegida que requiere autenticación y rol de administrador.

#### Autenticación y Seguridad
- Utiliza `firebase/auth` para el manejo de sesiones.
- Verificación de roles contra la colección `web_admins` en Firestore.
- **Temporizador de Sesión**: Sistema de seguridad que cierra la sesión automáticamente tras 1 hora de inactividad, con avisos visuales.

#### Módulos del Dashboard
1. **Inicio (`activeTab === 'inicio'`)**:
   - Visualización de KPIs (Donaciones, Riders Activos, Ingresos).
   - Gráficas y tarjetas de resumen animadas.

2. **Adm. de Precios (`activeTab === 'precios'`)**:
   - Interfaz para configurar la lógica de negocio.
   - Permite ajustar: Impuestos, Comisiones de Riders, Tarifas base, Precios por Km, Cobros mínimos y Descuentos por distancia.
   - Soporte para múltiples tipos de vehículos: Bicicleta, Moto, Auto, Camión.
   - **Integración API**: Se comunica con Cloud Functions (`adminGetPricing` y `adminUpdatePricing`) enviando el token de autenticación en los headers.

3. **Adm. de Perfiles (`activeTab === 'perfiles'`)**:
   - Tabla de gestión de usuarios combinando datos de `users` y `web_admins`.
   - Filtros por rol (ADMINISTRADOR, HERO, RIDER).
   - Búsqueda en tiempo real por nombre, email o UID.
   - Indicadores visuales de método de autenticación (Google/Password).

### 3.3. Políticas (`app/privacy-policy/PrivacyPolicyClient.tsx`)
Componente estático que renderiza los Términos y Condiciones de Uso de **THE HERO SpA**. Incluye navegación simple para retornar al inicio.

## 4. Integración con Firebase

### Firestore Database
La aplicación interactúa con las siguientes colecciones principales:
- **`web_admins`**: Almacena los perfiles con acceso al Dashboard.
- **`users`**: Almacena los usuarios de la aplicación móvil (Héroes y Riders).
- **`configuration`**: (Accedido vía Cloud Functions) Almacena la configuración global de precios.

### Cloud Functions
El dashboard consume endpoints específicos para lógica sensible:
- `GET /adminGetPricing`: Recupera la configuración actual de tarifas.
- `POST /adminUpdatePricing`: Actualiza los valores de tarifas. Requiere `Authorization: Bearer <token>`.

## 5. Características UI/UX

- **Modo Oscuro**: Implementación completa de cambio de tema (Claro/Oscuro) usando estado de React y clases de Tailwind (`dark:`).
- **Feedback Visual**: Uso de `Loader2` para estados de carga y Modales para confirmaciones de éxito/error.
- **Accesibilidad**: Etiquetas ARIA implícitas y manejo de foco en modales.

## 6. Configuración y Despliegue

### Requisitos Previos
- Node.js >= 18
- Cuenta de Firebase con Firestore y Auth habilitados.

### Scripts
```bash
# Instalación
npm install

# Desarrollo
npm run dev

# Producción
npm run build
npm start
```

---
*Documentación generada automáticamente basada en el código fuente actual.*