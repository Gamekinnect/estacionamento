import { supabase } from './lib/supabase.js';
import { appUrl } from './utils/paths.js';

export async function login(email, senha) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error) throw error;
  return data;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  window.location.href = appUrl('login.html');
}

export async function getUsuarioAtual() {
  const { data: sessao, error: erroSessao } = await supabase.auth.getSession();
  if (erroSessao) throw erroSessao;
  if (!sessao.session) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

export async function getPerfilAtual() {
  const usuario = await getUsuarioAtual();
  if (!usuario) return null;

  const { data, error } = await supabase
    .from('perfis')
    .select('id, user_id, nome, email, tipo_usuario')
    .eq('user_id', usuario.id)
    .single();

  if (error) throw error;
  return data;
}

export async function verificarAutenticacao(tiposPermitidos = []) {
  const perfil = await getPerfilAtual();
  if (!perfil) {
    window.location.href = appUrl('login.html');
    return null;
  }

  if (tiposPermitidos.length && !tiposPermitidos.includes(perfil.tipo_usuario)) {
    await redirecionarPorPerfil(perfil);
    return null;
  }

  return perfil;
}

export async function redirecionarPorPerfil(perfilRecebido = null) {
  const perfil = perfilRecebido || (await getPerfilAtual());
  if (!perfil) {
    window.location.href = appUrl('login.html');
    return;
  }

  window.location.href =
    perfil.tipo_usuario === 'cliente' ? appUrl('cliente/dashboard-cliente.html') : appUrl('pages/dashboard.html');
}
