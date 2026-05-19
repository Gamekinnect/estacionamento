import { iniciarCrud } from './crud.js';

iniciarCrud({
  titulo: 'Clientes',
  subtitulo: 'Cadastro de clientes mensalistas',
  tabela: 'clientes',
  formTitulo: 'Dados do cliente',
  campoBusca: 'nome',
  ordem: 'nome',
  campoAtivo: 'ativo',
  selectLista: 'id, nome, telefone, email, ativo',
  campos: [
    { nome: 'nome', label: 'Nome', obrigatorio: true },
    { nome: 'telefone', label: 'Telefone', obrigatorio: true },
    { nome: 'email', label: 'E-mail', tipo: 'email', obrigatorio: true },
  ],
  colunas: [
    { label: 'Nome', valor: (item) => item.nome },
    { label: 'Telefone', valor: (item) => item.telefone },
    { label: 'E-mail', valor: (item) => item.email },
    { label: 'Situação', valor: (item) => (item.ativo ? 'Ativo' : 'Inativo') },
  ],
});
