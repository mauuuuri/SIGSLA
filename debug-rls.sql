-- Script para debuggear y verificar el acceso RLS
-- Ejecutar en el SQL Editor de Supabase

-- 1. Verificar el usuario actual y su rol
SELECT 
  auth.uid() as current_user_id,
  u.email,
  u.rol,
  u.departamento,
  public.app_role() as app_role_result
FROM public.usuarios u 
WHERE u.user_id = auth.uid();

-- 2. Probar consultas directas
SELECT 'Test usuarios:' as test, count(*) as cantidad FROM public.usuarios;
SELECT 'Test servicios:' as test, count(*) as cantidad FROM public.servicios_erp;
SELECT 'Test incidentes:' as test, count(*) as cantidad FROM public.incidentes;

-- 3. Temporalmente deshabilitar RLS para admin (solo para debug)
-- CUIDADO: Solo ejecutar si eres admin
ALTER TABLE public.usuarios DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.servicios_erp DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.incidentes DISABLE ROW LEVEL SECURITY;

-- Verificar datos sin RLS
SELECT 'Usuarios sin RLS:' as test, count(*) as cantidad FROM public.usuarios;
SELECT 'Servicios sin RLS:' as test, count(*) as cantidad FROM public.servicios_erp;
SELECT 'Incidentes sin RLS:' as test, count(*) as cantidad FROM public.incidentes;

-- 4. Rehabilitar RLS después de la prueba
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.servicios_erp ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incidentes ENABLE ROW LEVEL SECURITY;