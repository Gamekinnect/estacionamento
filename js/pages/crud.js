import { supabase } from '../lib/supabase.js';
import { verificarAutenticacao } from '../auth.js';
import { montarLayout } from '../layout.js';
import { confirmAction, showError, toast } from '../ui/alerts.js';
import { heroicon, renderHeroicons } from '../ui/icons.js';

const PAGE_SIZE = 10;

export async function iniciarCrud(config) {
  const perfil = await verificarAutenticacao(['proprietario']);
  if (!perfil) return;
  montarLayout({ perfil, titulo: config.titulo, subtitulo: config.subtitulo });

  const estado = { pagina: 1, total: 0, editando: null, opcoes: {} };
  const app = document.querySelector('#app');
  app.innerHTML = `
    <section class="grid gap-6 xl:grid-cols-[minmax(280px,420px)_1fr]">
      <form id="form-crud" class="card space-y-4">
        <h2 class="text-base font-bold">${config.formTitulo}</h2>
        <div id="campos" class="space-y-4"></div>
        <div class="flex flex-wrap gap-2">
          <button class="btn-primary" type="submit">${heroicon('check-circle')} Salvar</button>
          <button class="btn-secondary" id="btn-limpar" type="button">Limpar</button>
        </div>
      </form>
      <section class="card">
        <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 class="text-base font-bold">Registros</h2>
            <p class="text-sm text-slate-500 dark:text-slate-300">Gerencie os dados cadastrados.</p>
          </div>
          <label class="block sm:w-72">
            <span class="label">Buscar</span>
            <input id="busca" class="input mt-1" placeholder="Digite para filtrar" />
          </label>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[720px]">
            <thead class="table-head"><tr id="cabecalho"></tr></thead>
            <tbody id="linhas"></tbody>
          </table>
        </div>
        <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p id="pagina-info" class="text-sm text-slate-500 dark:text-slate-300"></p>
          <div class="flex gap-2">
            <button id="anterior" class="btn-secondary" type="button">Anterior</button>
            <button id="proxima" class="btn-secondary" type="button">Próxima</button>
          </div>
        </div>
      </section>
    </section>
  `;

  async function carregarOpcoes() {
    for (const campo of config.campos.filter((item) => item.tipo === 'select' && !item.opcoes)) {
      const { data, error } = await supabase.from(campo.tabela).select(campo.select).order(campo.ordem || 'nome');
      if (error) throw error;
      estado.opcoes[campo.nome] = data || [];
    }
  }

  function renderizarCampos() {
    document.querySelector('#campos').innerHTML = config.campos
      .map((campo) => {
        if (campo.tipo === 'select') {
          const options = (campo.opcoes || estado.opcoes[campo.nome] || [])
            .map((item) => `<option value="${item.id}">${campo.rotuloOpcao(item)}</option>`)
            .join('');
          return `<label class="block"><span class="label">${campo.label}</span><select name="${campo.nome}" class="input mt-1" ${campo.obrigatorio ? 'required' : ''}><option value="">Selecione</option>${options}</select></label>`;
        }
        return `<label class="block"><span class="label">${campo.label}</span><input name="${campo.nome}" type="${campo.tipo || 'text'}" class="input mt-1" ${campo.obrigatorio ? 'required' : ''} /></label>`;
      })
      .join('');
  }

  function limpar() {
    estado.editando = null;
    document.querySelector('#form-crud').reset();
  }

  async function listar() {
    const inicio = (estado.pagina - 1) * PAGE_SIZE;
    const fim = inicio + PAGE_SIZE - 1;
    const busca = document.querySelector('#busca').value.trim();
    let query = supabase.from(config.tabela).select(config.selectLista, { count: 'exact' });
    if (busca && config.campoBusca) query = query.ilike(config.campoBusca, `%${busca}%`);
    query = query.order(config.ordem || 'id', { ascending: config.crescente ?? true }).range(inicio, fim);
    const { data, error, count } = await query;
    if (error) throw error;
    estado.total = count || 0;

    document.querySelector('#cabecalho').innerHTML =
      config.colunas.map((coluna) => `<th class="px-4 py-3">${coluna.label}</th>`).join('') +
      '<th class="px-4 py-3">Ações</th>';
    document.querySelector('#linhas').innerHTML = data.length
      ? data
          .map(
            (item) => `<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60">
              ${config.colunas.map((coluna) => `<td class="table-cell">${coluna.valor(item)}</td>`).join('')}
              <td class="table-cell">
                <div class="flex gap-2">
                  <button class="btn-secondary !px-3" data-editar="${item.id}" type="button">${heroicon('pencil-square', 'h-4 w-4')} Editar</button>
                  ${
                    config.campoAtivo
                      ? `<button class="btn-danger !px-3" data-status="${item.id}" type="button">${item[config.campoAtivo] ? 'Inativar' : 'Reativar'}</button>`
                      : ''
                  }
                </div>
              </td>
            </tr>`,
          )
          .join('')
      : `<tr><td class="table-cell text-center text-slate-500" colspan="${config.colunas.length + 1}">Não há registros para os filtros atuais.</td></tr>`;

    const totalPaginas = Math.max(Math.ceil(estado.total / PAGE_SIZE), 1);
    document.querySelector('#pagina-info').textContent = `Página ${estado.pagina} de ${totalPaginas}`;
    document.querySelector('#anterior').disabled = estado.pagina <= 1;
    document.querySelector('#proxima').disabled = estado.pagina >= totalPaginas;
    renderHeroicons();
  }

  async function salvar(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {};
    for (const campo of config.campos) {
      const valor = String(form.get(campo.nome) || '').trim();
      if (campo.obrigatorio && !valor) {
        await showError('Campo obrigatório', `Informe ${campo.label.toLowerCase()}.`);
        return;
      }
      payload[campo.nome] = campo.normalizar ? campo.normalizar(valor) : valor;
    }
    if (config.antesSalvar) await config.antesSalvar(payload, estado.editando);

    const resposta = estado.editando
      ? await supabase.from(config.tabela).update(payload).eq('id', estado.editando)
      : await supabase.from(config.tabela).insert(payload);
    if (resposta.error) throw resposta.error;
    await toast('success', 'Registro salvo com sucesso.');
    limpar();
    await listar();
  }

  async function editar(id) {
    const { data, error } = await supabase.from(config.tabela).select(config.selectEdicao || '*').eq('id', id).single();
    if (error) throw error;
    estado.editando = id;
    for (const campo of config.campos) {
      const controle = document.querySelector(`[name="${campo.nome}"]`);
      if (controle) controle.value = data[campo.nome] ?? '';
    }
  }

  async function alternarStatus(id) {
    const { data, error } = await supabase.from(config.tabela).select(`id, ${config.campoAtivo}`).eq('id', id).single();
    if (error) throw error;
    const novoStatus = !data[config.campoAtivo];
    const resposta = await confirmAction(
      novoStatus ? 'Reativar registro?' : 'Inativar registro?',
      novoStatus ? 'O registro voltará a ficar disponível.' : 'O registro deixará de aparecer como ativo.',
      novoStatus ? 'Reativar' : 'Inativar',
    );
    if (!resposta.isConfirmed) return;
    const update = await supabase.from(config.tabela).update({ [config.campoAtivo]: novoStatus }).eq('id', id);
    if (update.error) throw update.error;
    await toast('success', novoStatus ? 'Registro reativado.' : 'Registro inativado.');
    await listar();
  }

  try {
    await carregarOpcoes();
    renderizarCampos();
    await listar();
  } catch (error) {
    await showError('Erro ao carregar dados', error);
  }

  document.querySelector('#form-crud').addEventListener('submit', (event) => salvar(event).catch((error) => showError('Erro ao salvar', error)));
  document.querySelector('#btn-limpar').addEventListener('click', limpar);
  document.querySelector('#busca').addEventListener('input', () => {
    estado.pagina = 1;
    listar().catch((error) => showError('Erro ao buscar', error));
  });
  document.querySelector('#anterior').addEventListener('click', () => {
    estado.pagina -= 1;
    listar().catch((error) => showError('Erro ao paginar', error));
  });
  document.querySelector('#proxima').addEventListener('click', () => {
    estado.pagina += 1;
    listar().catch((error) => showError('Erro ao paginar', error));
  });
  document.querySelector('#linhas').addEventListener('click', (event) => {
    const editarId = event.target.closest('[data-editar]')?.dataset.editar;
    const statusId = event.target.closest('[data-status]')?.dataset.status;
    if (editarId) editar(editarId).catch((error) => showError('Erro ao editar', error));
    if (statusId) alternarStatus(statusId).catch((error) => showError('Erro ao alterar status', error));
  });
}
