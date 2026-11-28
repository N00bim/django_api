const API = '/api/item/';
const lista = document.getElementById('item-list');
const contador = document.getElementById('item-count');
const mensagem = document.getElementById('feedback');
const filtroCor = document.getElementById('color-filter');
const filtroTier = document.getElementById('tier-filter');
const busca = document.getElementById('search-form');
const campoId = document.getElementById('item-id');
const formulario = document.getElementById('item-form');
const dialogo = document.getElementById('item-dialog');
const erroFormulario = document.getElementById('form-error');

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = 'feedback feedback--' + tipo;
  mensagem.hidden = false;
}

function mostrarItens(itens) {
  lista.innerHTML = '';
  contador.textContent = itens.length + (itens.length === 1 ? ' item' : ' itens');

  if (itens.length === 0) {
    lista.innerHTML = '<div class="empty-state"><strong>Nenhum item encontrado.</strong><span>Altere os filtros ou crie um novo item.</span></div>';
    return;
  }

  const tiers = ['', 'I', 'II', 'III', 'IV'];
  for (const item of itens) {
    const cartao = document.createElement('article');
    const cor = item.color.toLowerCase();
    cartao.className = 'item-card';
    cartao.innerHTML = '<div class="item-card__meta"><span class="color-dot"></span><span class="item-card__color"></span><span class="item-card__id"></span></div>' +
      '<h2 class="item-card__name"></h2><p class="item-card__description"></p>' +
      '<div class="item-card__footer"><div><span class="tier-label">Tier</span><strong class="item-card__tier"></strong></div>' +
      '<div class="item-card__price"><span>Preço</span><strong></strong></div></div>' +
      '<div class="item-card__actions"><button class="button button--ghost" type="button">Editar</button>' +
      '<button class="button button--danger" type="button">Excluir</button></div>';

    cartao.querySelector('.color-dot').classList.add('color-dot--' + cor);
    cartao.querySelector('.item-card__color').textContent = item.color;
    cartao.querySelector('.item-card__id').textContent = '#' + item.id;
    cartao.querySelector('.item-card__name').classList.add('item-card__name--' + cor);
    cartao.querySelector('.item-card__name').textContent = item.name;
    cartao.querySelector('.item-card__description').textContent = item.description;
    cartao.querySelector('.item-card__tier').textContent = tiers[item.tier.number] || '—';
    cartao.querySelector('.item-card__price strong').textContent = '§ ' + Number(item.tier.price).toLocaleString('pt-BR');
    cartao.querySelector('.button--ghost').onclick = function () { abrirEdicao(item); };
    cartao.querySelector('.button--danger').onclick = function () { excluirItem(item); };
    lista.appendChild(cartao);
  }
}

async function carregarItens() {
  mensagem.hidden = true;
  const parametros = new URLSearchParams();
  if (filtroCor.value) parametros.set('color', filtroCor.value);
  if (filtroTier.value) parametros.set('tier', filtroTier.value);

  try {
    const resposta = await fetch(API + (parametros.toString() ? '?' + parametros.toString() : ''));
    const dados = await resposta.json();
    if (resposta.ok) {
      mostrarItens(dados.item_list);
      return true;
    }
    mostrarItens([]);
    mostrarMensagem(dados.erro || 'Não foi possível carregar os itens.', 'error');
  } catch (erro) {
    mostrarItens([]);
    mostrarMensagem('Não foi possível conectar à API.', 'error');
  }
  return false;
}

busca.addEventListener('submit', async function (evento) {
  evento.preventDefault();
  const id = campoId.value.trim();
  if (!id) {
    filtroCor.value = '';
    filtroTier.value = '';
    carregarItens();
    return;
  }
  mensagem.hidden = true;
  try {
    const resposta = await fetch(API + encodeURIComponent(id) + '/');
    const dados = await resposta.json();
    if (resposta.ok) {
      mostrarItens([dados]);
    } else {
      mostrarItens([]);
      mostrarMensagem(dados.erro || 'Não foi possível buscar o item.', 'error');
    }
  } catch (erro) {
    mostrarItens([]);
    mostrarMensagem('Não foi possível conectar à API.', 'error');
  }
});

function abrirNovoItem() {
  formulario.reset();
  document.getElementById('editing-id').value = '';
  document.getElementById('dialog-title').textContent = 'Novo item';
  erroFormulario.hidden = true;
  dialogo.showModal();
  document.getElementById('item-name').focus();
}

function abrirEdicao(item) {
  document.getElementById('editing-id').value = item.id;
  document.getElementById('dialog-title').textContent = 'Editar item';
  document.getElementById('item-name').value = item.name;
  document.getElementById('item-description').value = item.description;
  document.getElementById('item-color').value = item.color;
  document.getElementById('item-tier').value = item.tier.number;
  erroFormulario.hidden = true;
  dialogo.showModal();
  document.getElementById('item-name').focus();
}

formulario.addEventListener('submit', async function (evento) {
  evento.preventDefault();
  const id = document.getElementById('editing-id').value;
  const item = {
    name: document.getElementById('item-name').value.trim(),
    description: document.getElementById('item-description').value.trim(),
    color: document.getElementById('item-color').value,
    tier: Number(document.getElementById('item-tier').value),
  };

  try {
    const resposta = await fetch(id ? API + id + '/' : API, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    const dados = await resposta.json();
    if (resposta.ok) {
      dialogo.close();
      if (await carregarItens()) mostrarMensagem(id ? 'Item atualizado com sucesso.' : 'Item criado com sucesso.', 'success');
    } else {
      erroFormulario.textContent = dados.erro || 'Não foi possível salvar o item.';
      erroFormulario.hidden = false;
    }
  } catch (erro) {
    erroFormulario.textContent = 'Não foi possível conectar à API.';
    erroFormulario.hidden = false;
  }
});

async function excluirItem(item) {
  if (!confirm('Excluir “' + item.name + '”? Esta ação não pode ser desfeita.')) return;
  try {
    const resposta = await fetch(API + item.id + '/', {
      method: 'DELETE',
    });
    if (resposta.status === 204) {
      if (await carregarItens()) mostrarMensagem('Item excluído com sucesso.', 'success');
    } else {
      const dados = await resposta.json();
      mostrarMensagem(dados.erro || 'Não foi possível excluir o item.', 'error');
    }
  } catch (erro) {
    mostrarMensagem('Não foi possível conectar à API.', 'error');
  }
}

filtroCor.addEventListener('change', carregarItens);
filtroTier.addEventListener('change', carregarItens);
document.getElementById('new-item-button').addEventListener('click', abrirNovoItem);
document.getElementById('close-dialog').addEventListener('click', function () { dialogo.close(); });
document.getElementById('cancel-dialog').addEventListener('click', function () { dialogo.close(); });

carregarItens();
