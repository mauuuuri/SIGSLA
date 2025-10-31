# SIGSLA - Sistema Interno de Gestión de Acuerdos de Nivel de Servicio

Sistema web para la gestión y monitoreo de acuerdos de nivel de servicio (SLA) de servicios ERP corporativos.

## 🚀 Características

- **Dashboard Ejecutivo**: Métricas en tiempo real de disponibilidad y rendimiento
- **Gestión de Incidentes**: Registro y seguimiento de incidentes S1 y S2
- **Monitoreo de SLA**: Cálculo automático de cumplimiento de disponibilidad
- **Ventanas Críticas**: Definición de horarios críticos de negocio
- **Reportes**: Generación de reportes de cumplimiento mensual
- **Control de Acceso**: Roles diferenciados por departamento

## 🏗️ Arquitectura

- **Frontend**: React 19 + TypeScript + Vite
- **Backend**: Supabase (PostgreSQL + Auth + RLS)
- **UI**: Tailwind CSS + Lucide Icons
- **Charts**: Recharts
- **Estado**: Zustand

## 📋 Requisitos Previos

- Node.js 18+
- npm o yarn
- Cuenta de Supabase

## 🛠️ Instalación

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd sigsla-sistema
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env.local
```

Editar `.env.local` con tus credenciales de Supabase:
```env
VITE_SUPABASE_URL=tu_supabase_url
VITE_SUPABASE_ANON_KEY=tu_supabase_anon_key
```

4. **Ejecutar el esquema de base de datos**

Ejecuta el script SQL proporcionado en tu instancia de Supabase para crear:
- Tablas y tipos de datos
- Funciones de cálculo de SLA
- Triggers automáticos
- Políticas RLS (Row Level Security)

5. **Iniciar el servidor de desarrollo**
```bash
npm run dev
```

## 👥 Usuarios y Roles

### Roles Disponibles:
- **Admin**: Acceso completo al sistema
- **Gerencia**: Visualización de reportes y métricas ejecutivas
- **Operaciones**: Gestión de incidentes y monitoreo
- **Finanzas**: Servicios del departamento de finanzas
- **Logística**: Servicios del departamento de logística

### Usuario Administrador por Defecto:
- **Email**: jared.smith.acosta@gmail.com
- **Contraseña**: Configurar en Supabase Auth

## 📊 Funcionalidades Principales

### Dashboard
- Métricas de disponibilidad en tiempo real
- Gráficos de tendencias mensuales
- Lista de incidentes recientes
- Acciones rápidas por rol

### Gestión de Servicios
- Registro de servicios ERP por departamento
- Configuración de objetivos SLA
- Estados: Operativo, Degradado, Caído

### Incidentes
- **S1 (Crítico)**: Servicio completamente inaccesible
- **S2 (Alto)**: Degradación significativa del servicio
- Cálculo automático de duración e impacto

### Ventanas Críticas
- **Semanales**: Horarios recurrentes por día de semana
- **Especiales**: Fechas específicas (ej: cierre mensual)
- Cálculo de disponibilidad solo en horarios críticos

### Cálculo de SLA
```
Disponibilidad = (Tiempo_Ventana - Tiempo_S1 - 0.5*Tiempo_S2_Prolongado) / Tiempo_Ventana * 100
```

## 🔧 Desarrollo

### Estructura del Proyecto
```
src/
├── components/          # Componentes reutilizables
├── contexts/           # Contextos de React (Auth)
├── pages/              # Páginas principales
├── services/           # Servicios de API
├── types/              # Definiciones TypeScript
└── utils/              # Utilidades
```

### Scripts Disponibles
```bash
npm run dev          # Servidor de desarrollo
npm run build        # Build de producción
npm run preview      # Preview del build
npm run lint         # Linting con ESLint
```

## 🚀 Despliegue

### Vercel (Recomendado)
1. Conectar repositorio a Vercel
2. Configurar variables de entorno
3. Deploy automático

### Netlify
1. Build command: `npm run build`
2. Publish directory: `dist`
3. Configurar variables de entorno

## 📈 Próximas Funcionalidades

- [ ] Notificaciones por email/SMS
- [ ] API REST para integraciones
- [ ] Reportes PDF automatizados
- [ ] Dashboard móvil
- [ ] Integración con herramientas de monitoreo
- [ ] Planes de mejora (PIM)
- [ ] Sistema de sanciones

## 🤝 Contribución

1. Fork del proyecto
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📄 Licencia

Este proyecto es propiedad de Comercializadora Global S.A.

## 📞 Soporte

Para soporte técnico, contactar al equipo de desarrollo interno.
