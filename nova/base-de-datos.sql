-- Nova Space: ajustes a la base para la versión nueva.
-- Se ejecuta en Supabase > SQL Editor. Se puede correr más de una vez sin duplicar ni borrar datos.
--
-- Orden:
--   1. Proyecto nuevo: ejecuta antes tu script original (novaspace_supabase_schema.sql).
--      Proyecto restaurado: ya lo tienes, sigue al paso 2.
--   2. Authentication > Users: crea el usuario de la administradora.
--   3. Ejecuta este archivo. Los usuarios que existan en ese momento quedan como administradores.
--   4. Authentication > Sign In / Providers: apaga "Allow new users to sign up".

begin;

-- Código visible de alumno (000001, 000002...)
create sequence if not exists public.alumnos_codigo_alumno_seq as integer minvalue 1 maxvalue 999999 no cycle;
alter table public.alumnos add column if not exists codigo_alumno integer;
select setval('public.alumnos_codigo_alumno_seq', greatest(coalesce((select max(codigo_alumno) from public.alumnos), 1), 1),
              exists (select 1 from public.alumnos where codigo_alumno is not null));
alter table public.alumnos alter column codigo_alumno set default nextval('public.alumnos_codigo_alumno_seq');
update public.alumnos set codigo_alumno = nextval('public.alumnos_codigo_alumno_seq') where codigo_alumno is null;
alter table public.alumnos alter column codigo_alumno set not null;
create unique index if not exists alumnos_codigo_alumno_uidx on public.alumnos (codigo_alumno);

-- Los paquetes de Regularización se cobran cada mes, según el documento
update public.precios_servicio p set periodicidad = 'mensual'
from public.servicios s
where s.id = p.servicio_id and s.nombre = 'Regularización' and p.concepto ilike 'Paquete%' and p.periodicidad = 'paquete';

-- Quién puede entrar. Un usuario de Auth que no esté aquí no ve nada.
create table if not exists public.nova_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.nova_admins enable row level security;
insert into public.nova_admins (user_id) select id from auth.users
where not exists (select 1 from public.nova_admins) on conflict do nothing;

create or replace function public.es_admin_nova() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.nova_admins where user_id = auth.uid()) $$;
revoke all on function public.es_admin_nova() from public;
grant execute on function public.es_admin_nova() to authenticated;

do $$
declare t text; pol record;
begin
  foreach t in array array['alumnos','servicios','precios_servicio','promociones','inscripciones','cargos','pagos',
    'aplicaciones_pago','gastos','colaboradores','pagos_colaboradores','ingresos_externos','inscripciones_cobros','recordatorios'] loop
    execute format('alter table public.%I enable row level security', t);
    -- Las políticas se suman entre sí: se quitan las anteriores para que ninguna deje la puerta abierta
    for pol in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', pol.policyname, t);
    end loop;
    execute format('create policy nova_admin on public.%I for all to authenticated using ((select public.es_admin_nova())) with check ((select public.es_admin_nova()))', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Las vistas se saltan los permisos de las tablas si no se indica lo contrario
alter view if exists public.v_cargos_saldos set (security_invoker = on);
alter view if exists public.v_resumen_mensual set (security_invoker = on);

-- La tabla vieja de usuarios guarda hashes de contraseñas: queda cerrada para el navegador
do $$ begin
  if to_regclass('public."Usuarios"') is not null then
    execute 'alter table public."Usuarios" enable row level security';
    execute 'revoke all on public."Usuarios" from anon, authenticated';
  end if;
end $$;

commit;

-- Para dar acceso a otra persona después de crearla en Authentication > Users:
-- insert into public.nova_admins (user_id) select id from auth.users where email = 'correo@ejemplo.com';
