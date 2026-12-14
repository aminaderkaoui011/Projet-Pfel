-- =====================================================================
-- Validation d'un compte par l'administrateur
-- Cette fonction fait DEUX choses à la fois :
--   1. elle valide le compte et lui donne son rôle (table utilisateur)
--   2. elle confirme l'email dans le registre de connexion de Supabase
-- Elle ne marche que si la personne qui l'appelle est administrateur.
-- Utilisation : Supabase > SQL Editor > New query > coller > Run
-- =====================================================================

create or replace function public.valider_compte(p_id uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Sécurité : seul un administrateur validé peut appeler cette fonction
  if public.mon_role() is distinct from 'administrateur' then
    raise exception 'Réservé aux administrateurs';
  end if;

  if p_role not in ('etudiant', 'enseignant', 'administrateur') then
    raise exception 'Rôle invalide';
  end if;

  -- 1. Valider le compte et lui donner son rôle
  update public.utilisateur
  set valide = true, role = p_role
  where id = p_id;

  -- 2. Confirmer l'email (s'il ne l'est pas déjà)
  update auth.users
  set email_confirmed_at = coalesce(email_confirmed_at, now())
  where id = p_id;
end;
$$;

-- Qui a le droit de l'appeler : les utilisateurs connectés (et la fonction
-- elle-même vérifie qu'ils sont administrateurs). Pas les visiteurs.
revoke execute on function public.valider_compte(uuid, text) from public, anon;
grant execute on function public.valider_compte(uuid, text) to authenticated;
