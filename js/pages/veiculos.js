import { iniciarCrud } from './crud.js';
import { normalizarPlaca } from '../utils/format.js';

iniciarCrud({
  titulo: 'Veículos',
  subtitulo: 'Cadastro de veículos mensalistas e avulsos',
  tabela: 'veiculos',
  formTitulo: 'Dados do veículo',
  campoBusca: 'placa',
  ordem: 'placa',
  campoAtivo: 'ativo',
  selectLista: 'id, placa, cor, tipo_cliente, ativo, clientes(nome), marcas(nome), modelos(nome)',
  campos: [
    {
      nome: 'cliente_id',
      label: 'Cliente',
      tipo: 'select',
      tabela: 'clientes',
      select: 'id, nome',
      rotuloOpcao: (item) => item.nome,
    },
    {
      nome: 'marca_id',
      label: 'Marca',
      tipo: 'select',
      obrigatorio: true,
      tabela: 'marcas',
      select: 'id, nome',
      rotuloOpcao: (item) => item.nome,
    },
    {
      nome: 'modelo_id',
      label: 'Modelo',
      tipo: 'select',
      obrigatorio: true,
      tabela: 'modelos',
      select: 'id, nome',
      rotuloOpcao: (item) => item.nome,
    },
    { nome: 'placa', label: 'Placa', obrigatorio: true, normalizar: normalizarPlaca },
    { nome: 'cor', label: 'Cor', obrigatorio: true },
    {
      nome: 'tipo_cliente',
      label: 'Tipo do veículo',
      tipo: 'select',
      obrigatorio: true,
      opcoes: [
        { id: 'mensalista', nome: 'Mensalista' },
        { id: 'avulso', nome: 'Avulso' },
      ],
      rotuloOpcao: (item) => item.nome,
    },
  ],
  antesSalvar(payload) {
    if (!payload.cliente_id) payload.cliente_id = null;
    if (payload.tipo_cliente === 'mensalista' && !payload.cliente_id) {
      throw new Error('Veículo mensalista precisa estar vinculado a um cliente.');
    }
  },
  colunas: [
    { label: 'Placa', valor: (item) => item.placa },
    { label: 'Marca', valor: (item) => item.marcas?.nome || '-' },
    { label: 'Modelo', valor: (item) => item.modelos?.nome || '-' },
    { label: 'Cliente', valor: (item) => item.clientes?.nome || 'Avulso' },
    { label: 'Tipo', valor: (item) => item.tipo_cliente === 'mensalista' ? 'Mensalista' : 'Avulso' },
    { label: 'Situação', valor: (item) => (item.ativo ? 'Ativo' : 'Inativo') },
  ],
});
