import { supabase } from '../lib/supabase.js';
import { verificarAutenticacao } from '../auth.js';
import { montarLayout } from '../layout.js';
import { confirmAction, showError, toast } from '../ui/alerts.js';
import { heroicon, renderHeroicons } from '../ui/icons.js';
import { normalizarPlaca } from '../utils/format.js';

async function buscarVeiculoAtivo(placa) {
  const { data, error } = await supabase
    .from('veiculos')
    .select('id, placa, ativo, marcas(nome), modelos(nome), clientes(nome)')
    .eq('placa', placa)
    .single();
  if (error) throw error;
  if (!data.ativo) throw new Error('O veículo encontrado está inativo.');
  return data;
}

async function buscarMovimentacaoAberta(veiculoId) {
  const { data, error } = await supabase
    .from('movimentacoes')
    .select('id, veiculo_id, data_hora_entrada')
    .eq('veiculo_id', veiculoId)
    .eq('status', 'aberta')
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function iniciar() {
  const perfil = await verificarAutenticacao(['proprietario']);
  if (!perfil) return;
  montarLayout({ perfil, titulo: 'Movimentações', subtitulo: 'Registro de entrada e saída de veículos' });
  document.querySelector('#app').innerHTML = `
    <section class="grid gap-6 lg:grid-cols-2">
      <form id="form-entrada" class="card space-y-4">
        <h2 class="text-base font-bold">Entrada de veículo</h2>
        <label class="block"><span class="label">Placa</span><input name="placa" class="input mt-1" placeholder="ABC1D23" required /></label>
        <button class="btn-primary" type="submit">${heroicon('plus')} Registrar entrada</button>
      </form>
      <form id="form-saida" class="card space-y-4">
        <h2 class="text-base font-bold">Saída de veículo</h2>
        <label class="block"><span class="label">Placa</span><input name="placa" class="input mt-1" placeholder="ABC1D23" required /></label>
        <label class="block"><span class="label">Valor cobrado</span><input name="valor" type="number" min="0" step="0.01" class="input mt-1" required /></label>
        <button class="btn-danger" type="submit">${heroicon('arrow-left-on-rectangle')} Registrar saída</button>
      </form>
    </section>
  `;
  renderHeroicons();

  document.querySelector('#form-entrada').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const placa = normalizarPlaca(new FormData(event.currentTarget).get('placa'));
      if (!placa) throw new Error('Informe a placa do veículo.');
      const veiculo = await buscarVeiculoAtivo(placa);
      const aberta = await buscarMovimentacaoAberta(veiculo.id);
      if (aberta) throw new Error('Este veículo já possui uma movimentação aberta.');
      const resposta = await confirmAction('Confirmar entrada?', `Registrar entrada para a placa ${veiculo.placa}?`, 'Registrar');
      if (!resposta.isConfirmed) return;
      const { error } = await supabase.from('movimentacoes').insert({
        veiculo_id: veiculo.id,
        data_hora_entrada: new Date().toISOString(),
        status: 'aberta',
      });
      if (error) throw error;
      event.currentTarget.reset();
      await toast('success', 'Entrada registrada com sucesso.');
    } catch (error) {
      await showError('Erro na entrada', error);
    }
  });

  document.querySelector('#form-saida').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const form = new FormData(event.currentTarget);
      const placa = normalizarPlaca(form.get('placa'));
      const valor = Number(form.get('valor'));
      if (!placa) throw new Error('Informe a placa do veículo.');
      if (Number.isNaN(valor) || valor < 0) throw new Error('Informe um valor cobrado válido.');
      const veiculo = await buscarVeiculoAtivo(placa);
      const aberta = await buscarMovimentacaoAberta(veiculo.id);
      if (!aberta) throw new Error('Este veículo não possui movimentação aberta.');
      const resposta = await confirmAction('Confirmar saída?', `Encerrar movimentação da placa ${veiculo.placa}?`, 'Encerrar');
      if (!resposta.isConfirmed) return;
      const { error } = await supabase
        .from('movimentacoes')
        .update({ data_hora_saida: new Date().toISOString(), valor_cobrado: valor, status: 'encerrada' })
        .eq('id', aberta.id);
      if (error) throw error;
      event.currentTarget.reset();
      await toast('success', 'Saída registrada com sucesso.');
    } catch (error) {
      await showError('Erro na saída', error);
    }
  });
}

iniciar();
