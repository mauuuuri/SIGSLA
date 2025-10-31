-- Script para configurar datos iniciales en SIGSLA
-- Ejecutar en el SQL Editor de Supabase

-- 1. Insertar 4 usuarios con sus IDs específicos de Authentication
INSERT INTO public.usuarios (user_id, email, nombre, rol, departamento, pendiente_activacion) VALUES
  ('0e0ef62d-b5dd-4b0c-bffd-4c58b006f24f', 'gerente.general@empresa.com', 'María García López', 'gerencia', null, false),
  ('6f3ed070-2095-42cc-aee2-5166d825d9b5', 'jefe.operaciones@empresa.com', 'Carlos López Martín', 'operaciones', 'operaciones', false),
  ('569128d3-670c-434c-af06-b0cdf2e6c35b', 'jefe.finanzas@empresa.com', 'Ana Martínez Silva', 'finanzas', 'finanzas', false),
  ('8c371637-7341-4524-b64a-8b6a93a95d9d', 'jefe.logistica@empresa.com', 'Pedro Sánchez Ruiz', 'logistica', 'logistica', false)
ON CONFLICT (user_id) DO UPDATE SET 
  nombre = EXCLUDED.nombre,
  rol = EXCLUDED.rol,
  departamento = EXCLUDED.departamento,
  pendiente_activacion = EXCLUDED.pendiente_activacion;

-- 2. Insertar servicios ERP de ejemplo
INSERT INTO public.servicios_erp (nombre, departamento, descripcion) VALUES
  ('Módulo Contable ERP', 'finanzas', 'Registros contables y conciliaciones'),
  ('Cierre Mensual', 'finanzas', 'Consolidado y reportes fin de mes'),
  ('Gestión de Pedidos ERP', 'logistica', 'Altas y validación de pedidos'),
  ('Control de Inventarios', 'logistica', 'Stock y sincronización con almacén')
ON CONFLICT (nombre) DO NOTHING;

-- 3. Insertar SLAs por defecto
INSERT INTO public.slas (servicio_id, disponibilidad_objetivo_pct, tiempo_respuesta_objetivo_ms, periodo)
SELECT 
  s.id,
  99.5,
  5000,
  'mensual'
FROM public.servicios_erp s
WHERE NOT EXISTS (
  SELECT 1 FROM public.slas sla WHERE sla.servicio_id = s.id
);

-- 4. Insertar ventanas críticas de ejemplo (Lunes a Viernes 8:00-18:00)
INSERT INTO public.ventanas_criticas_weekly (servicio_id, dow, start_time, end_time)
SELECT 
  s.id,
  d.dow,
  '08:00'::time,
  '18:00'::time
FROM public.servicios_erp s
CROSS JOIN (VALUES (1), (2), (3), (4), (5)) AS d(dow)  -- Lunes a Viernes
WHERE NOT EXISTS (
  SELECT 1 FROM public.ventanas_criticas_weekly vcw 
  WHERE vcw.servicio_id = s.id AND vcw.dow = d.dow
);

-- 5. Insertar algunos incidentes de ejemplo
-- Deshabilitar triggers temporalmente para evitar errores de tipo
ALTER TABLE public.incidentes DISABLE TRIGGER trg_incidente_notif;

-- Incidente S1 (no requiere justificación)
INSERT INTO public.incidentes (servicio_id, severidad, descripcion, estado, registrado_por)
SELECT 
  s.id,
  'S1'::severidad_enum,
  'Servicio completamente inaccesible - ' || s.nombre,
  'abierto'::estado_incidente_enum,
  u.user_id
FROM public.servicios_erp s
CROSS JOIN (SELECT user_id FROM public.usuarios LIMIT 1) u
WHERE s.departamento = 'finanzas'
AND NOT EXISTS (
  SELECT 1 FROM public.incidentes i WHERE i.servicio_id = s.id
)
LIMIT 1;

-- Incidente S2 (con justificación requerida)
INSERT INTO public.incidentes (servicio_id, severidad, descripcion, justificacion, estado, registrado_por)
SELECT 
  s.id,
  'S2'::severidad_enum,
  'Degradación del rendimiento en ' || s.nombre,
  'Lentitud reportada por usuarios del departamento de ' || s.departamento || '. Tiempo de respuesta superior a 30 segundos.',
  'en_progreso'::estado_incidente_enum,
  u.user_id
FROM public.servicios_erp s
CROSS JOIN (SELECT user_id FROM public.usuarios LIMIT 1) u
WHERE s.departamento = 'logistica'
AND NOT EXISTS (
  SELECT 1 FROM public.incidentes i WHERE i.servicio_id = s.id AND i.severidad = 'S2'
)
LIMIT 1;

-- Más incidentes de ejemplo
INSERT INTO public.incidentes (servicio_id, severidad, descripcion, justificacion, estado, registrado_por)
SELECT 
  s.id,
  'S2'::severidad_enum,
  'Error intermitente en ' || s.nombre,
  'Usuarios reportan errores esporádicos durante las operaciones de ' || s.departamento || '. Se requiere investigación.',
  'cerrado'::estado_incidente_enum,
  u.user_id
FROM public.servicios_erp s
CROSS JOIN (SELECT user_id FROM public.usuarios WHERE email = 'jared.smith.acosta@gmail.com') u
WHERE s.nombre = 'Cierre Mensual'
AND NOT EXISTS (
  SELECT 1 FROM public.incidentes i WHERE i.servicio_id = s.id AND i.descripcion LIKE 'Error intermitente%'
)
LIMIT 1;

INSERT INTO public.incidentes (servicio_id, severidad, descripcion, estado, registrado_por)
SELECT 
  s.id,
  'S1'::severidad_enum,
  'Caída total del sistema - ' || s.nombre,
  'mitigado'::estado_incidente_enum,
  u.user_id
FROM public.servicios_erp s
CROSS JOIN (SELECT user_id FROM public.usuarios WHERE email = 'jared.smith.acosta@gmail.com') u
WHERE s.nombre = 'Control de Inventarios'
AND NOT EXISTS (
  SELECT 1 FROM public.incidentes i WHERE i.servicio_id = s.id AND i.descripcion LIKE 'Caída total%'
)
LIMIT 1;

-- Rehabilitar triggers
ALTER TABLE public.incidentes ENABLE TRIGGER trg_incidente_notif;

-- 7. Insertar reportes de ejemplo
INSERT INTO public.reportes (servicio_id, periodo_inicio, periodo_fin, cumplimiento_global_pct, disponibilidad_media_pct, incidentes_totales, incidentes_s1)
SELECT 
  s.id,
  '2025-10-01'::date,
  '2025-10-31'::date,
  CASE 
    WHEN s.departamento = 'finanzas' THEN 98.5
    ELSE 99.2
  END,
  CASE 
    WHEN s.departamento = 'finanzas' THEN 98.8
    ELSE 99.5
  END,
  CASE 
    WHEN s.departamento = 'finanzas' THEN 3
    ELSE 2
  END,
  CASE 
    WHEN s.departamento = 'finanzas' THEN 1
    ELSE 0
  END
FROM public.servicios_erp s
WHERE NOT EXISTS (
  SELECT 1 FROM public.reportes r WHERE r.servicio_id = s.id AND r.periodo_inicio = '2025-10-01'
);

-- 8. Insertar sanciones de ejemplo
INSERT INTO public.sanciones (tipo, servicio_id, mes_aplicacion, accion_correctiva, monto_pct, estado, creado_por)
SELECT 
  'leve'::tipo_sancion_enum,
  s.id,
  '2025-10-01'::date,
  'Implementar monitoreo adicional y plan de mejora para ' || s.nombre,
  2.5,
  'pendiente',
  u.user_id
FROM public.servicios_erp s
CROSS JOIN (SELECT user_id FROM public.usuarios WHERE email = 'jared.smith.acosta@gmail.com') u
WHERE s.departamento = 'finanzas'
AND NOT EXISTS (
  SELECT 1 FROM public.sanciones sa WHERE sa.servicio_id = s.id
)
LIMIT 1;

-- 9. Insertar planes de mejora de ejemplo
INSERT INTO public.planes_mejora (servicio_id, responsable, descripcion, fecha_inicio, estado)
SELECT 
  s.id,
  u.user_id,
  'Plan de optimización para mejorar el rendimiento de ' || s.nombre || '. Incluye actualización de infraestructura y optimización de consultas.',
  '2025-11-01'::date,
  'pendiente'::estado_plan_enum
FROM public.servicios_erp s
CROSS JOIN (SELECT user_id FROM public.usuarios WHERE email = 'jared.smith.acosta@gmail.com') u
WHERE NOT EXISTS (
  SELECT 1 FROM public.planes_mejora pm WHERE pm.servicio_id = s.id
)
LIMIT 2;

-- 10. Verificar datos insertados
SELECT 'Usuarios creados:' as tipo, count(*) as cantidad FROM public.usuarios
UNION ALL
SELECT 'Servicios creados:', count(*) FROM public.servicios_erp
UNION ALL
SELECT 'SLAs creados:', count(*) FROM public.slas
UNION ALL
SELECT 'Ventanas creadas:', count(*) FROM public.ventanas_criticas_weekly
UNION ALL
SELECT 'Incidentes creados:', count(*) FROM public.incidentes
UNION ALL
SELECT 'Reportes creados:', count(*) FROM public.reportes
UNION ALL
SELECT 'Sanciones creadas:', count(*) FROM public.sanciones
UNION ALL
SELECT 'Planes de mejora:', count(*) FROM public.planes_mejora;