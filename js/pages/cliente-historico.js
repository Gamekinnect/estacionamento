import { supabase } from '../lib/supabase.js';
import { verificarAutenticacao } from '../auth.js';
import { showError } from '../ui/alerts.js';
import { montarHistorico } from './historico.js';

async function iniciar() {
  try {
    const perfil = await verificarAutenticacao(['cliente']);
    if (!perfil) return;
    const { data: cliente, error } = await supabase.from('clientes').select('id').eq('user_id', perfil.user_id).single();
    if (error) throw error;
    await montarHistorico({ area: 'cliente', clienteId: cliente.id });
  } catch (error) {
    await showError('Erro ao carregar histórico', error);
  }
}

iniciar();
