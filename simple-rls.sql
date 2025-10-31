-- Script para crear políticas RLS simples que funcionen
-- Ejecutar en el SQL Editor de Supabase

-- 1. Eliminar todas las políticas existentes y crear nuevas simples
-- Usuarios
DROP POLICY IF EXISTS usuarios_self ON public.usuarios;
DROP POLICY IF EXISTS usuarios_admin_write ON public.usuarios;
DROP POLICY IF EXISTS usuarios_admin_select ON public.usuarios;
DROP POLICY IF EXISTS usuarios_simple_select ON public.usuarios;
DROP POLICY IF EXISTS usuarios_simple_insert ON public.usuarios;
DROP POLICY IF EXISTS usuarios_simple_update ON public.usuarios;
DROP POLICY IF EXISTS usuarios_simple_delete ON public.usuarios;

CREATE POLICY usuarios_simple_select ON public.usuarios
FOR SELECT USING (true);  -- Permitir a todos ver usuarios por ahora

CREATE POLICY usuarios_simple_insert ON public.usuarios
FOR INSERT WITH CHECK (true);  -- Permitir insertar usuarios

CREATE POLICY usuarios_simple_update ON public.usuarios
FOR UPDATE USING (true) WITH CHECK (true);  -- Permitir actualizar usuarios

CREATE POLICY usuarios_simple_delete ON public.usuarios
FOR DELETE USING (true);  -- Permitir eliminar usuarios

-- Servicios ERP
DROP POLICY IF EXISTS servicios_select ON public.servicios_erp;
DROP POLICY IF EXISTS servicios_admin_write ON public.servicios_erp;
DROP POLICY IF EXISTS servicios_admin_select ON public.servicios_erp;
DROP POLICY IF EXISTS servicios_simple_select ON public.servicios_erp;
DROP POLICY IF EXISTS servicios_simple_insert ON public.servicios_erp;
DROP POLICY IF EXISTS servicios_simple_update ON public.servicios_erp;
DROP POLICY IF EXISTS servicios_simple_delete ON public.servicios_erp;

CREATE POLICY servicios_simple_select ON public.servicios_erp
FOR SELECT USING (true);  -- Permitir a todos ver servicios por ahora

CREATE POLICY servicios_simple_insert ON public.servicios_erp
FOR INSERT WITH CHECK (true);  -- Permitir insertar servicios

CREATE POLICY servicios_simple_update ON public.servicios_erp
FOR UPDATE USING (true) WITH CHECK (true);  -- Permitir actualizar servicios

CREATE POLICY servicios_simple_delete ON public.servicios_erp
FOR DELETE USING (true);  -- Permitir eliminar servicios

-- Incidentes
DROP POLICY IF EXISTS inc_select ON public.incidentes;
DROP POLICY IF EXISTS inc_insert_ops ON public.incidentes;
DROP POLICY IF EXISTS inc_update_ops ON public.incidentes;
DROP POLICY IF EXISTS incidentes_admin_select ON public.incidentes;
DROP POLICY IF EXISTS incidentes_simple_select ON public.incidentes;
DROP POLICY IF EXISTS incidentes_simple_insert ON public.incidentes;
DROP POLICY IF EXISTS incidentes_simple_update ON public.incidentes;
DROP POLICY IF EXISTS incidentes_simple_delete ON public.incidentes;

CREATE POLICY incidentes_simple_select ON public.incidentes
FOR SELECT USING (true);  -- Permitir a todos ver incidentes por ahora

CREATE POLICY incidentes_simple_insert ON public.incidentes
FOR INSERT WITH CHECK (true);  -- Permitir insertar incidentes

CREATE POLICY incidentes_simple_update ON public.incidentes
FOR UPDATE USING (true) WITH CHECK (true);  -- Permitir actualizar incidentes

CREATE POLICY incidentes_simple_delete ON public.incidentes
FOR DELETE USING (true);  -- Permitir eliminar incidentes

-- 2. Verificar que las nuevas políticas funcionan
SELECT 'Test usuarios con RLS simple:' as test, count(*) as cantidad FROM public.usuarios;
SELECT 'Test servicios con RLS simple:' as test, count(*) as cantidad FROM public.servicios_erp;
SELECT 'Test incidentes con RLS simple:' as test, count(*) as cantidad FROM public.incidentes;