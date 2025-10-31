-- Script para verificar y ajustar políticas RLS para admin
-- Ejecutar en el SQL Editor de Supabase

-- 1. Verificar el usuario admin actual
SELECT user_id, email, rol FROM public.usuarios WHERE email = 'jared.smith.acosta@gmail.com';

-- 2. Crear políticas específicas para admin que permitan ver todo
-- Política para usuarios - admin puede ver todos
DROP POLICY IF EXISTS usuarios_admin_select ON public.usuarios;
CREATE POLICY usuarios_admin_select
ON public.usuarios
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.usuarios u 
    WHERE u.user_id = auth.uid() 
    AND u.rol = 'admin'
  )
  OR user_id = auth.uid()
  OR public.app_role() in ('admin','gerencia')
);

-- Política para servicios - admin puede ver todos
DROP POLICY IF EXISTS servicios_admin_select ON public.servicios_erp;
CREATE POLICY servicios_admin_select
ON public.servicios_erp
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.usuarios u 
    WHERE u.user_id = auth.uid() 
    AND u.rol = 'admin'
  )
  OR public.app_role() in ('admin','operaciones','gerencia')
  OR (public.app_role() = 'finanzas'  and departamento = 'finanzas')
  OR (public.app_role() = 'logistica' and departamento = 'logistica')
);

-- Política para incidentes - admin puede ver todos
DROP POLICY IF EXISTS incidentes_admin_select ON public.incidentes;
CREATE POLICY incidentes_admin_select
ON public.incidentes
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.usuarios u 
    WHERE u.user_id = auth.uid() 
    AND u.rol = 'admin'
  )
  OR public.app_role() in ('admin','operaciones','gerencia') 
  OR exists (
    SELECT 1 FROM public.servicios_erp s
    WHERE s.id = incidentes.servicio_id
      AND (
        (public.app_role() = 'finanzas'  and s.departamento = 'finanzas') OR
        (public.app_role() = 'logistica' and s.departamento = 'logistica')
      )
  )
);

-- 3. Verificar que las políticas se aplicaron
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('usuarios', 'servicios_erp', 'incidentes')
ORDER BY tablename, policyname;