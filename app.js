/**
 * MODA CIRCULAR — app.js
 * Brechó sustentável | LocalStorage only | Vanilla JS
 * Arquitetura modular: ImageUpload → Store → Auth → UI → Router → Pages
 */

/* ============================================================
   1. CONSTANTES & CONFIGURAÇÃO
============================================================ */
const KEYS = {
  usuarios:   'mc_usuarios',
  produtos:   'mc_produtos',
  favoritos:  'mc_favoritos',
  mensagens:  'mc_mensagens',
  avaliacoes: 'mc_avaliacoes',
  sessao:     'mc_sessao',
  tema:       'mc_tema',
  catalogLog: 'mc_catalog_log',
};

const CATEGORIAS = ['Camisetas','Calças','Vestidos','Jaquetas','Calçados','Acessórios'];
const TAMANHOS   = ['PP','P','M','G','GG','XGG','34','36','38','40','42','44','Único'];

const DEFAULT_AVATAR = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%234CAF50'/%3E%3Ccircle cx='50' cy='38' r='20' fill='white'/%3E%3Cellipse cx='50' cy='90' rx='32' ry='25' fill='white'/%3E%3C/svg%3E`;

const CAT_IMAGES = {
  'Camisetas': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=500&fit=crop',
  'Calças':    'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=500&fit=crop',
  'Vestidos':  'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=500&fit=crop',
  'Jaquetas':  'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=500&fit=crop',
  'Calçados':  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=500&fit=crop',
  'Acessórios':'https://images.unsplash.com/photo-1601924638867-3a6de6b7a500?w=400&h=500&fit=crop',
};

const CAT_ICONS = {
  'Camisetas': '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/></svg>',
  'Calças':    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3h18v6l-3 12H6L3 9V3z"/><line x1="12" y1="9" x2="12" y2="21"/></svg>',
  'Vestidos':  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l-4 6h8L12 2z"/><path d="M8 8l-4 14h16L16 8H8z"/></svg>',
  'Jaquetas':  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/></svg>',
  'Calçados':  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12c0-3.31 2.69-6 6-6h8c3.31 0 6 2.69 6 6v2H2v-2z"/><path d="M2 14v4h20v-4"/></svg>',
  'Acessórios':'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>',
};

/* ============================================================
   2. IMAGE UPLOAD — Upload, validação e redimensionamento
============================================================ */
const ImageUpload = {
  MAX_SIZE_MB:    5,
  ACCEPTED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],

  /** Valida tipo e tamanho do arquivo */
  validate(file) {
    if (!this.ACCEPTED_TYPES.includes(file.type))
      return { ok: false, msg: 'Formato inválido. Use JPG, PNG ou WebP.' };
    if (file.size > this.MAX_SIZE_MB * 1024 * 1024)
      return { ok: false, msg: `Arquivo muito grande. Máximo ${this.MAX_SIZE_MB} MB.` };
    return { ok: true };
  },

  /**
   * Redimensiona imagem via Canvas mantendo proporção.
   * @param {File} file
   * @param {number} maxW  Largura máxima em px
   * @param {number} maxH  Altura máxima em px
   * @param {number} quality  Qualidade JPEG/WebP (0–1)
   * @returns {Promise<string>}  data URL
   */
  resizeImage(file, maxW, maxH, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Falha ao ler arquivo.'));
      reader.onload  = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Imagem inválida.'));
        img.onload  = () => {
          let { width, height } = img;
          if (width > maxW || height > maxH) {
            const ratio = Math.min(maxW / width, maxH / height);
            width  = Math.round(width  * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width  = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          const outType = file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
          resolve(canvas.toDataURL(outType, quality));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  },

  /** Formata tamanho de arquivo de forma legível */
  formatSize(bytes) {
    if (bytes < 1024)        return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  },
};

/* ============================================================
   3. STORE — Camada de persistência (LocalStorage)
============================================================ */
const Store = {
  get(key)        { try { return JSON.parse(localStorage.getItem(key)) || []; }  catch { return []; }    },
  set(key, val)   { localStorage.setItem(key, JSON.stringify(val)); },
  getObj(key)     { try { return JSON.parse(localStorage.getItem(key)) || null; } catch { return null; } },
  setObj(key, v)  { localStorage.setItem(key, JSON.stringify(v)); },

  getUsuarios()   { return this.get(KEYS.usuarios); },
  setUsuarios(u)  { this.set(KEYS.usuarios, u); },

  getProdutos()   { return this.get(KEYS.produtos); },
  setProdutos(p)  { this.set(KEYS.produtos, p); },

  getFavoritos()  { return this.get(KEYS.favoritos); },
  setFavoritos(f) { this.set(KEYS.favoritos, f); },

  getMensagens()  { return this.get(KEYS.mensagens); },
  setMensagens(m) { this.set(KEYS.mensagens, m); },

  getAvaliacoes() { return this.get(KEYS.avaliacoes); },
  setAvaliacoes(a){ this.set(KEYS.avaliacoes, a); },

  getSessao()     { return this.getObj(KEYS.sessao); },
  setSessao(s)    { this.setObj(KEYS.sessao, s); },
  clearSessao()   { localStorage.removeItem(KEYS.sessao); },

  getCatalogLog() { return this.getObj(KEYS.catalogLog) || []; },
  setCatalogLog(l){ this.setObj(KEYS.catalogLog, l); },
};

/* ============================================================
   4. INICIALIZAÇÃO DE DADOS PADRÃO
============================================================ */
function initDefaultData() {
  const usuarios = Store.getUsuarios();

  if (!usuarios.find(u => u.email === 'admin@modacircular.com')) {
    usuarios.push({
      id:          'admin',
      nome:        'Administrador',
      email:       'admin@modacircular.com',
      senha:       '123456',
      foto:        DEFAULT_AVATAR,
      biografia:   'Administrador da plataforma Moda Circular.',
      dataCadastro: new Date().toISOString(),
      isAdmin:     true,
    });
    Store.setUsuarios(usuarios);
  }

  if (Store.getProdutos().length === 0) {
    const demoVendedorId = usuarios[0].id;
    const demos = [
      { nome:'Blusa Floral Vintage',      categoria:'Camisetas', tamanho:'M',  marca:'Sem marca', cor:'Floral', preco:25, desc:'Blusa leve com estampa floral, ótimo estado.' },
      { nome:'Calça Jeans Slim',          categoria:'Calças',    tamanho:'40', marca:'Zara',       cor:'Azul',   preco:45, desc:'Calça jeans slim fit, usada poucas vezes.' },
      { nome:'Vestido Midi Verde',        categoria:'Vestidos',  tamanho:'P',  marca:'H&M',        cor:'Verde',  preco:60, desc:'Vestido midi elegante, ideal para festas.' },
      { nome:'Jaqueta Jeans Oversized',   categoria:'Jaquetas',  tamanho:'G',  marca:"Levi's",     cor:'Azul',   preco:80, desc:'Clássica jaqueta jeans oversized.' },
      { nome:'Tênis Branco Casual',       categoria:'Calçados',  tamanho:'38', marca:'Vans',       cor:'Branco', preco:70, desc:'Tênis branco muito conservado.' },
      { nome:'Bolsa Tote Canvas',         categoria:'Acessórios',tamanho:'Único',marca:'Sem marca',cor:'Bege',  preco:30, desc:'Bolsa tote de lona resistente.' },
    ];
    const produtos = demos.map((d, i) => ({
      id:                  `prod_demo_${i}`,
      nome:                d.nome,
      descricao:           d.desc,
      categoria:           d.categoria,
      tamanho:             d.tamanho,
      marca:               d.marca,
      cor:                 d.cor,
      preco:               d.preco,
      imagens:             [CAT_IMAGES[d.categoria] || `https://picsum.photos/seed/${i+1}/400/500`],
      vendedorId:          demoVendedorId,
      dataCadastro:        new Date(Date.now() - i * 86400000).toISOString(),
      status:              'disponivel',
      publicadoNoCatalogo: true,
      dataPublicacao:      new Date(Date.now() - i * 86400000).toISOString(),
      motivoNaoPublicado:  null,
    }));
    Store.setProdutos(produtos);
  }
}

/* ============================================================
   5. AUTH — Autenticação
============================================================ */
const Auth = {
  getUsuario() {
    const sessao = Store.getSessao();
    if (!sessao) return null;
    return Store.getUsuarios().find(u => u.id === sessao.id) || null;
  },
  isLogado() { return !!this.getUsuario(); },

  login(email, senha) {
    const usuario = Store.getUsuarios().find(u => u.email === email && u.senha === senha);
    if (!usuario) return { ok: false, msg: 'E-mail ou senha incorretos.' };
    Store.setSessao({ id: usuario.id });
    return { ok: true, usuario };
  },

  cadastrar(nome, email, senha) {
    const usuarios = Store.getUsuarios();
    if (usuarios.find(u => u.email === email)) return { ok: false, msg: 'E-mail já cadastrado.' };
    const novoUsuario = {
      id:          `user_${Date.now()}`,
      nome, email, senha,
      foto:        DEFAULT_AVATAR,
      biografia:   '',
      dataCadastro: new Date().toISOString(),
      isAdmin:     false,
    };
    usuarios.push(novoUsuario);
    Store.setUsuarios(usuarios);
    Store.setSessao({ id: novoUsuario.id });
    return { ok: true, usuario: novoUsuario };
  },

  logout() {
    Store.clearSessao();
    Router.go('login');
    UI.updateNav();
  },
};

/* ============================================================
   6. TOAST — Notificações
============================================================ */
const Toast = {
  show(msg, tipo = 'success', duracao = 3200) {
    const icons = {
      success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error:   '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      info:    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
      warning: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    };
    const el = document.createElement('div');
    el.className = `toast ${tipo}`;
    el.innerHTML = `${icons[tipo] || ''}<span>${msg}</span>`;
    document.getElementById('toast-container').appendChild(el);
    setTimeout(() => {
      el.classList.add('removing');
      el.addEventListener('animationend', () => el.remove());
    }, duracao);
  },
};

/* ============================================================
   7. MODAL — Confirmação e upload de imagem
============================================================ */
const Modal = {
  _resolve:       null,
  _resolveUpload: null,
  _pendingDataUrl: null,

  /* ── Confirmação genérica ── */
  confirm(titulo, msg) {
    document.getElementById('confirm-title').textContent = titulo;
    document.getElementById('confirm-msg').textContent   = msg;
    document.getElementById('confirm-modal').style.display = 'flex';
    return new Promise(res => { this._resolve = res; });
  },
  _close(val) {
    document.getElementById('confirm-modal').style.display = 'none';
    if (this._resolve) { this._resolve(val); this._resolve = null; }
  },

  /* ── Upload de imagem de produto ── */
  imageUpload() {
    const fileInput   = document.getElementById('upload-file-input');
    const previewWrap = document.getElementById('upload-preview-wrap');
    const dropContent = document.getElementById('upload-drop-content');
    const progress    = document.getElementById('upload-progress');
    const progressBar = document.getElementById('upload-progress-bar');
    const okBtn       = document.getElementById('image-upload-ok');

    if (fileInput)   fileInput.value   = '';
    if (previewWrap) previewWrap.style.display = 'none';
    if (dropContent) dropContent.style.display = 'flex';
    if (progress)    progress.style.display    = 'none';
    if (progressBar) progressBar.style.width   = '0%';
    if (okBtn)       okBtn.disabled = true;
    this._pendingDataUrl = null;

    document.getElementById('image-upload-modal').style.display = 'flex';
    return new Promise(res => { this._resolveUpload = res; });
  },
  _closeUpload(val) {
    document.getElementById('image-upload-modal').style.display = 'none';
    if (this._resolveUpload) { this._resolveUpload(val); this._resolveUpload = null; }
  },
};

/* ============================================================
   8. ROUTER — Navegação entre páginas
============================================================ */
const Router = {
  _currentPage: null,

  go(page, params = {}) {
    if (!Auth.isLogado() && !['login','register'].includes(page)) {
      Router.go('login'); return;
    }
    if (page === 'admin' && !Auth.getUsuario()?.isAdmin) {
      Toast.show('Acesso restrito ao administrador.', 'error'); return;
    }
    if (['login','register'].includes(page) && Auth.isLogado()) {
      page = 'home';
    }

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById(`page-${page}`);
    if (!target) return;
    target.classList.add('active');
    this._currentPage = page;
    window.scrollTo(0, 0);

    const navbar = document.getElementById('navbar');
    navbar.style.display = ['login','register'].includes(page) ? 'none' : 'block';
    document.getElementById('nav-mobile-menu').classList.remove('open');

    const init = {
      home:             Pages.home,
      catalog:          () => Pages.catalog(params),
      'product-detail': () => Pages.productDetail(params.id),
      'new-product':    () => Pages.newProduct(params.editId),
      'my-products':    Pages.myProducts,
      favorites:        Pages.favorites,
      profile:          Pages.profile,
      chat:             () => Pages.chat(params.withUserId),
      admin:            Pages.admin,
      about:            () => {},
      login:            Pages.loginPage,
    };
    if (init[page]) init[page]();
  },
};

/* ============================================================
   9. UI — Utilitários de interface
============================================================ */
const UI = {
  updateNav() {
    const usuario = Auth.getUsuario();
    const navbar  = document.getElementById('navbar');
    if (!usuario) { navbar.style.display = 'none'; return; }

    const avatar = document.getElementById('nav-avatar');
    avatar.src = usuario.foto || DEFAULT_AVATAR;
    avatar.onerror = () => { avatar.src = DEFAULT_AVATAR; };

    document.getElementById('admin-link').style.display = usuario.isAdmin ? 'block' : 'none';
    this.updateFavBadge();
  },

  updateFavBadge() {
    const usuario = Auth.getUsuario();
    if (!usuario) return;
    const favs  = Store.getFavoritos().filter(f => f.userId === usuario.id);
    const badge = document.getElementById('fav-count');
    const total = document.getElementById('fav-total');
    badge.textContent = favs.length;
    badge.style.display = favs.length > 0 ? 'flex' : 'none';
    if (total) total.textContent = `${favs.length} peça${favs.length !== 1 ? 's' : ''}`;
  },

  renderProductGrid(containerId, produtos, opts = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = Array(4).fill(0).map(() => `
      <div class="skeleton-card">
        <div class="skeleton skeleton-img"></div>
        <div class="skeleton-body">
          <div class="skeleton skeleton-line"></div>
          <div class="skeleton skeleton-line short"></div>
          <div class="skeleton skeleton-line price"></div>
        </div>
      </div>
    `).join('');

    setTimeout(() => {
      if (produtos.length === 0) { container.innerHTML = ''; return; }
      container.innerHTML = produtos.map(p => this.productCardHTML(p, opts)).join('');
      this.bindProductCardEvents(container, opts);
    }, 300);
  },

  productCardHTML(produto, opts = {}) {
    const usuario = Auth.getUsuario();
    const favs    = Store.getFavoritos();
    const isFav   = usuario ? favs.some(f => f.userId === usuario.id && f.produtoId === produto.id) : false;
    const isOwner = usuario && produto.vendedorId === usuario.id;
    const img     = produto.imagens?.[0] || CAT_IMAGES[produto.categoria] || `https://picsum.photos/seed/${produto.id}/400/500`;
    const preco   = Number(produto.preco).toLocaleString('pt-BR', { style:'currency', currency:'BRL' });

    // Badge de status no catálogo (exibido apenas para o dono do produto)
    let catalogBadge = '';
    if (isOwner && produto.publicadoNoCatalogo !== undefined) {
      if (produto.publicadoNoCatalogo) {
        catalogBadge = `<div class="catalog-badge published">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          No catálogo
        </div>`;
      } else {
        catalogBadge = `<div class="catalog-badge pending">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          Pendente
        </div>`;
      }
    }

    return `
      <div class="product-card" data-id="${produto.id}">
        <div class="product-card-img-wrap">
          <img class="product-card-img" src="${img}" alt="${produto.nome}" loading="lazy"
               onerror="this.src='https://picsum.photos/seed/${produto.id}/400/500'">
        </div>
        <div class="product-card-body">
          <div class="product-card-name">${produto.nome}</div>
          <div class="product-card-brand">${produto.marca || ''}</div>
          <div class="product-card-meta">
            <span class="tag-pill">${produto.categoria}</span>
            <span class="tag-pill">${produto.tamanho}</span>
          </div>
          <div class="product-card-price">${preco}</div>
          ${catalogBadge}
        </div>
        ${!opts.hideActions && !isOwner ? `
        <div class="product-card-actions">
          <button class="fav-btn ${isFav ? 'active' : ''}" data-fav="${produto.id}" title="${isFav ? 'Remover favorito' : 'Favoritar'}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        </div>` : ''}
        ${isOwner && !opts.hideOwnerActions ? `
        <div class="product-card-actions">
          <button class="btn-outline btn-sm" data-edit-prod="${produto.id}">Editar</button>
          <button class="btn-danger btn-sm"  data-del-prod="${produto.id}">Excluir</button>
        </div>` : ''}
      </div>
    `;
  },

  bindProductCardEvents(container, opts = {}) {
    // Abrir detalhe ao clicar no card
    container.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        Router.go('product-detail', { id: card.dataset.id });
      });
    });

    // Favoritar
    container.querySelectorAll('[data-fav]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        Favoritos.toggle(btn.dataset.fav);
        UI.updateFavBadge();
        // Re-renderiza a grade para atualizar o ícone
        const allProds = container.dataset.grid === 'favorites'
          ? Favoritos.getDoUsuario()
          : null;
        if (allProds) UI.renderProductGrid(container.id, allProds);
        else {
          const isFavNow = Favoritos.isFav(btn.dataset.fav);
          btn.classList.toggle('active', isFavNow);
          btn.querySelector('svg').setAttribute('fill', isFavNow ? 'currentColor' : 'none');
        }
      });
    });

    // Editar produto (owner)
    container.querySelectorAll('[data-edit-prod]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        Router.go('new-product', { editId: btn.dataset.editProd });
      });
    });

    // Excluir produto (owner)
    container.querySelectorAll('[data-del-prod]').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const ok = await Modal.confirm('Excluir produto', 'Este produto será removido permanentemente.');
        if (!ok) return;
        Produtos.excluir(btn.dataset.delProd);
        Toast.show('Produto excluído.', 'success');
        if (opts.onDelete) opts.onDelete();
        else Pages.myProducts();
      });
    });
  },

  starsHTML(nota) {
    return Array(5).fill(0).map((_, i) =>
      `<span class="star ${i < Math.round(nota) ? 'filled' : ''}">★</span>`
    ).join('');
  },

  formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('pt-BR', { day:'2-digit', month:'short', year:'numeric' });
  },
};

/* ============================================================
   10. FAVORITOS
============================================================ */
const Favoritos = {
  toggle(produtoId) {
    const usuario = Auth.getUsuario();
    if (!usuario) return;
    const favs = Store.getFavoritos();
    const idx  = favs.findIndex(f => f.userId === usuario.id && f.produtoId === produtoId);
    if (idx >= 0) {
      favs.splice(idx, 1);
      Toast.show('Removido dos favoritos.', 'info');
    } else {
      favs.push({ userId: usuario.id, produtoId, dataCadastro: new Date().toISOString() });
      Toast.show('Adicionado aos favoritos! ❤️', 'success');
    }
    Store.setFavoritos(favs);
  },

  isFav(produtoId) {
    const usuario = Auth.getUsuario();
    if (!usuario) return false;
    return Store.getFavoritos().some(f => f.userId === usuario.id && f.produtoId === produtoId);
  },

  getDoUsuario() {
    const usuario = Auth.getUsuario();
    if (!usuario) return [];
    const favs    = Store.getFavoritos().filter(f => f.userId === usuario.id);
    const produtos = Store.getProdutos();
    return favs.map(f => produtos.find(p => p.id === f.produtoId)).filter(Boolean);
  },
};

/* ============================================================
   11. PRODUTOS — CRUD com publicação automática no catálogo
============================================================ */
const Produtos = {

  /** Valida campos obrigatórios para publicação no catálogo */
  _validarParaCatalogo(dados) {
    const erros = [];
    if (!dados.nome?.trim())                                       erros.push('nome');
    if (!dados.categoria)                                          erros.push('categoria');
    if (!dados.tamanho)                                            erros.push('tamanho');
    if (!dados.preco || isNaN(dados.preco) || Number(dados.preco) < 0) erros.push('preço');
    if (!dados.imagens?.length)                                    erros.push('imagem');
    return erros;
  },

  /**
   * Cria produto e publica automaticamente no catálogo se todos os
   * campos obrigatórios estiverem preenchidos (incluindo imagem via upload).
   * Registra log de auditoria com data/hora da publicação.
   */
  criar(dados) {
    const usuario  = Auth.getUsuario();
    const produtos = Store.getProdutos();

    const errosCatalogo      = this._validarParaCatalogo(dados);
    const publicadoNoCatalogo = errosCatalogo.length === 0;
    const dataPublicacao      = publicadoNoCatalogo ? new Date().toISOString() : null;

    const novo = {
      id:                  `prod_${Date.now()}`,
      ...dados,
      vendedorId:          usuario.id,
      dataCadastro:        new Date().toISOString(),
      status:              'disponivel',
      publicadoNoCatalogo,
      dataPublicacao,
      motivoNaoPublicado:  publicadoNoCatalogo
        ? null
        : `Campos incompletos: ${errosCatalogo.join(', ')}`,
    };
    produtos.push(novo);
    Store.setProdutos(produtos);

    // Registro de auditoria
    const log = Store.getCatalogLog();
    log.push({
      produtoId:   novo.id,
      nomeProduto: novo.nome,
      vendedorId:  usuario.id,
      acao:        publicadoNoCatalogo ? 'PUBLICADO_CATALOGO' : 'AGUARDANDO_REVISAO',
      timestamp:   new Date().toISOString(),
      detalhes:    publicadoNoCatalogo
        ? 'Produto publicado automaticamente no catálogo.'
        : novo.motivoNaoPublicado,
    });
    Store.setCatalogLog(log);

    return novo;
  },

  atualizar(id, dados) {
    const produtos = Store.getProdutos();
    const idx = produtos.findIndex(p => p.id === id);
    if (idx < 0) return null;

    // Re-valida para atualizar o status do catálogo
    const erros = this._validarParaCatalogo(dados);
    const publicadoNoCatalogo = erros.length === 0;

    produtos[idx] = {
      ...produtos[idx],
      ...dados,
      publicadoNoCatalogo,
      dataPublicacao:     publicadoNoCatalogo ? (produtos[idx].dataPublicacao || new Date().toISOString()) : null,
      motivoNaoPublicado: publicadoNoCatalogo ? null : `Campos incompletos: ${erros.join(', ')}`,
    };
    Store.setProdutos(produtos);
    return produtos[idx];
  },

  excluir(id) {
    Store.setProdutos(Store.getProdutos().filter(p => p.id !== id));
    Store.setFavoritos(Store.getFavoritos().filter(f => f.produtoId !== id));
  },

  buscar(filtros = {}) {
    let lista = Store.getProdutos();
    const { texto, categoria, tamanho, precoMax, ordenar } = filtros;

    if (texto) {
      const q = texto.toLowerCase();
      lista = lista.filter(p =>
        p.nome.toLowerCase().includes(q) ||
        p.descricao?.toLowerCase().includes(q) ||
        p.marca?.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q)
      );
    }
    if (categoria) lista = lista.filter(p => p.categoria === categoria);
    if (tamanho)   lista = lista.filter(p => p.tamanho   === tamanho);
    if (precoMax)  lista = lista.filter(p => Number(p.preco) <= Number(precoMax));

    if (ordenar === 'price-asc')  lista.sort((a,b) => a.preco - b.preco);
    if (ordenar === 'price-desc') lista.sort((a,b) => b.preco - a.preco);
    if (ordenar === 'date-asc')   lista.sort((a,b) => new Date(a.dataCadastro) - new Date(b.dataCadastro));
    else                          lista.sort((a,b) => new Date(b.dataCadastro) - new Date(a.dataCadastro));

    return lista;
  },
};

/* ============================================================
   12. AVALIAÇÕES
============================================================ */
const Avaliacoes = {
  adicionar(avaliadoId, nota, comentario) {
    const usuario = Auth.getUsuario();
    if (!usuario) return;
    const avs = Store.getAvaliacoes();
    avs.push({
      id:            `av_${Date.now()}`,
      avaliadorId:   usuario.id,
      avaliadorNome: usuario.nome,
      avaliadorFoto: usuario.foto,
      avaliadoId,
      nota,
      comentario,
      data:          new Date().toISOString(),
    });
    Store.setAvaliacoes(avs);
  },

  getDoVendedor(vendedorId) {
    return Store.getAvaliacoes().filter(a => a.avaliadoId === vendedorId);
  },

  media(vendedorId) {
    const avs = this.getDoVendedor(vendedorId);
    if (!avs.length) return 0;
    return avs.reduce((acc, a) => acc + a.nota, 0) / avs.length;
  },
};

/* ============================================================
   13. CHAT — Somente envio manual; sem respostas automáticas
   ──────────────────────────────────────────────────────────
   POLÍTICA: Nenhuma mensagem pode ser gerada ou enviada sem
   ação explícita e manual do usuário logado. O sistema NÃO
   possui respostas automáticas, mensagens pré-programadas,
   gatilhos de envio automático nem qualquer mecanismo que
   produza conteúdo sem intervenção direta do vendedor.
============================================================ */
const Chat = {
  getConversa(userId1, userId2) {
    const chave = [userId1, userId2].sort().join('_');
    return Store.getMensagens().filter(m => m.chave === chave);
  },

  /**
   * Envia mensagem APENAS do usuário logado no momento.
   * Não há caminho para mensagens automáticas passarem por aqui.
   * @param {string} paraId  ID do destinatário
   * @param {string} texto   Conteúdo digitado manualmente
   */
  enviar(paraId, texto) {
    const usuario = Auth.getUsuario();
    // Dupla garantia: requer usuário logado e texto não vazio
    if (!usuario || !texto.trim()) return;
    const msgs  = Store.getMensagens();
    const chave = [usuario.id, paraId].sort().join('_');
    msgs.push({
      id:     `msg_${Date.now()}`,
      chave,
      deId:   usuario.id,   // sempre o usuário logado; nunca injetado externamente
      paraId,
      texto:  texto.trim(),
      data:   new Date().toISOString(),
      manual: true,          // flag de auditoria: confirma envio manual
    });
    Store.setMensagens(msgs);
  },

  getConversas() {
    const usuario  = Auth.getUsuario();
    if (!usuario) return [];
    const msgs     = Store.getMensagens();
    const usuarios = Store.getUsuarios();
    const chaves   = new Set();
    const conversas = [];

    msgs.forEach(m => {
      if (m.deId !== usuario.id && m.paraId !== usuario.id) return;
      if (chaves.has(m.chave)) return;
      chaves.add(m.chave);
      const outroId = m.deId === usuario.id ? m.paraId : m.deId;
      const outro   = usuarios.find(u => u.id === outroId);
      if (!outro) return;
      const ultimas = msgs
        .filter(x => x.chave === m.chave)
        .sort((a,b) => new Date(b.data) - new Date(a.data));
      conversas.push({ outro, chave: m.chave, ultima: ultimas[0] });
    });

    return conversas.sort((a,b) => new Date(b.ultima.data) - new Date(a.ultima.data));
  },
};

/* ============================================================
   14. PAGES — Lógica de cada tela
============================================================ */
const Pages = {

  /* ── LOGIN ───────────────────────────────────────────────── */
  loginPage() {
    const usuarios  = Store.getUsuarios().filter(u => !u.isAdmin);
    const produtos  = Store.getProdutos();
    const favoritos = Store.getFavoritos();
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('stat-users',    usuarios.length);
    set('stat-products', produtos.length);
    set('stat-favs',     favoritos.length);
  },

  /* ── HOME ────────────────────────────────────────────────── */
  home() {
    const produtos  = Store.getProdutos();
    const usuarios  = Store.getUsuarios().filter(u => !u.isAdmin);
    const favs      = Store.getFavoritos();
    const avs       = Store.getAvaliacoes();
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('h-stat-users',    usuarios.length);
    set('h-stat-products', produtos.length);
    set('h-stat-favs',     favs.length);
    set('h-stat-reviews',  avs.length);

    const catGrid = document.getElementById('categories-grid');
    if (catGrid) {
      catGrid.innerHTML = CATEGORIAS.map(cat => `
        <div class="category-card" data-cat="${cat}">
          <div class="cat-icon">${CAT_ICONS[cat] || ''}</div>
          <span>${cat}</span>
        </div>
      `).join('');
      catGrid.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', () => Router.go('catalog', { categoria: card.dataset.cat }));
      });
    }

    const destaque = [...produtos].sort((a,b) => new Date(b.dataCadastro) - new Date(a.dataCadastro)).slice(0,6);
    UI.renderProductGrid('home-products-grid', destaque);
  },

  /* ── CATALOG ─────────────────────────────────────────────── */
  catalog(params = {}) {
    let filtroAtivo = {
      texto:     '',
      categoria: params.categoria || '',
      tamanho:   '',
      precoMax:  500,
      ordenar:   'date-desc',
    };

    const renderCatalog = () => {
      const lista  = Produtos.buscar(filtroAtivo);
      const count  = document.getElementById('catalog-count');
      const empty  = document.getElementById('catalog-empty');
      const grid   = document.getElementById('catalog-products-grid');
      if (count) count.textContent = `${lista.length} peça${lista.length !== 1 ? 's' : ''}`;
      if (empty) empty.style.display = lista.length === 0 ? 'flex' : 'none';
      if (grid)  grid.style.display  = lista.length === 0 ? 'none' : 'grid';
      UI.renderProductGrid('catalog-products-grid', lista);
    };

    // Filtros de categoria
    const catChips = document.getElementById('filter-categories');
    if (catChips) {
      catChips.innerHTML = CATEGORIAS.map(c => `
        <button class="filter-chip ${filtroAtivo.categoria === c ? 'active' : ''}" data-cat="${c}">${c}</button>
      `).join('');
      catChips.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          filtroAtivo.categoria = filtroAtivo.categoria === chip.dataset.cat ? '' : chip.dataset.cat;
          catChips.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
          if (filtroAtivo.categoria) chip.classList.add('active');
          renderCatalog();
        });
      });
    }

    // Filtros de tamanho
    const sizeChips = document.getElementById('filter-sizes');
    if (sizeChips) {
      sizeChips.innerHTML = TAMANHOS.map(t => `
        <button class="filter-chip" data-size="${t}">${t}</button>
      `).join('');
      sizeChips.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          filtroAtivo.tamanho = filtroAtivo.tamanho === chip.dataset.size ? '' : chip.dataset.size;
          sizeChips.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
          if (filtroAtivo.tamanho) chip.classList.add('active');
          renderCatalog();
        });
      });
    }

    // Range de preço
    const priceRange = document.getElementById('price-range');
    const priceLabel = document.getElementById('price-label');
    if (priceRange) {
      priceRange.value = filtroAtivo.precoMax;
      priceRange.addEventListener('input', () => {
        filtroAtivo.precoMax = +priceRange.value;
        if (priceLabel) priceLabel.textContent = priceRange.value;
        renderCatalog();
      });
    }

    // Ordenação
    const sortSel = document.getElementById('sort-select');
    if (sortSel) {
      sortSel.value = filtroAtivo.ordenar;
      sortSel.addEventListener('change', () => {
        filtroAtivo.ordenar = sortSel.value;
        renderCatalog();
      });
    }

    // Busca no catálogo
    const catSearch = document.getElementById('catalog-search');
    if (catSearch) {
      catSearch.addEventListener('input', () => {
        filtroAtivo.texto = catSearch.value;
        renderCatalog();
      });
    }

    // Limpar filtros
    document.getElementById('clear-filters')?.addEventListener('click', () => {
      filtroAtivo = { texto:'', categoria:'', tamanho:'', precoMax:500, ordenar:'date-desc' };
      if (priceRange) { priceRange.value = 500; }
      if (priceLabel) priceLabel.textContent = '500';
      if (sortSel)    sortSel.value = 'date-desc';
      if (catSearch)  catSearch.value = '';
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      renderCatalog();
    });

    // Toggle filtros mobile
    document.getElementById('toggle-filters-btn')?.addEventListener('click', () => {
      document.getElementById('filters-sidebar')?.classList.toggle('open');
    });

    renderCatalog();
  },

  /* ── PRODUCT DETAIL ──────────────────────────────────────── */
  productDetail(id) {
    const produto  = Store.getProdutos().find(p => p.id === id);
    if (!produto) { Router.go('catalog'); return; }

    const usuarios = Store.getUsuarios();
    const vendedor = usuarios.find(u => u.id === produto.vendedorId);
    const usuario  = Auth.getUsuario();
    const preco    = Number(produto.preco).toLocaleString('pt-BR', { style:'currency', currency:'BRL' });
    const avs      = Avaliacoes.getDoVendedor(produto.vendedorId);
    const media    = Avaliacoes.media(produto.vendedorId);
    const isOwner  = usuario?.id === produto.vendedorId;
    const isFav    = Favoritos.isFav(id);

    const gallery = document.getElementById('detail-gallery');
    if (gallery) {
      const imgs = produto.imagens?.length ? produto.imagens : [CAT_IMAGES[produto.categoria] || `https://picsum.photos/seed/${id}/400/500`];
      gallery.innerHTML = `
        <img id="main-img" class="detail-main-img" src="${imgs[0]}" alt="${produto.nome}"
             onerror="this.src='https://picsum.photos/seed/${id}/400/500'">
        ${imgs.length > 1 ? `<div class="detail-thumbs">${imgs.map((img,i) => `
          <img class="detail-thumb ${i===0?'active':''}" src="${img}" data-idx="${i}" alt="Foto ${i+1}"
               onerror="this.src='https://picsum.photos/seed/${id}${i}/400/500'">
        `).join('')}</div>` : ''}
      `;
      gallery.querySelectorAll('.detail-thumb').forEach(thumb => {
        thumb.addEventListener('click', () => {
          document.getElementById('main-img').src = thumb.src;
          gallery.querySelectorAll('.detail-thumb').forEach(t => t.classList.remove('active'));
          thumb.classList.add('active');
        });
      });
    }

    const info = document.getElementById('detail-info');
    if (info) {
      info.innerHTML = `
        <h1>${produto.nome}</h1>
        <div class="detail-price">${preco}</div>
        <div class="detail-seller" style="cursor:pointer" id="detail-seller-btn">
          <img src="${vendedor?.foto || DEFAULT_AVATAR}" alt="${vendedor?.nome}"
               onerror="this.src='${DEFAULT_AVATAR}'">
          <div class="detail-seller-info">
            <h4>${vendedor?.nome || 'Vendedor'}</h4>
            <p>${UI.starsHTML(media)} ${media.toFixed(1)} (${avs.length} avaliação${avs.length !== 1 ? 'ões' : ''})</p>
          </div>
        </div>
        <div class="detail-attrs">
          <div class="detail-attr"><div class="attr-label">Categoria</div><div class="attr-val">${produto.categoria}</div></div>
          <div class="detail-attr"><div class="attr-label">Tamanho</div><div class="attr-val">${produto.tamanho}</div></div>
          <div class="detail-attr"><div class="attr-label">Marca</div><div class="attr-val">${produto.marca || '—'}</div></div>
          <div class="detail-attr"><div class="attr-label">Cor</div><div class="attr-val">${produto.cor || '—'}</div></div>
        </div>
        <p style="color:var(--text-secondary);line-height:1.75">${produto.descricao || ''}</p>
        <div class="detail-actions">
          ${!isOwner ? `
            <button class="btn-primary" id="chat-with-seller" style="flex:1">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              Falar com vendedor
            </button>
            <button class="fav-btn ${isFav ? 'active' : ''}" id="detail-fav-btn"
                    style="width:44px;height:44px;border:2px solid var(--border);border-radius:var(--radius-sm)">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
          ` : `
            <button class="btn-outline" id="edit-this-product">Editar anúncio</button>
          `}
        </div>
      `;

      document.getElementById('chat-with-seller')?.addEventListener('click', () => {
        Router.go('chat', { withUserId: produto.vendedorId });
      });

      document.getElementById('detail-fav-btn')?.addEventListener('click', () => {
        Favoritos.toggle(id);
        const favNow = Favoritos.isFav(id);
        const btn = document.getElementById('detail-fav-btn');
        btn.classList.toggle('active', favNow);
        btn.querySelector('svg').setAttribute('fill', favNow ? 'currentColor' : 'none');
        UI.updateFavBadge();
      });

      document.getElementById('edit-this-product')?.addEventListener('click', () => {
        Router.go('new-product', { editId: id });
      });
    }

    this._renderReviews(produto.vendedorId, id);
  },

  _renderReviews(vendedorId, produtoId) {
    const reviewsContainer = document.getElementById('detail-reviews');
    const formWrap         = document.getElementById('review-form-wrap');
    const usuario          = Auth.getUsuario();
    const avs              = Avaliacoes.getDoVendedor(vendedorId);

    if (reviewsContainer) {
      reviewsContainer.innerHTML = avs.length
        ? avs.map(av => `
          <div class="review-card">
            <div class="review-header">
              <img src="${av.avaliadorFoto || DEFAULT_AVATAR}" alt="${av.avaliadorNome}"
                   onerror="this.src='${DEFAULT_AVATAR}'">
              <div class="review-header-info">
                <h4>${av.avaliadorNome}</h4>
                <span>${UI.formatDate(av.data)}</span>
              </div>
              <div class="stars" style="margin-left:auto">${UI.starsHTML(av.nota)}</div>
            </div>
            <p style="font-size:14px;color:var(--text-secondary)">${av.comentario || ''}</p>
          </div>
        `).join('')
        : '<p style="color:var(--text-muted);font-size:14px">Nenhuma avaliação ainda.</p>';
    }

    if (formWrap && usuario && usuario.id !== vendedorId) {
      const jaAvaliou = avs.some(a => a.avaliadorId === usuario.id);
      if (!jaAvaliou) {
        let notaSelecionada = 0;
        formWrap.innerHTML = `
          <div class="review-form">
            <h3>Avaliar vendedor</h3>
            <div class="stars" id="review-stars-input">
              ${Array(5).fill(0).map((_,i) => `<span class="star" data-val="${i+1}">★</span>`).join('')}
            </div>
            <div class="form-group">
              <label>Comentário</label>
              <textarea id="review-comment" rows="3" placeholder="Deixe seu comentário…"></textarea>
            </div>
            <button class="btn-primary" id="submit-review">Enviar avaliação</button>
          </div>
        `;
        const starsInput = document.getElementById('review-stars-input');
        starsInput.querySelectorAll('.star').forEach(star => {
          star.addEventListener('mouseover', () => {
            const v = +star.dataset.val;
            starsInput.querySelectorAll('.star').forEach((s,i) => s.classList.toggle('hover', i < v));
          });
          star.addEventListener('mouseleave', () => {
            starsInput.querySelectorAll('.star').forEach((s,i) => {
              s.classList.remove('hover');
              s.classList.toggle('filled', i < notaSelecionada);
            });
          });
          star.addEventListener('click', () => {
            notaSelecionada = +star.dataset.val;
            starsInput.querySelectorAll('.star').forEach((s,i) => s.classList.toggle('filled', i < notaSelecionada));
          });
        });
        document.getElementById('submit-review').addEventListener('click', () => {
          if (!notaSelecionada) { Toast.show('Selecione uma nota.', 'warning'); return; }
          Avaliacoes.adicionar(vendedorId, notaSelecionada, document.getElementById('review-comment').value.trim());
          Toast.show('Avaliação enviada! Obrigado.', 'success');
          this._renderReviews(vendedorId, produtoId);
        });
      } else {
        formWrap.innerHTML = '<p style="color:var(--text-muted);font-size:14px;margin-top:12px">Você já avaliou este vendedor.</p>';
      }
    }
  },

  /* ── NEW / EDIT PRODUCT ──────────────────────────────────── */
  newProduct(editId = null) {
    let imagens = [];
    let produto = null;

    const titleEl = document.getElementById('product-form-title');
    const saveBtn = document.getElementById('save-product-btn');

    if (editId) {
      produto = Store.getProdutos().find(p => p.id === editId);
      if (!produto) return;
      document.getElementById('edit-product-id').value = editId;
      document.getElementById('p-name').value     = produto.nome;
      document.getElementById('p-brand').value    = produto.marca || '';
      document.getElementById('p-desc').value     = produto.descricao || '';
      document.getElementById('p-category').value = produto.categoria;
      document.getElementById('p-size').value     = produto.tamanho;
      document.getElementById('p-color').value    = produto.cor || '';
      document.getElementById('p-price').value    = produto.preco;
      imagens = [...(produto.imagens || [])];
      if (titleEl) titleEl.textContent = 'Editar anúncio';
      if (saveBtn)  saveBtn.textContent = 'Salvar alterações';
    } else {
      document.getElementById('product-form').reset();
      document.getElementById('edit-product-id').value = '';
      imagens = [];
      if (titleEl) titleEl.textContent = 'Anunciar nova peça';
      if (saveBtn)  saveBtn.textContent = 'Publicar anúncio';
    }

    const renderSlots = () => {
      const slotsContainer = document.getElementById('image-slots');
      if (!slotsContainer) return;
      slotsContainer.innerHTML = imagens.map((url, i) => `
        <div class="image-slot">
          <img src="${url}" alt="Imagem ${i+1}"
               onerror="this.src='https://picsum.photos/seed/${i}/400/500'">
          <button class="image-slot-remove" data-idx="${i}">✕</button>
        </div>
      `).join('');
      slotsContainer.querySelectorAll('.image-slot-remove').forEach(btn => {
        btn.addEventListener('click', () => {
          imagens.splice(+btn.dataset.idx, 1);
          renderSlots();
        });
      });
    };
    renderSlots();

    // Adicionar imagem via upload de arquivo
    const addBtn = document.getElementById('add-image-btn');
    if (addBtn) {
      addBtn._handler && addBtn.removeEventListener('click', addBtn._handler);
      addBtn._handler = async () => {
        if (imagens.length >= 4) { Toast.show('Máximo de 4 imagens.', 'warning'); return; }
        const dataUrl = await Modal.imageUpload();
        if (dataUrl) { imagens.push(dataUrl); renderSlots(); }
      };
      addBtn.addEventListener('click', addBtn._handler);
    }

    document.getElementById('cancel-product-btn')?.addEventListener('click', () => Router.go('my-products'));

    if (saveBtn) {
      saveBtn._handler && saveBtn.removeEventListener('click', saveBtn._handler);
      saveBtn._handler = () => {
        const nome      = document.getElementById('p-name').value.trim();
        const categoria = document.getElementById('p-category').value;
        const tamanho   = document.getElementById('p-size').value;
        const preco     = document.getElementById('p-price').value;
        const descricao = document.getElementById('p-desc').value.trim();
        const marca     = document.getElementById('p-brand').value.trim();
        const cor       = document.getElementById('p-color').value.trim();

        if (!nome || !categoria || !tamanho || !preco) {
          Toast.show('Preencha os campos obrigatórios.', 'error'); return;
        }
        if (isNaN(preco) || Number(preco) < 0) {
          Toast.show('Preço inválido.', 'error'); return;
        }

        const dados = { nome, categoria, tamanho, preco: Number(preco), descricao, marca, cor, imagens };

        if (editId) {
          Produtos.atualizar(editId, dados);
          Toast.show('Anúncio atualizado com sucesso!', 'success');
        } else {
          const criado = Produtos.criar(dados);
          if (criado.publicadoNoCatalogo) {
            Toast.show('Peça anunciada e publicada automaticamente no catálogo! 🎉', 'success');
          } else {
            Toast.show(`Peça salva, mas pendente no catálogo. Motivo: ${criado.motivoNaoPublicado}`, 'warning', 5000);
          }
        }
        Router.go('my-products');
      };
      saveBtn.addEventListener('click', saveBtn._handler);
    }
  },

  /* ── MY PRODUCTS ─────────────────────────────────────────── */
  myProducts() {
    const usuario = Auth.getUsuario();
    const lista   = Store.getProdutos().filter(p => p.vendedorId === usuario.id);
    const empty   = document.getElementById('my-products-empty');
    const grid    = document.getElementById('my-products-grid');

    if (empty) empty.style.display = lista.length === 0 ? 'flex' : 'none';
    if (grid)  grid.style.display  = lista.length === 0 ? 'none' : 'grid';

    UI.renderProductGrid('my-products-grid', lista, { onDelete: Pages.myProducts });
  },

  /* ── FAVORITES ───────────────────────────────────────────── */
  favorites() {
    const lista = Favoritos.getDoUsuario();
    const empty = document.getElementById('favorites-empty');
    const grid  = document.getElementById('favorites-grid');

    if (empty) empty.style.display = lista.length === 0 ? 'flex' : 'none';
    if (grid)  grid.style.display  = lista.length === 0 ? 'none' : 'grid';

    UI.updateFavBadge();
    UI.renderProductGrid('favorites-grid', lista);
  },

  /* ── PROFILE ─────────────────────────────────────────────── */
  profile() {
    const usuario  = Auth.getUsuario();
    const produtos = Store.getProdutos().filter(p => p.vendedorId === usuario.id);
    const avs      = Avaliacoes.getDoVendedor(usuario.id);
    const media    = Avaliacoes.media(usuario.id);

    // Header do perfil
    const headerCard = document.getElementById('profile-header-card');
    if (headerCard) {
      headerCard.innerHTML = `
        <img class="profile-avatar-lg" src="${usuario.foto || DEFAULT_AVATAR}" alt="${usuario.nome}"
             onerror="this.src='${DEFAULT_AVATAR}'">
        <div class="profile-info">
          <h2>${usuario.nome}</h2>
          <p>${usuario.biografia || 'Sem biografia ainda.'}</p>
          <div class="profile-meta">
            <span><strong>${produtos.length}</strong> publicações</span>
            <span><strong>${avs.length}</strong> avaliações</span>
            <span>${UI.starsHTML(media)} <strong>${media.toFixed(1)}</strong></span>
            <span>Membro desde ${UI.formatDate(usuario.dataCadastro)}</span>
          </div>
        </div>
      `;
    }

    // Tab publicações
    UI.renderProductGrid('profile-products-grid', produtos, { hideOwnerActions: true });

    // Tab avaliações
    const reviewsList = document.getElementById('profile-reviews-list');
    if (reviewsList) {
      reviewsList.innerHTML = avs.length
        ? avs.map(av => `
          <div class="review-card">
            <div class="review-header">
              <img src="${av.avaliadorFoto || DEFAULT_AVATAR}" alt="${av.avaliadorNome}"
                   onerror="this.src='${DEFAULT_AVATAR}'">
              <div class="review-header-info">
                <h4>${av.avaliadorNome}</h4>
                <span>${UI.formatDate(av.data)}</span>
              </div>
              <div class="stars" style="margin-left:auto">${UI.starsHTML(av.nota)}</div>
            </div>
            <p style="font-size:14px;color:var(--text-secondary)">${av.comentario || ''}</p>
          </div>
        `).join('')
        : '<p style="color:var(--text-muted)">Nenhuma avaliação recebida ainda.</p>';
    }

    // Preview de avatar na aba de edição
    const avatarEdit = document.getElementById('profile-avatar-edit');
    if (avatarEdit) {
      avatarEdit.innerHTML = `
        <img src="${usuario.foto || DEFAULT_AVATAR}" alt="Avatar" id="preview-avatar"
             onerror="this.src='${DEFAULT_AVATAR}'">
        <span style="font-size:13px;color:var(--text-muted)">Pré-visualização</span>
      `;
    }

    // Estado local da foto pendente (antes de salvar)
    let pendingAvatarDataUrl = null;

    // Botão de upload de foto de perfil
    const avatarUploadBtn   = document.getElementById('avatar-upload-btn');
    const avatarFileInput   = document.getElementById('avatar-file-input');
    const avatarProgress    = document.getElementById('avatar-upload-progress');
    const avatarProgressBar = document.getElementById('avatar-progress-bar');
    const avatarProgressLbl = document.getElementById('avatar-progress-label');

    if (avatarUploadBtn) {
      const newBtn = avatarUploadBtn.cloneNode(true);
      avatarUploadBtn.parentNode.replaceChild(newBtn, avatarUploadBtn);
      newBtn.addEventListener('click', () => document.getElementById('avatar-file-input')?.click());
    }

    if (avatarFileInput) {
      const newInput = avatarFileInput.cloneNode(true);
      avatarFileInput.parentNode.replaceChild(newInput, avatarFileInput);

      newInput.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const check = ImageUpload.validate(file);
        if (!check.ok) { Toast.show(check.msg, 'error'); return; }

        if (avatarProgress)    avatarProgress.style.display    = 'block';
        if (avatarProgressBar) avatarProgressBar.style.width   = '30%';
        if (avatarProgressLbl) avatarProgressLbl.textContent   = 'Redimensionando…';

        try {
          // Gera duas resoluções: full para exibição, thumb para navbar/cards
          const [full] = await Promise.all([
            ImageUpload.resizeImage(file, 400, 400, 0.85),
            ImageUpload.resizeImage(file, 80,  80,  0.8),
          ]);

          if (avatarProgressBar) avatarProgressBar.style.width  = '100%';
          if (avatarProgressLbl) avatarProgressLbl.textContent  = 'Pronto!';

          pendingAvatarDataUrl = full;
          const previewEl = document.getElementById('preview-avatar');
          if (previewEl) previewEl.src = full;

          setTimeout(() => {
            if (avatarProgress) avatarProgress.style.display = 'none';
          }, 900);

          Toast.show('Foto carregada! Clique em "Salvar alterações" para confirmar.', 'info');
        } catch {
          if (avatarProgress) avatarProgress.style.display = 'none';
          Toast.show('Erro ao processar imagem.', 'error');
        }
      });
    }

    // Preenche campos do formulário
    document.getElementById('edit-name').value   = usuario.nome;
    document.getElementById('edit-email').value  = usuario.email;
    document.getElementById('edit-bio').value    = usuario.biografia || '';
    document.getElementById('edit-password').value  = '';
    document.getElementById('edit-password2').value = '';

    // Tabs
    document.querySelectorAll('#page-profile .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#page-profile .tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('#page-profile .tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab)?.classList.add('active');
      });
    });

    // Salvar perfil — clona para evitar handlers duplicados
    const saveProfileBtn = document.getElementById('save-profile-btn');
    if (saveProfileBtn) {
      const newSave = saveProfileBtn.cloneNode(true);
      saveProfileBtn.parentNode.replaceChild(newSave, saveProfileBtn);

      newSave.addEventListener('click', () => {
        const nome  = document.getElementById('edit-name').value.trim();
        const email = document.getElementById('edit-email').value.trim();
        const bio   = document.getElementById('edit-bio').value.trim();
        const pass  = document.getElementById('edit-password').value;
        const pass2 = document.getElementById('edit-password2').value;

        if (!nome || !email) { Toast.show('Nome e e-mail são obrigatórios.', 'error'); return; }
        if (pass && pass !== pass2) { Toast.show('As senhas não conferem.', 'error'); return; }

        const outros = Store.getUsuarios().filter(u => u.id !== usuario.id);
        if (outros.find(u => u.email === email)) {
          Toast.show('E-mail já em uso por outro usuário.', 'error'); return;
        }

        // Usa foto do upload; se nenhuma nova foto, mantém a atual
        const fotoFinal = pendingAvatarDataUrl || usuario.foto || DEFAULT_AVATAR;
        const atualizacao = { nome, email, biografia: bio, foto: fotoFinal };
        if (pass) atualizacao.senha = pass;

        const usuarios = Store.getUsuarios().map(u =>
          u.id === usuario.id ? { ...u, ...atualizacao } : u
        );
        Store.setUsuarios(usuarios);
        UI.updateNav();
        Toast.show('Perfil atualizado com sucesso!', 'success');
        Pages.profile();
      });
    }
  },

  /* ── CHAT ────────────────────────────────────────────────────
     Política: apenas o usuário logado pode enviar mensagens.
     Nenhuma mensagem automática é gerada pelo sistema.
     O botão "Falar com vendedor" abre a conversa sem enviar
     nenhuma mensagem automática — cabe ao comprador digitar.
  ─────────────────────────────────────────────────────────── */
  chat(withUserId = null) {
    const usuario    = Auth.getUsuario();
    const conversas  = Chat.getConversas();
    const convPanel  = document.getElementById('chat-conversations');
    const chatEmpty  = document.getElementById('chat-empty');
    const chatWindow = document.getElementById('chat-window');

    if (chatEmpty) chatEmpty.style.display = conversas.length === 0 && !withUserId ? 'flex' : 'none';

    // Abre conversa vazia com o vendedor — SEM enviar mensagem automática
    if (withUserId && withUserId !== usuario.id) {
      const outro = Store.getUsuarios().find(u => u.id === withUserId);
      if (outro) {
        setTimeout(() => this._openChat(withUserId, chatWindow, usuario), 100);
      }
    }

    // Lista de conversas
    if (convPanel) {
      const todasConversas = Chat.getConversas();
      convPanel.innerHTML = todasConversas.length > 0
        ? todasConversas.map(c => `
            <div class="chat-conv-item" data-uid="${c.outro.id}">
              <img src="${c.outro.foto || DEFAULT_AVATAR}" alt="${c.outro.nome}"
                   onerror="this.src='${DEFAULT_AVATAR}'">
              <div class="chat-conv-info">
                <h4>${c.outro.nome}</h4>
                <p>${c.ultima?.texto || ''}</p>
              </div>
            </div>
          `).join('')
        : '';

      convPanel.querySelectorAll('.chat-conv-item').forEach(item => {
        item.addEventListener('click', () => {
          convPanel.querySelectorAll('.chat-conv-item').forEach(i => i.classList.remove('active'));
          item.classList.add('active');
          this._openChat(item.dataset.uid, chatWindow, usuario);
        });
      });
    }

    if (withUserId) {
      const item = convPanel?.querySelector(`[data-uid="${withUserId}"]`);
      if (item) { item.classList.add('active'); this._openChat(withUserId, chatWindow, usuario); }
    }
  },

  _openChat(outroId, chatWindow, usuario) {
    const outro = Store.getUsuarios().find(u => u.id === outroId);
    if (!outro || !chatWindow) return;

    chatWindow.innerHTML = `
      <div class="chat-header">
        <img src="${outro.foto || DEFAULT_AVATAR}" alt="${outro.nome}"
             onerror="this.src='${DEFAULT_AVATAR}'">
        <div>
          <h4>${outro.nome}</h4>
          <p style="font-size:12px;color:var(--text-muted)">Resposta apenas pelo vendedor</p>
        </div>
      </div>
      <div class="chat-messages" id="chat-msgs"></div>
      <div class="chat-input-area">
        <input type="text" id="chat-input" placeholder="Digite sua mensagem…" autocomplete="off" />
        <button class="chat-send-btn" id="chat-send" title="Enviar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    `;

    const renderMsgs = () => {
      const msgs    = Chat.getConversa(usuario.id, outroId);
      const msgsCon = document.getElementById('chat-msgs');
      if (!msgsCon) return;
      if (msgs.length === 0) {
        msgsCon.innerHTML = `
          <div style="text-align:center;padding:32px 16px;color:var(--text-muted);font-size:14px">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
                 style="margin:0 auto 12px;display:block;opacity:.4">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            <p>Nenhuma mensagem ainda.<br/>Envie a primeira!</p>
          </div>`;
        return;
      }
      msgsCon.innerHTML = msgs.map(m => `
        <div class="chat-msg ${m.deId === usuario.id ? 'mine' : 'theirs'}">
          <div class="chat-bubble">${m.texto}</div>
          <div class="chat-msg-time">
            ${new Date(m.data).toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' })}
          </div>
        </div>
      `).join('');
      msgsCon.scrollTop = msgsCon.scrollHeight;
    };
    renderMsgs();

    // Envio MANUAL: apenas quando o usuário clica no botão ou pressiona Enter
    // Nenhum timeout, setTimeout, setInterval ou callback automático envia mensagens
    const sendMsg = () => {
      const input = document.getElementById('chat-input');
      const texto = input?.value.trim();
      if (!texto) return;
      Chat.enviar(outroId, texto);  // deId = usuário logado, nunca outra entidade
      input.value = '';
      renderMsgs();
    };

    document.getElementById('chat-send')?.addEventListener('click', sendMsg);
    document.getElementById('chat-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); }
    });
  },

  /* ── ADMIN ───────────────────────────────────────────────── */
  admin() {
    const usuarios = Store.getUsuarios();
    const produtos = Store.getProdutos();
    const favs     = Store.getFavoritos();
    const avs      = Store.getAvaliacoes();
    const msgs     = Store.getMensagens();

    const statsGrid = document.getElementById('admin-stats-grid');
    if (statsGrid) {
      const stats = [
        { label:'Usuários',   val: usuarios.filter(u=>!u.isAdmin).length, icon:'user',  color:'#E8F5E9', iconColor:'#2E7D32' },
        { label:'Produtos',   val: produtos.length,                        icon:'box',   color:'#E3F2FD', iconColor:'#1976D2' },
        { label:'Favoritos',  val: favs.length,                            icon:'heart', color:'#FCE4EC', iconColor:'#C62828' },
        { label:'Avaliações', val: avs.length,                             icon:'star',  color:'#FFF8E1', iconColor:'#F57F17' },
        { label:'Mensagens',  val: msgs.length,                            icon:'msg',   color:'#F3E5F5', iconColor:'#7B1FA2' },
      ];
      const icons = {
        user: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
        box:  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
        heart:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
        star: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
        msg:  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      };
      statsGrid.innerHTML = stats.map(s => `
        <div class="admin-stat-card">
          <div class="stat-icon" style="background:${s.color};color:${s.iconColor}">${icons[s.icon]}</div>
          <strong>${s.val}</strong><span>${s.label}</span>
        </div>
      `).join('');
    }

    const usersBody = document.getElementById('admin-users-tbody');
    if (usersBody) {
      const userProdutos = (id) => produtos.filter(p => p.vendedorId === id).length;
      usersBody.innerHTML = usuarios.filter(u => !u.isAdmin).map(u => `
        <tr>
          <td><div class="user-cell">
            <img src="${u.foto || DEFAULT_AVATAR}" alt="${u.nome}" onerror="this.src='${DEFAULT_AVATAR}'">
            <span>${u.nome}</span>
          </div></td>
          <td>${u.email}</td>
          <td>${UI.formatDate(u.dataCadastro)}</td>
          <td>${userProdutos(u.id)}</td>
          <td><button class="btn-danger btn-sm" data-del-user="${u.id}">Excluir</button></td>
        </tr>
      `).join('');
      usersBody.querySelectorAll('[data-del-user]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const ok = await Modal.confirm('Excluir usuário', 'Todos os dados deste usuário e seus produtos serão removidos.');
          if (!ok) return;
          const uid = btn.dataset.delUser;
          Store.setUsuarios(Store.getUsuarios().filter(u => u.id !== uid));
          const prodsDel = Store.getProdutos().filter(p => p.vendedorId === uid).map(p => p.id);
          Store.setProdutos(Store.getProdutos().filter(p => p.vendedorId !== uid));
          Store.setFavoritos(Store.getFavoritos().filter(f => f.userId !== uid && !prodsDel.includes(f.produtoId)));
          Toast.show('Usuário excluído.', 'success');
          Pages.admin();
        });
      });
    }

    const prodsBody = document.getElementById('admin-products-tbody');
    if (prodsBody) {
      prodsBody.innerHTML = produtos.map(p => {
        const vendedor = usuarios.find(u => u.id === p.vendedorId);
        return `
          <tr>
            <td>${p.nome}</td>
            <td>${vendedor?.nome || '—'}</td>
            <td><span class="tag-pill">${p.categoria}</span></td>
            <td>${Number(p.preco).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</td>
            <td>${UI.formatDate(p.dataCadastro)}</td>
            <td><button class="btn-danger btn-sm" data-del-prod="${p.id}">Excluir</button></td>
          </tr>
        `;
      }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">Nenhum produto</td></tr>';
      prodsBody.querySelectorAll('[data-del-prod]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const ok = await Modal.confirm('Excluir produto', 'Este produto será removido permanentemente.');
          if (!ok) return;
          Produtos.excluir(btn.dataset.delProd);
          Toast.show('Produto excluído.', 'success');
          Pages.admin();
        });
      });
    }

    document.querySelectorAll('#page-admin .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#page-admin .tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('#page-admin .tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab)?.classList.add('active');
      });
    });
  },
};

/* ============================================================
   15. TEMA — Claro / Escuro
============================================================ */
const Tema = {
  init() {
    this.aplicar(localStorage.getItem(KEYS.tema) || 'light');
  },
  aplicar(tema) {
    document.documentElement.setAttribute('data-theme', tema);
    localStorage.setItem(KEYS.tema, tema);
    document.getElementById('theme-icon-sun').style.display  = tema === 'dark'  ? 'none'  : 'block';
    document.getElementById('theme-icon-moon').style.display = tema === 'light' ? 'none'  : 'block';
  },
  toggle() {
    this.aplicar(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  },
};

/* ============================================================
   16. EVENT LISTENERS GLOBAIS
============================================================ */
function bindGlobalEvents() {

  // ── Navegação por data-page ──────────────────────────────
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page]');
    if (!btn) return;
    const page = btn.dataset.page;
    if (page) Router.go(page);
  });

  // ── Login ────────────────────────────────────────────────
  document.getElementById('login-btn')?.addEventListener('click', () => {
    const email = document.getElementById('login-email').value.trim();
    const senha = document.getElementById('login-password').value;
    if (!email || !senha) { Toast.show('Preencha e-mail e senha.', 'error'); return; }
    const res = Auth.login(email, senha);
    if (!res.ok) { Toast.show(res.msg, 'error'); return; }
    UI.updateNav();
    Toast.show(`Bem-vindo, ${res.usuario.nome}! 👋`, 'success');
    Router.go('home');
  });
  document.getElementById('login-email')?.addEventListener('keydown',    e => { if (e.key==='Enter') document.getElementById('login-btn').click(); });
  document.getElementById('login-password')?.addEventListener('keydown', e => { if (e.key==='Enter') document.getElementById('login-btn').click(); });

  // ── Cadastro ─────────────────────────────────────────────
  document.getElementById('register-btn')?.addEventListener('click', () => {
    const nome   = document.getElementById('reg-name').value.trim();
    const email  = document.getElementById('reg-email').value.trim();
    const senha  = document.getElementById('reg-password').value;
    const senha2 = document.getElementById('reg-password2').value;
    if (!nome || !email || !senha) { Toast.show('Preencha todos os campos.', 'error'); return; }
    if (senha.length < 6)          { Toast.show('Senha deve ter no mínimo 6 caracteres.', 'error'); return; }
    if (senha !== senha2)          { Toast.show('As senhas não conferem.', 'error'); return; }
    const res = Auth.cadastrar(nome, email, senha);
    if (!res.ok) { Toast.show(res.msg, 'error'); return; }
    UI.updateNav();
    Toast.show('Conta criada com sucesso! 🌱', 'success');
    Router.go('home');
  });

  // ── Logout ───────────────────────────────────────────────
  document.getElementById('logout-btn')?.addEventListener('click',        () => Auth.logout());
  document.getElementById('logout-btn-mobile')?.addEventListener('click', () => Auth.logout());

  // ── Tema ─────────────────────────────────────────────────
  document.getElementById('theme-btn')?.addEventListener('click', () => Tema.toggle());

  // ── Modal confirm ────────────────────────────────────────
  document.getElementById('confirm-ok')?.addEventListener('click',     () => Modal._close(true));
  document.getElementById('confirm-cancel')?.addEventListener('click', () => Modal._close(false));
  document.getElementById('confirm-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) Modal._close(false);
  });

  // ── Modal upload de imagem (produto) ─────────────────────
  (function bindUploadModal() {
    const modal       = document.getElementById('image-upload-modal');
    const dropZone    = document.getElementById('upload-drop-zone');
    const fileInput   = document.getElementById('upload-file-input');
    const previewWrap = document.getElementById('upload-preview-wrap');
    const dropContent = document.getElementById('upload-drop-content');
    const progress    = document.getElementById('upload-progress');
    const progressBar = document.getElementById('upload-progress-bar');
    const progressLbl = document.getElementById('upload-progress-label');
    const okBtn       = document.getElementById('image-upload-ok');
    const cancelBtn   = document.getElementById('image-upload-cancel');
    const changeBtn   = document.getElementById('upload-change-btn');

    async function processFile(file) {
      const check = ImageUpload.validate(file);
      if (!check.ok) { Toast.show(check.msg, 'error'); return; }

      if (progress)    progress.style.display    = 'block';
      if (progressBar) progressBar.style.width   = '20%';
      if (progressLbl) progressLbl.textContent   = 'Redimensionando…';

      try {
        const dataUrl = await ImageUpload.resizeImage(file, 800, 1000, 0.85);

        if (progressBar) progressBar.style.width = '90%';
        if (progressLbl) progressLbl.textContent = 'Quase lá…';

        Modal._pendingDataUrl = dataUrl;

        const previewImg = document.getElementById('upload-preview-img');
        const fileName   = document.getElementById('upload-file-name');
        const fileSize   = document.getElementById('upload-file-size');
        if (previewImg)  previewImg.src         = dataUrl;
        if (fileName)    fileName.textContent   = file.name;
        if (fileSize)    fileSize.textContent   = ImageUpload.formatSize(file.size);

        if (dropContent) dropContent.style.display = 'none';
        if (previewWrap) previewWrap.style.display  = 'flex';
        if (progress)    progress.style.display     = 'none';
        if (okBtn)       okBtn.disabled = false;
        if (progressBar) progressBar.style.width = '0%';
      } catch {
        if (progress) progress.style.display = 'none';
        Toast.show('Erro ao processar imagem.', 'error');
      }
    }

    // Clique na zona de drop → abre file picker
    dropZone?.addEventListener('click', (e) => {
      if (e.target.closest('#upload-preview-wrap')) return;
      fileInput?.click();
    });

    fileInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    });

    changeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (fileInput) { fileInput.value = ''; fileInput.click(); }
    });

    dropZone?.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });
    dropZone?.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone?.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file);
    });

    okBtn?.addEventListener('click',     () => Modal._closeUpload(Modal._pendingDataUrl || null));
    cancelBtn?.addEventListener('click', () => Modal._closeUpload(null));
    modal?.addEventListener('click', (e) => { if (e.target === modal) Modal._closeUpload(null); });
  })();

  // ── Modal esqueci senha ───────────────────────────────────
  document.getElementById('forgot-link')?.addEventListener('click', () => {
    document.getElementById('forgot-modal').style.display = 'flex';
  });
  document.getElementById('forgot-cancel')?.addEventListener('click', () => {
    document.getElementById('forgot-modal').style.display = 'none';
  });
  document.getElementById('forgot-send')?.addEventListener('click', () => {
    const email = document.getElementById('forgot-email').value.trim();
    if (!email) { Toast.show('Informe seu e-mail.', 'error'); return; }
    document.getElementById('forgot-modal').style.display = 'none';
    Toast.show(`Instruções enviadas para ${email} (simulado).`, 'info');
  });

  // ── Toggle senha (mostrar/ocultar) ───────────────────────
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.toggle-pass');
    if (!btn) return;
    const input = document.getElementById(btn.dataset.target);
    if (!input) return;
    input.type = input.type === 'password' ? 'text' : 'password';
  });

  // ── Dropdown do avatar ───────────────────────────────────
  document.getElementById('nav-avatar')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('nav-dropdown').classList.toggle('open');
  });
  document.addEventListener('click', () => {
    document.getElementById('nav-dropdown')?.classList.remove('open');
  });

  // ── Busca global (navbar) ────────────────────────────────
  document.getElementById('global-search')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') Router.go('catalog', { texto: e.target.value });
  });

  // ── Hamburger ────────────────────────────────────────────
  document.getElementById('nav-hamburger')?.addEventListener('click', () => {
    document.getElementById('nav-mobile-menu').classList.toggle('open');
  });
}

/* ============================================================
   17. TEST SUITE — Testes automatizados das 3 funcionalidades
   Executar no console do navegador: RunTests()
============================================================ */
const TestSuite = {
  _results: [],
  _pass: 0,
  _fail: 0,

  _assert(name, condition, detail = '') {
    const ok = !!condition;
    this._results.push({ name, ok, detail });
    if (ok) this._pass++; else this._fail++;
    console[ok ? 'log' : 'error'](`[TEST] ${ok ? '✅ PASS' : '❌ FAIL'}: ${name}${detail ? ' — ' + detail : ''}`);
    return ok;
  },

  /* Testa redimensionamento de imagem */
  async testImageResize() {
    const canvas = document.createElement('canvas');
    canvas.width = 1200; canvas.height = 1500;
    canvas.getContext('2d').fillRect(0,0,1200,1500);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const blob    = await (await fetch(dataUrl)).blob();
    const file    = new File([blob], 'test.jpg', { type: 'image/jpeg' });

    const resized = await ImageUpload.resizeImage(file, 800, 1000, 0.85);
    const img     = new Image();
    await new Promise(r => { img.onload = r; img.src = resized; });

    this._assert('Upload: imagem redimensionada para máx 800px largura',   img.naturalWidth  <= 800,  `w=${img.naturalWidth}`);
    this._assert('Upload: imagem redimensionada para máx 1000px altura',   img.naturalHeight <= 1000, `h=${img.naturalHeight}`);
    this._assert('Upload: proporção mantida (ratio ~0.8)',
      Math.abs(img.naturalWidth / img.naturalHeight - 1200/1500) < 0.02);
    this._assert('Upload: retorna data URL válida', resized.startsWith('data:image/'));
  },

  /* Testa validação de tipo e tamanho */
  testFileValidation() {
    const makeFile = (name, type, sizeMB) =>
      new File([new ArrayBuffer(Math.floor(sizeMB * 1024 * 1024))], name, { type });

    this._assert('Validação: aceita image/jpeg',       ImageUpload.validate(makeFile('a.jpg',  'image/jpeg', 1)).ok);
    this._assert('Validação: aceita image/png',        ImageUpload.validate(makeFile('a.png',  'image/png',  1)).ok);
    this._assert('Validação: aceita image/webp',       ImageUpload.validate(makeFile('a.webp', 'image/webp', 1)).ok);
    this._assert('Validação: rejeita image/gif',      !ImageUpload.validate(makeFile('a.gif',  'image/gif',  1)).ok);
    this._assert('Validação: rejeita application/pdf',!ImageUpload.validate(makeFile('a.pdf',  'application/pdf', 1)).ok);
    this._assert('Validação: aceita 4.9 MB',           ImageUpload.validate(makeFile('a.jpg',  'image/jpeg', 4.9)).ok);
    this._assert('Validação: rejeita 6 MB',           !ImageUpload.validate(makeFile('a.jpg',  'image/jpeg', 6)).ok);
  },

  /* Testa upload de foto de perfil */
  async testAvatarUpdate() {
    const canvas = document.createElement('canvas');
    canvas.width = 300; canvas.height = 300;
    canvas.getContext('2d').fillStyle = '#81C784';
    canvas.getContext('2d').fillRect(0,0,300,300);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    const blob    = await (await fetch(dataUrl)).blob();
    const file    = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });

    const thumb = await ImageUpload.resizeImage(file, 80, 80, 0.8);
    const img   = new Image();
    await new Promise(r => { img.onload = r; img.src = thumb; });

    this._assert('Avatar: thumbnail máx 80px largura',  img.naturalWidth  <= 80);
    this._assert('Avatar: thumbnail máx 80px altura',   img.naturalHeight <= 80);
    this._assert('Avatar: retorna data URL',            thumb.startsWith('data:image/'));
    this._assert('Avatar: thumbnail menor que original', thumb.length < dataUrl.length);

    const fullSize = await ImageUpload.resizeImage(file, 400, 400, 0.85);
    const full = new Image();
    await new Promise(r => { full.onload = r; full.src = fullSize; });
    this._assert('Avatar: full size máx 400px largura', full.naturalWidth  <= 400);
    this._assert('Avatar: full size máx 400px altura',  full.naturalHeight <= 400);
  },

  /* Testa publicação automática no catálogo */
  testCatalogAutoPublish() {
    const admin = Store.getUsuarios().find(u => u.isAdmin);
    if (admin) Store.setSessao({ id: admin.id });

    const preCount = Store.getProdutos().length;

    // Produto COMPLETO → publicado automaticamente
    const completo = Produtos.criar({
      nome: 'Produto Teste Completo', categoria: 'Calçados',
      tamanho: '40', preco: 59.90, descricao: 'Descrição de teste.',
      marca: 'TestBrand', cor: 'Azul',
      imagens: ['data:image/jpeg;base64,/9j/test'],
    });

    this._assert('Catálogo: produto salvo no Store',            Store.getProdutos().length === preCount + 1);
    this._assert('Catálogo: produto completo → publicado=true', completo.publicadoNoCatalogo === true);
    this._assert('Catálogo: dataPublicacao preenchida',         !!completo.dataPublicacao);
    this._assert('Catálogo: motivoNaoPublicado=null',           completo.motivoNaoPublicado === null);

    // Produto INCOMPLETO (sem imagem, preço inválido) → não publicado
    const incompleto = Produtos.criar({
      nome: 'Produto Teste Incompleto', categoria: 'Camisetas',
      tamanho: 'M', preco: null, imagens: [],
    });

    this._assert('Catálogo: produto incompleto → publicado=false',    incompleto.publicadoNoCatalogo === false);
    this._assert('Catálogo: motivoNaoPublicado preenchido',            !!incompleto.motivoNaoPublicado);
    this._assert('Catálogo: motivoNaoPublicado menciona campos faltantes',
      incompleto.motivoNaoPublicado.includes('preço') || incompleto.motivoNaoPublicado.includes('imagem'));

    // Auditoria
    const log = Store.getCatalogLog();
    const lc  = log.find(l => l.produtoId === completo.id);
    const li  = log.find(l => l.produtoId === incompleto.id);
    this._assert('Auditoria: log gerado para produto completo',     !!lc);
    this._assert('Auditoria: ação PUBLICADO_CATALOGO',              lc?.acao === 'PUBLICADO_CATALOGO');
    this._assert('Auditoria: timestamp registrado',                 !!lc?.timestamp);
    this._assert('Auditoria: log gerado para produto incompleto',   !!li);
    this._assert('Auditoria: ação AGUARDANDO_REVISAO',              li?.acao === 'AGUARDANDO_REVISAO');

    // Limpa produtos de teste
    Store.setProdutos(Store.getProdutos().filter(p => p.id !== completo.id && p.id !== incompleto.id));
  },

  /* Testa que chat NÃO gera mensagens automáticas */
  testChatNoAutoMessages() {
    const msgsBefore = Store.getMensagens().length;

    // Simula navegação para chat com um vendedor — não deve criar nenhuma mensagem
    const usuarios = Store.getUsuarios();
    const admin    = usuarios.find(u => u.isAdmin);
    const outro    = usuarios.find(u => !u.isAdmin);
    if (!admin || !outro) {
      this._assert('Chat: teste pulado (dados insuficientes)', true);
      return;
    }

    Store.setSessao({ id: admin.id });

    // Chat.getConversas não gera mensagens
    Chat.getConversas();
    this._assert('Chat: getConversas não cria mensagens', Store.getMensagens().length === msgsBefore);

    // Chat.getConversa não gera mensagens
    Chat.getConversa(admin.id, outro.id);
    this._assert('Chat: getConversa não cria mensagens',   Store.getMensagens().length === msgsBefore);

    // Chat.enviar com texto vazio não salva
    Chat.enviar(outro.id, '   ');
    this._assert('Chat: envio de texto vazio bloqueado',   Store.getMensagens().length === msgsBefore);

    // Chat.enviar com texto válido salva 1 mensagem e marca manual:true
    Chat.enviar(outro.id, 'Teste manual');
    const msgsAfter = Store.getMensagens();
    this._assert('Chat: envio manual registra 1 mensagem', msgsAfter.length === msgsBefore + 1);
    this._assert('Chat: mensagem enviada tem flag manual=true',
      msgsAfter[msgsAfter.length - 1].manual === true);
    this._assert('Chat: remetente é o usuário logado (admin.id)',
      msgsAfter[msgsAfter.length - 1].deId === admin.id);

    // Remove mensagem de teste
    Store.setMensagens(Store.getMensagens().slice(0, msgsBefore));
  },

  async run() {
    this._results = []; this._pass = 0; this._fail = 0;
    console.group('%c[MODA CIRCULAR] Test Suite', 'font-weight:bold;color:#4CAF50;font-size:14px');

    this.testFileValidation();
    await this.testImageResize();
    await this.testAvatarUpdate();
    this.testCatalogAutoPublish();
    this.testChatNoAutoMessages();

    console.groupEnd();

    const total = this._results.length;
    console.log(`\n📊 Resultado: ${this._pass}/${total} testes passaram${this._fail > 0 ? ` (${this._fail} falha(s))` : ''}`);

    if (this._fail === 0) {
      Toast.show(`✅ Todos os ${total} testes passaram!`, 'success', 5000);
    } else {
      Toast.show(`⚠️ ${this._pass}/${total} passaram. ${this._fail} falha(s) — veja o Console.`, 'warning', 7000);
    }
    return { pass: this._pass, fail: this._fail, results: this._results };
  },
};

window.RunTests = () => TestSuite.run();

/* ============================================================
   18. BOOTSTRAP — Inicialização da aplicação
============================================================ */
function bootstrap() {
  initDefaultData();
  Tema.init();
  bindGlobalEvents();
  UI.updateNav();

  if (Auth.isLogado()) {
    Router.go('home');
  } else {
    Router.go('login');
  }
}

document.addEventListener('DOMContentLoaded', bootstrap);
