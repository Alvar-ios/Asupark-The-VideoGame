-- Repetición tras la vuelta: los mejores fantasmas de distintos pilotos (uno por piloto) en un circuito y categoría.
-- Solo devuelve fantasmas que corresponden a esa misma vuelta (ghost_ms = lap_ms).
create or replace function public.top_ghosts(p_track text, p_cars text[], p_since timestamptz default null, p_limit integer default 5)
returns table (player_id uuid, name text, car_id text, lap_ms integer, ghost jsonb)
language sql stable security definer set search_path = public as $$
  select x.player_id, x.name, x.car_id, x.lap_ms, x.ghost from (
    select l.player_id, l.name, l.car_id, l.lap_ms, l.ghost,
           row_number() over (partition by l.player_id order by l.lap_ms asc) as rn
    from public.lap_times l
    where l.track_id = p_track and l.car_id = any(p_cars)
      and (p_since is null or l.updated_at >= p_since)
      and l.ghost is not null and l.ghost_ms = l.lap_ms
  ) x
  where x.rn = 1
  order by x.lap_ms asc
  limit least(greatest(coalesce(p_limit, 5), 1), 8)
$$;

revoke all on function public.top_ghosts(text, text[], timestamptz, integer) from public;
grant execute on function public.top_ghosts(text, text[], timestamptz, integer) to anon, authenticated;
