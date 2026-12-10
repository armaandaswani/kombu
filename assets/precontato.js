// Pré-contato da Kombú: revenda, parcerias e o pedido do cliente (/experimente).
// Uma pergunta por tela, com barra de progresso, no mesmo desenho do
// pré-contato da Orbital. Escolha única segue sozinha; escolha múltipla e
// campos mostram "Continuar". No fim, um resumo editável e o botão abre o
// WhatsApp da Kombú com as respostas organizadas. O lead também vai para o
// CRM (/api/lead) sem segurar o WhatsApp: falhar ali não impede o envio.
// Abre por qualquer [data-precontato="revenda|parceria"] ou por ?contato na URL.
(() => {
  "use strict";
  const WHATSAPP = "5592992097165";
  const AUTO_DELAY = 260;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ORIGEM = { id: "origem", kind: "single", group: "contato", label: "Como conheceu a Kombú", t: "Como você conheceu a Kombú?",
    options: ["Instagram", "Feira ou evento", "Em um parceiro da Kombú", "Amigo ou conhecido", "Outro"], other: "Outro", otherLabel: "Onde você conheceu a Kombú?" };

  const PROFISSIONAIS = ["Nutricionista ou nutrólogo(a)", "Personal trainer", "Professor(a) de yoga, pilates ou meditação", "Fisioterapeuta ou terapeuta"];
  const CRIADOR = "Criador(a) de conteúdo";
  const EVENTOS = "Organizo eventos";

  const FLOWS = {
    revenda: {
      type: "revenda",
      intro: "Olá! Vim pelo site da Kombú e quero revender no meu espaço.",
      groups: { espaco: "O espaço", publico: "Público", interesse: "Interesse", contato: "Contato" },
      done: "Você conversa direto com a equipe da Kombú.",
      steps: [
        { id: "tipo", kind: "single", group: "espaco", label: "Tipo", t: "Que tipo de espaço você tem?",
          options: ["Café ou confeitaria", "Restaurante ou bistrô", "Empório ou mercado", "Academia ou estúdio", "Hotel ou pousada", "Outro"], other: "Outro", otherLabel: "Qual é o tipo de espaço?" },
        { id: "vende", kind: "single", group: "espaco", label: "Já vende", t: "Você já vende kombucha ou outras bebidas naturais?",
          options: ["Já vendo kombucha", "Vendo outras bebidas naturais", "Ainda não"] },
        // Público: diz se o cliente do espaço é o cliente da Kombú (premium,
        // natural, bem-estar). Dois toques: estilo de vida e, sem perguntar
        // renda, o preço que o espaço já cobra (indica a classe atendida).
        { id: "publicos", kind: "multi", max: 3, group: "publico", label: "Estilo de vida", t: "Como é o dia a dia de quem frequenta seu espaço?", s: "Escolha até 3.",
          options: ["Pratica yoga, pilates ou meditação", "Treina e cuida do corpo", "Prefere produtos naturais e orgânicos", "Aprecia gastronomia e cafés especiais", "Público variado, sem um perfil definido"] },
        { id: "preco", kind: "single", group: "publico", label: "Preço médio de uma bebida", t: "Quanto custa, em média, uma bebida no seu espaço?", s: "Um suco, um café especial ou uma água de coco, por exemplo.",
          options: ["Até R$ 8", "De R$ 8 a R$ 15", "De R$ 15 a R$ 25", "Acima de R$ 25", "Ainda não vendo bebidas"] },
        { id: "geladeira", kind: "single", group: "espaco", label: "Geladeira", t: "Seu espaço tem geladeira para bebidas?", s: "A Kombú fica sempre gelada, entre 0 e 5 °C.",
          options: ["Sim, tenho geladeira ou expositor", "Ainda não tenho", "Quero conversar sobre isso"] },
        // Sem limite de sabores (dono, 07/12/2026). O pedido mínimo é de 20 garrafas, com 5 de cada
        // sabor: a partir do 5º sabor o mínimo sobe, e o rodapé avisa (perFlavor, minOrder).
        { id: "sabores", kind: "flavors", perFlavor: 5, minOrder: 20, group: "interesse", label: "Sabores", t: "Quais sabores chamam sua atenção?", s: "Escolha quantos quiser. O mínimo é de 5 garrafas por sabor. Se preferir, a gente sugere na conversa.", optional: true },
        // Pedido personalizado (dono, 07/12/2026): rótulo do parceiro ou outro tamanho, como os
        // 300 ml da Casa Agridoce. Mínimo e preço mudam e são combinados na conversa.
        // Duas opções só (dono, 07/12/2026: três confundiam o cliente).
        { id: "personalizado", kind: "single", group: "interesse", label: "Pedido personalizado", t: "Quer um pedido personalizado?",
          s: "Com o rótulo do seu espaço ou em outro tamanho. Quantidade e preço são combinados na conversa.",
          options: ["Sim, quero conversar sobre isso", "Não, só a Kombú de 500 ml"] },
        { id: "quando", kind: "single", group: "interesse", label: "Quer começar", t: "Quando você gostaria de começar?",
          options: ["Assim que possível", "Nas próximas semanas", "Ainda estou conhecendo"] },
        { id: "dados", kind: "fields", t: "Sobre o seu espaço", s: "Seu WhatsApp não é necessário: a conversa já começa por ele.",
          fields: [
            { name: "negocio", label: "Nome do estabelecimento", group: "espaco", line: "Nome", top: true, required: true, autocomplete: "organization", max: 160, first: true },
            { name: "bairro", label: "Bairro", group: "espaco", line: "Bairro", top: true, required: true, autocomplete: "address-level3", max: 160 },
            { name: "nome", label: "Seu nome", group: "contato", line: "Responsável", required: true, autocomplete: "name", max: 120 },
            { name: "instagram", label: "Instagram do espaço", group: "contato", line: "Instagram", required: true, placeholder: "@seunegocio", max: 80 },
          ] },
        ORIGEM,
      ],
    },
    parceria: {
      type: "parceria",
      intro: "Olá! Vim pelo site da Kombú e quero conversar sobre uma parceria.",
      groups: { perfil: "Sobre mim", publico: "Público", ideia: "A ideia", contato: "Contato" },
      done: "Você conversa direto com a equipe da Kombú.",
      steps: [
        { id: "area", kind: "single", group: "perfil", label: "Área", t: "Qual é a sua área?",
          options: [...PROFISSIONAIS, CRIADOR, EVENTOS, "Outro"], other: "Outro", otherLabel: "Qual é a sua área?",
          // Quem tem um espaço e quer vender a Kombú segue pela revenda.
          switchTo: { flow: "revenda", text: "Tem um espaço e quer vender a Kombú?", label: "Ir para a revenda" } },
        // Público: o mesmo estilo de vida da revenda, para comparar com o cliente da Kombú.
        { id: "publicos", kind: "multi", max: 3, group: "publico", label: "Estilo de vida", t: "Como é o dia a dia de quem acompanha você?", s: "Escolha até 3.",
          options: ["Pratica yoga, pilates ou meditação", "Treina e cuida do corpo", "Prefere produtos naturais e orgânicos", "Aprecia gastronomia e cafés especiais", "Público variado, sem um perfil definido"] },
        // Tamanho na unidade de cada área: pacientes não se comparam com seguidores.
        { id: "alcanceProf", kind: "single", group: "publico", label: "Pacientes ou alunos por mês", t: "Quantos pacientes ou alunos você atende por mês?", s: "Não existe número mínimo.",
          when: (a) => PROFISSIONAIS.includes(a.area), options: ["Até 30", "De 30 a 100", "Mais de 100", "Prefiro contar na conversa"] },
        { id: "alcanceCriador", kind: "single", group: "publico", label: "Seguidores", t: "Quantos seguidores tem seu perfil principal?", s: "Não existe número mínimo.",
          when: (a) => a.area === CRIADOR, options: ["Até 5 mil", "De 5 mil a 20 mil", "De 20 mil a 100 mil", "Mais de 100 mil"] },
        { id: "alcanceEvento", kind: "single", group: "publico", label: "Público por evento", t: "Quantas pessoas vão, em média, aos seus eventos?", s: "Não existe número mínimo.",
          when: (a) => a.area === EVENTOS, options: ["Até 50", "De 50 a 200", "De 200 a 1 mil", "Mais de 1 mil"] },
        { id: "alcance", kind: "single", group: "publico", label: "Tamanho do público", t: "Qual é o tamanho do seu público?", s: "Pacientes, alunos ou seguidores. Não existe número mínimo.",
          when: (a) => a.area === "Outro", options: ["Até 1 mil pessoas", "De 1 mil a 10 mil", "De 10 mil a 50 mil", "Mais de 50 mil", "Prefiro contar na conversa"] },
        // Criadores: as marcas com que já trabalharam mostram o nível do público.
        { id: "marcas", kind: "fields", t: "Com quais marcas você já fez parceria?", s: "Opcional. Pode deixar em branco se ainda não fez.", when: (a) => a.area === CRIADOR,
          fields: [{ name: "marcas", label: "Marcas", group: "publico", line: "Marcas parceiras", max: 300, placeholder: "Ex.: um café, uma marca de roupa fitness…", first: true }] },
        { id: "conhece", kind: "single", group: "perfil", label: "Conhece a Kombú", t: "Você já conhece a Kombú?",
          options: ["Já provei", "Conheço, mas ainda não provei", "Ainda não conheço"] },
        { id: "formato", kind: "multi", max: 3, group: "ideia", label: "Formato", t: "Como você imagina essa parceria?", s: "Escolha até 3.",
          options: ["Indicar para pacientes, alunos ou seguidores", "Criar conteúdo com a Kombú", "Degustação ou evento", "Outra ideia"] },
        // Separa quem quer conhecer e indicar o produto de quem só busca cachê.
        { id: "espera", kind: "single", group: "ideia", label: "Espera em troca", t: "O que você espera em troca da parceria?", s: "As condições são combinadas na conversa, de acordo com cada parceria.",
          options: ["Produto para provar e divulgar", "Comissão por indicação, com cupom", "Cachê por conteúdo ou presença", "Ainda não sei, quero conversar"] },
        { id: "ideia", kind: "fields", t: "Conte sua ideia", s: "Opcional. Em poucas linhas, o que você tem em mente.",
          fields: [{ name: "mensagem", label: "Sua ideia", group: "ideia", line: "Ideia", textarea: true, max: 1200, placeholder: "Ex.: quero apresentar a Kombú para minhas alunas de yoga…", first: true }] },
        { id: "dados", kind: "fields", t: "Para a gente se conhecer", s: "Seu WhatsApp não é necessário: a conversa já começa por ele.",
          fields: [
            { name: "nome", label: "Seu nome", group: "contato", line: "Nome", required: true, autocomplete: "name", max: 120, first: true },
            { name: "bairro", label: "Cidade e bairro", group: "contato", line: "Cidade", required: true, autocomplete: "address-level2", max: 160 },
            { name: "instagram", label: "Instagram", group: "contato", line: "Instagram", required: true, placeholder: "@seuperfil", max: 80 },
          ] },
        ORIGEM,
      ],
    },
    // Pedido do cliente (dono, 09/12/2026): a página /experimente vira uma jornada.
    // Kit, sabores, estoque, entrega e origem chegam prontos no WhatsApp, com o valor
    // dos produtos; o frete é combinado na conversa. Sem pronta entrega, o pedido segue
    // e um consultor confirma a disponibilidade: nenhum estado do estoque trava o cliente.
    pedido: {
      type: "contato",
      intro: "Olá! Vim pelo site da Kombú e quero fazer um pedido.",
      groups: { pedido: "Pedido", estoque: "Disponibilidade", entrega: "Entrega", contato: "Contato" },
      done: "Você ainda não paga nada. O frete e o total são confirmados no WhatsApp.",
      end: { t: "Tudo pronto. Vamos confirmar?", s: "O pedido vai organizado na mensagem. É só enviar." },
      steps: [
        { id: "kit", kind: "kits", group: "pedido", label: "Kit", t: "Quantas garrafas você quer?", s: "Garrafas de 500 ml. Quanto maior o kit, menor o preço por garrafa." },
        // O título acompanha o kit (dono, 09/12/2026: "se a cliente escolheu um kit de 5, a gente tem que falar, escolha um sabor").
        { id: "mix", kind: "mix", group: "pedido", label: "Sabores",
          t: () => (bottles() <= PER_FLAVOR ? "Escolha um sabor." : `Escolha até ${bottles() / PER_FLAVOR} sabores.`),
          s: () => (bottles() <= PER_FLAVOR ? "Seu kit tem 5 garrafas do mesmo sabor." : "Mínimo de 5 garrafas por sabor. Cada toque soma 5 garrafas.") },
        { id: "estoque", kind: "stock", group: "estoque", label: "Disponibilidade", t: stockTitle, s: stockText },
        { id: "dados", kind: "fields", t: "Para onde vai o seu pedido?", s: "Entregamos em Manaus. Seu WhatsApp não é necessário: a conversa já começa por ele.",
          fields: [
            { name: "nome", label: "Seu nome", group: "entrega", line: "Nome", required: true, autocomplete: "name", max: 120, first: true },
            { name: "endereco", label: "Rua, número e complemento", group: "entrega", line: "Endereço", required: true, autocomplete: "street-address", max: 300 },
            { name: "bairro", label: "Bairro", group: "entrega", line: "Bairro", required: true, autocomplete: "address-level3", max: 120 },
            { name: "cupom", label: "Cupom de criador", group: "pedido", line: "Cupom", max: 40, placeholder: "Se você tiver um" },
          ] },
        ORIGEM,
      ],
    },
  };

  // ---- Pedido: kits, sabores e estoque -------------------------------------
  const PER_FLAVOR = 5;
  const CUSTOM_MIN = 25;
  const kitList = () => (window.KombuKits && Array.isArray(window.KombuKits.kits) ? window.KombuKits.kits : []);
  const kitOf = (id) => kitList().find((k) => k.id === id);
  const money = (cents) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  // Estoque público (/api/checkout): "products" traz só o que está em pronta entrega.
  let stock = { status: "idle", products: [] };

  function bottles() {
    const kit = kitOf(answers && answers.kit);
    if (!kit) return 0;
    return kit.custom ? Number(answers.qtd) || 0 : kit.bottles;
  }
  function mixTotal() { return Object.values((answers && answers.mix) || {}).reduce((sum, q) => sum + q, 0); }
  function quote() {
    try { return window.KombuKits.quote(answers.kit, null, 0, bottles()); } catch { return null; }
  }

  // Os nomes do admin ("Pêra c/Alecrim") e os do site ("Pêra & Alecrim") não são
  // iguais: o sabor é o produto com mais palavras em comum.
  // Só conta quando um nome está todo contido no outro: "Maçã Verde" não vira "Maçã & Canela".
  const STOP = new Set(["c", "com", "e", "de", "da", "do", "ml", "kombu", "kombucha"]);
  const words = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w) && !/\d/.test(w));
  function available(name) {
    if (stock.status !== "ok") return 0;
    const mine = new Set(words(name));
    let best = null, score = 0;
    for (const p of stock.products) {
      const theirs = words(p.flavor);
      const n = theirs.filter((w) => mine.has(w)).length;
      if (n && n === Math.min(theirs.length, mine.size) && n > score) { best = p; score = n; }
    }
    return best ? Math.max(0, Number(best.available) || 0) : 0;
  }
  function coverage() {
    return Object.entries(answers.mix || {}).filter(([, q]) => q > 0).map(([name, q]) => {
      const ready = Math.min(q, available(name));
      return { name, q, ready, later: q - ready };
    });
  }
  const listOf = (items, key) => items.filter((i) => i[key] > 0).map((i) => `${i[key]} ${i.name}`).join("; ");

  function stockTitle() {
    if (stock.status === "idle" || stock.status === "loading") return "Consultando o nosso estoque.";
    if (stock.status === "error") return "Um consultor confirma a disponibilidade.";
    // Sem pronta entrega, o pedido ganha um lote exclusivo (dono, 09/12/2026: "falar que faríamos
    // um lote novo exclusivo para atender ao pedido").
    const items = coverage();
    if (items.every((i) => !i.later)) return "Seu pedido está em pronta entrega.";
    return items.every((i) => !i.ready) ? "Vamos fazer um lote exclusivo para o seu pedido." : "Parte do seu pedido sai de um lote exclusivo.";
  }
  function stockText() {
    if (stock.status === "idle" || stock.status === "loading") return "";
    if (stock.status === "error") return "Não conseguimos consultar o estoque agora. Envie o pedido e um consultor fala com você sobre a disponibilidade e o prazo.";
    const items = coverage();
    if (items.every((i) => !i.later)) return "Os seus sabores estão no nosso estoque. Depois de enviar, confirmamos o frete e a entrega pelo WhatsApp.";
    return "Somos produtores de kombucha premium e trabalhamos com lotes pequenos, para cuidar de perto da qualidade. Um consultor combina o prazo no WhatsApp.";
  }

  function loadStock() {
    if (stock.status === "loading" || stock.status === "ok") return;
    stock = { status: "loading", products: [] };
    fetch("/api/checkout", { cache: "no-store" })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok || !d || !d.ok || !Array.isArray(d.products)) throw new Error("stock");
        stock = { status: "ok", products: d.products };
      })
      .catch(() => { stock = { status: "error", products: [] }; })
      .finally(() => {
        // Atualiza a tela aberta (selos de pronta entrega ou o resultado do estoque).
        if (root && !root.hidden && flow === FLOWS.pedido && ["mix", "stock", "summary"].includes(step().kind)) { dir = 0; render(); }
      });
  }

  // Cupom de criador: vem do link de indicação (?cupom= ou ?ref=) e só vale depois
  // que o servidor confirma. O desconto aparece no resumo e na mensagem.
  let coupon = { code: "", status: "none", quote: null };
  function storedCoupon() {
    try { return String(sessionStorage.getItem("kombuReferral") || "").trim().toUpperCase(); } catch { return ""; }
  }
  function checkCoupon() {
    const code = String(answers.cupom || "").trim().toUpperCase();
    if (!code) { coupon = { code: "", status: "none", quote: null }; return; }
    const key = `${code}|${answers.kit}|${bottles()}`;
    if (coupon.key === key) return;
    coupon = { key, code, status: "checking", quote: null };
    fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "quote", kitId: answers.kit, quantity: bottles(), couponCode: code }) })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (coupon.key !== key) return;
        coupon = ok && d && d.ok && d.quote ? { key, code, status: "ok", quote: d.quote }
          : { key, code, status: d && d.error === "invalid_creator_code" ? "invalid" : "error", quote: null };
      })
      .catch(() => { if (coupon.key === key) coupon = { key, code, status: "error", quote: null }; })
      .finally(() => { if (coupon.key === key && root && !root.hidden && step().kind === "summary") { dir = 0; render(); } });
  }

  function priceLine() {
    const base = quote();
    if (!base) return "";
    if (coupon.status === "ok" && coupon.quote && coupon.quote.discountCents) {
      return `${money(coupon.quote.subtotalCents)} com 5% de desconto do cupom: ${money(coupon.quote.productsCents)}`;
    }
    return money(base.subtotalCents);
  }
  function couponLine() {
    if (!coupon.code) return "";
    if (coupon.status === "ok") return `${coupon.code} (5% de desconto nos produtos)`;
    if (coupon.status === "invalid") return `${coupon.code} (não encontrado, sem desconto)`;
    if (coupon.status === "checking") return `${coupon.code} (conferindo)`;
    return `${coupon.code} (a conferir na conversa)`;
  }

  // Linhas do pedido, na ordem do resumo e da mensagem.
  function pedidoLines(s) {
    if (s.kind === "kits") {
      const n = bottles();
      if (!n) return [];
      const kit = kitOf(answers.kit);
      return [
        { group: "pedido", label: "Kit", value: `${n} garrafas de 500 ml${kit && kit.custom ? ", montado por você" : ""}`, step: s.id },
      ];
    }
    if (s.kind === "mix") {
      const v = Object.entries(answers.mix || {}).filter(([, q]) => q > 0).map(([name, q]) => `${q} ${name}`).join("; ");
      const lines = v ? [{ group: "pedido", label: "Sabores", value: v, step: s.id }] : [];
      const price = priceLine();
      if (price) lines.push({ group: "pedido", label: "Produtos", value: price, step: "kit" });
      lines.push({ group: "pedido", label: "Frete", value: "A combinar na conversa", step: s.id, fixed: true });
      return lines;
    }
    if (s.kind === "stock") {
      if (stock.status !== "ok") return [{ group: "estoque", label: "Disponibilidade", value: "A confirmar com o consultor", step: s.id, fixed: true }];
      const items = coverage();
      const ready = listOf(items, "ready");
      const later = listOf(items, "later");
      const lines = [];
      if (ready) lines.push({ group: "estoque", label: "Pronta entrega", value: ready, step: s.id, fixed: true });
      if (later) lines.push({ group: "estoque", label: "Lote exclusivo, prazo a combinar", value: later, step: s.id, fixed: true });
      return lines;
    }
    return [];
  }

  // Upsell (dono, 09/12/2026): com o kit cheio, tocar num sabor a mais mostra o mínimo de
  // 5 por sabor e oferece o kit seguinte, com o preço por garrafa novo. Depois do 20, o kit
  // "mais de 20" sobe de 5 em 5 garrafas.
  let upsell = null;
  function nextKit() {
    const n = bottles();
    const kit = kitOf(answers.kit);
    if (!kit || !n) return null;
    const next = !kit.custom && kitList().find((k) => !k.custom && k.bottles === n + PER_FLAVOR);
    const custom = kitList().find((k) => k.custom);
    const target = next ? { kit: next.id, n: next.bottles } : custom && n + PER_FLAVOR <= 500 ? { kit: custom.id, n: n + PER_FLAVOR } : null;
    if (!target) return null;
    try {
      const now = window.KombuKits.quote(answers.kit, null, 0, n);
      const then = window.KombuKits.quote(target.kit, null, 0, target.n);
      return { ...target, total: then.subtotalCents, unitFrom: Math.round(now.subtotalCents / n), unitTo: Math.round(then.subtotalCents / target.n) };
    } catch { return null; }
  }
  // Aviso curto (dono, 09/12/2026: "ficou muito textão"): uma pergunta, uma linha e dois
  // botões. O valor não aparece aqui; o preço novo aparece no resumo.
  function upsellHtml() {
    if (!upsell) return "";
    const up = nextKit();
    const same = Boolean((answers.mix || {})[upsell.name]);
    const box = (title, line, actions = "") => `<div class="pc-upsell" role="status">
      <p class="pc-upsell-t">${title}</p><p class="pc-upsell-s">${line}</p>${actions}</div>`;
    if (!up) return box("Seu kit está cheio.", "Para trocar de sabor, tire um no botão −.");
    const label = kitOf(up.kit).custom ? `${up.n} garrafas` : `o kit de ${up.n}`;
    const cheaper = up.unitTo < up.unitFrom ? ` No kit de ${up.n}, a garrafa sai mais barata.` : "";
    const title = same ? `Quer mais ${esc(upsell.name)}?` : `Quer levar ${esc(upsell.name)} também?`;
    const line = (same ? "Seu kit está cheio." : "Mínimo de 5 garrafas por sabor.") + cheaper;
    return box(title, line, `<div class="pc-upsell-actions"><button type="button" class="pc-upsell-yes" data-upgrade>Passar para ${label}</button>
      <button type="button" class="pc-upsell-no" data-upsell-no>Agora não</button></div>`);
  }
  function acceptUpsell() {
    const up = nextKit();
    if (!up || !upsell) return;
    const name = upsell.name;
    answers.kit = up.kit;
    if (kitOf(up.kit).custom) answers.qtd = up.n;
    answers.mix = { ...(answers.mix || {}), [name]: ((answers.mix || {})[name] || 0) + PER_FLAVOR };
    upsell = null;
    dir = 0; render();
    body.querySelector(`.pc-flavor[data-add="${CSS.escape(name)}"]`)?.focus({ preventScroll: true });
  }

  function presetPedido(trigger) {
    const params = new URLSearchParams(location.search);
    const kit = (trigger && trigger.dataset.kit) || params.get("kit");
    if (kitOf(kit)) {
      answers.kit = kit;
      if (kitOf(kit).custom) answers.qtd = CUSTOM_MIN;
    }
    // "Pedir este sabor" (home) chega com ?sabor=: o sabor entra com 5 garrafas.
    answers.mix = {};
    pendingSabor = params.get("sabor") || "";
    syncFlavors();
    answers.cupom = storedCoupon();
  }

  // Os sabores do admin chegam depois que a jornada pode ter aberto (link com ?kit=).
  // Quando chegam: o sabor pedido pelo link entra, e um sabor oculto no admin sai do kit.
  let pendingSabor = "";
  function syncFlavors() {
    if (pendingSabor) {
      const match = flavors().find((f) => f.visible !== false && words(f.name).join(" ") === words(pendingSabor).join(" "));
      if (match) {
        if (!mixTotal() && bottles() >= PER_FLAVOR) answers.mix[match.name] = PER_FLAVOR;
        pendingSabor = "";
      }
    }
    if (!Array.isArray(window.KombuFlavors) || !window.KombuFlavors.length) return;
    pendingSabor = "";
    const shown = new Set(flavors().filter((f) => f.visible !== false).map((f) => f.name));
    for (const name of Object.keys(answers.mix || {})) if (!shown.has(name)) delete answers.mix[name];
  }
  window.addEventListener("kombu-flavors", () => {
    if (!root || root.hidden || flow !== FLOWS.pedido) return;
    syncFlavors();
    if (step().kind === "mix") { dir = 0; render(); }
  });

  // Garrafas usadas quando o CMS ainda não carregou (mesmos arquivos do site).
  const FALLBACK_FLAVORS = [
    ["Maracujá", "maracuja"], ["Frutas Vermelhas", "frutas-vermelhas"], ["Hibisco & Anis Estrelado", "hibisco-anis-estrelado"],
    ["Flor Fada Azul & Blueberry", "flor-fada-azul-blueberry"], ["Maçã & Canela", "maca-canela"], ["Pêra & Alecrim", "pera-alecrim"],
    ["Imunidade", "imunidade"], ["Rosas & Cardamomo", "rosas-cardamomo"], ["Lavanda & Limão", "lavanda-limao"],
    ["Manga & Jasmim", "jasmim-manga"], ["Goiaba", "goiaba"], ["Uva", "uva"],
  ].map(([name, slug]) => ({ name, slug, image: `/assets/bottles/${slug}.webp` }));
  const flavors = () => (Array.isArray(window.KombuFlavors) && window.KombuFlavors.length ? window.KombuFlavors : FALLBACK_FLAVORS);

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = {
    back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    next: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    close: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>',
    whats: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 01-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 012.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0012.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 005.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 00-3.48-8.41z"/></svg>',
  };

  let root, sheet, body, foot, bar, backBtn, flow, all, steps, answers, index, dir, autoTimer, lastFocus;

  function build() {
    root = document.createElement("div");
    root.className = "pc";
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-labelledby", "pc-title");
    root.innerHTML = `
      <div class="pc-veil" data-pc-close></div>
      <div class="pc-sheet">
        <div class="pc-top">
          <button type="button" class="pc-icon" data-pc-back aria-label="Voltar">${icon.back}</button>
          <div class="pc-progress" role="progressbar" aria-label="Progresso" aria-valuemin="1"><span></span></div>
          <button type="button" class="pc-icon" data-pc-close aria-label="Fechar">${icon.close}</button>
        </div>
        <div class="pc-body"></div>
        <div class="pc-foot" hidden></div>
      </div>`;
    document.body.appendChild(root);
    sheet = root.querySelector(".pc-sheet");
    body = root.querySelector(".pc-body");
    foot = root.querySelector(".pc-foot");
    bar = root.querySelector(".pc-progress");
    backBtn = root.querySelector("[data-pc-back]");
    root.addEventListener("click", (e) => { if (e.target.closest("[data-pc-close]")) close(); });
    backBtn.addEventListener("click", () => go(index - 1));
    root.addEventListener("keydown", onKey);
  }

  function open(kind, trigger) {
    if (!FLOWS[kind]) return;
    if (!root) build();
    flow = FLOWS[kind];
    const end = flow.end || { t: "Tudo pronto. Vamos conversar?", s: "Suas respostas vão organizadas na mensagem. É só enviar." };
    all = [...flow.steps, { id: "fim", kind: "summary", ...end }];
    answers = {};
    steps = visible();
    index = 0;
    if (kind === "pedido") {
      coupon = { code: "", status: "none", quote: null };
      upsell = null;
      presetPedido(trigger);
      loadStock();
      // Com o kit já escolhido na página, a jornada começa nos sabores.
      if (answers.kit && stepDone(steps[0])) index = 1;
    }
    dir = 1;
    lastFocus = trigger || document.activeElement;
    root.hidden = false;
    root.dataset.flow = kind;
    document.documentElement.classList.add("pc-lock");
    render();
  }

  function close() {
    if (!root || root.hidden) return;
    clearTimeout(autoTimer);
    root.hidden = true;
    document.documentElement.classList.remove("pc-lock");
    lastFocus?.focus?.({ preventScroll: true });
  }

  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    const items = [...sheet.querySelectorAll('a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])')]
      .filter((el) => el.getClientRects().length);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  // Passos com "when" só aparecem quando a resposta pede (ex.: a área da parceria).
  const visible = () => all.filter((s) => !s.when || s.when(answers));

  function go(n) {
    clearTimeout(autoTimer);
    upsell = null;
    steps = visible();
    const target = Math.max(0, Math.min(n, steps.length - 1));
    if (target === index) return;
    dir = target > index ? 1 : -1;
    index = target;
    render();
  }

  const step = () => steps[index];
  const value = (id) => answers[id];

  function stepDone(s) {
    const v = value(s.id);
    if (s.kind === "single") return !!v && (v !== s.other || !!String(answers[`${s.id}Outro`] || "").trim());
    if (s.kind === "multi") return Array.isArray(v) && v.length > 0;
    if (s.kind === "fields") return s.fields.every((f) => !f.required || String(answers[f.name] || "").trim());
    if (s.kind === "kits") return !!kitOf(v) && (!kitOf(v).custom || bottles() >= CUSTOM_MIN);
    if (s.kind === "mix") return bottles() > 0 && mixTotal() === bottles();
    return true;
  }
  const text = (s, key) => (typeof s[key] === "function" ? s[key](answers) : s[key]);

  // Um redesenho na mesma tela (estoque, cupom ou sabores chegando) troca o HTML: o foco
  // volta ao mesmo controle, ou ao título, para o teclado não escapar do diálogo.
  const FOCUS_ATTRS = ["data-sub", "data-add", "data-upgrade", "data-upsell-no", "data-pc-send", "data-pc-next", "data-edit", "data-value", "name"];
  function focusKey() {
    const el = document.activeElement;
    if (!root || !el || !root.contains(el) || el === root) return null;
    const attr = FOCUS_ATTRS.find((a) => el.hasAttribute(a));
    if (!attr) return "h2";
    const cls = el.classList[0] ? `.${CSS.escape(el.classList[0])}` : el.tagName.toLowerCase();
    return `${cls}[${attr}="${CSS.escape(el.getAttribute(attr))}"]`;
  }
  function restoreFocus(key) {
    if (!key) return;
    const el = root.querySelector(key);
    (el && !el.disabled ? el : body.querySelector("h2"))?.focus({ preventScroll: true });
  }

  function render() {
    const s = step();
    const total = steps.length;
    bar.setAttribute("aria-valuemax", String(total));
    bar.setAttribute("aria-valuenow", String(index + 1));
    bar.firstElementChild.style.transform = `scaleX(${(index + 1) / total})`;
    backBtn.style.visibility = index === 0 ? "hidden" : "visible";

    // dir 0: a mesma tela, atualizada (estoque ou cupom chegaram), sem animar nem rolar.
    const soft = dir === 0;
    const keep = body.scrollTop;
    const refocus = soft ? focusKey() : null;
    if (flow === FLOWS.pedido && s.kind === "mix") syncFlavors();
    if (s.kind === "summary" && flow === FLOWS.pedido) {
      // Ao entrar no resumo de novo, um cupom que deu erro é consultado outra vez.
      if (!soft && coupon.status === "error") coupon.key = null;
      checkCoupon();
    }
    let html = `<div class="pc-step ${soft ? "" : dir > 0 ? "pc-in-next" : "pc-in-back"}">`;
    html += `<p class="pc-count">${index + 1} de ${total}</p>`;
    html += `<h2 id="pc-title" tabindex="-1">${esc(text(s, "t"))}</h2>`;
    const sub = text(s, "s");
    if (sub) html += `<p class="pc-sub">${esc(sub)}</p>`;
    html += `<div class="pc-content">${content(s)}</div></div>`;
    body.innerHTML = html;
    if (soft) body.querySelectorAll(".pc-option, .pc-flavor, .pc-mixcard").forEach((el) => el.classList.add("is-static"));
    body.scrollTop = soft ? keep : 0;
    renderFoot();
    bind(s);
    if (soft) { restoreFocus(refocus); return; }
    const focusTarget = s.kind === "fields" ? body.querySelector("[data-first]") : body.querySelector("h2");
    focusTarget?.focus({ preventScroll: true });
  }

  function content(s) {
    if (s.kind === "single") {
      const other = s.other && value(s.id) === s.other;
      return `<div class="pc-options" role="radiogroup" aria-label="${esc(s.t)}">${s.options.map((o, k) => option(o, value(s.id) === o, "radio", k)).join("")}</div>`
        + (s.other ? `<label class="pc-field pc-other" ${other ? "" : "hidden"}><span>${esc(s.otherLabel)}</span><input type="text" maxlength="160" data-other value="${esc(answers[`${s.id}Outro`] || "")}"></label>` : "")
        + (s.switchTo ? `<p class="pc-switch">${esc(s.switchTo.text)} <button type="button" data-pc-switch>${esc(s.switchTo.label)}</button></p>` : "");
    }
    if (s.kind === "multi") {
      const picked = value(s.id) || [];
      return `<div class="pc-options" role="group" aria-label="${esc(s.t)}">${s.options.map((o, k) => option(o, picked.includes(o), "checkbox", k, !picked.includes(o) && picked.length >= s.max)).join("")}</div>`;
    }
    if (s.kind === "flavors") {
      const picked = value(s.id) || [];
      return `<div class="pc-flavors" role="group" aria-label="${esc(s.t)}">${flavors().map((f, k) => {
        const on = picked.includes(f.name);
        const full = !!s.max && !on && picked.length >= s.max;
        return `<button type="button" class="pc-flavor" role="checkbox" aria-checked="${on}" aria-disabled="${full}" data-value="${esc(f.name)}" style="--i:${k}">
          <span class="pc-flavor-art"><img src="${esc(f.image)}" alt="" width="533" height="1600" loading="lazy" decoding="async">${on ? `<i class="pc-tick">${icon.check}</i>` : ""}</span>
          <span class="pc-flavor-name">${esc(f.name)}</span></button>`;
      }).join("")}</div>`;
    }
    if (s.kind === "fields") {
      return `<div class="pc-fields">${s.fields.map((f) => `<label class="pc-field"><span>${esc(f.label)}${f.required ? "" : " <small>Opcional</small>"}</span>
        ${f.textarea
          ? `<textarea name="${f.name}" rows="4" maxlength="${f.max}" placeholder="${esc(f.placeholder || "")}" ${f.first ? "data-first" : ""}>${esc(answers[f.name] || "")}</textarea>`
          : `<input name="${f.name}" type="text" maxlength="${f.max}" ${f.required ? "required" : ""} autocomplete="${f.autocomplete || "off"}" placeholder="${esc(f.placeholder || "")}" value="${esc(answers[f.name] || "")}" ${f.first ? "data-first" : ""}>`}
      </label>`).join("")}</div>`;
    }
    if (s.kind === "kits") {
      const chosen = kitOf(value(s.id));
      const options = kitList().map((k, i) => {
        const on = !!chosen && chosen.id === k.id;
        const per = money(Math.round(k.priceCents / k.bottles));
        const title = k.custom ? "Mais de 20 garrafas" : `${k.bottles} garrafas`;
        const sub = k.custom ? `${per} por garrafa, você escolhe quantas` : `${per} por garrafa, ${k.bottles === PER_FLAVOR ? "1 sabor" : `até ${k.bottles / PER_FLAVOR} sabores`}`;
        return `<button type="button" class="pc-option pc-kit" role="radio" aria-checked="${on}" data-value="${esc(k.id)}" style="--i:${i}">
          <span class="pc-kit-text"><b>${esc(title)}</b><small>${esc(sub)}</small></span>
          ${k.custom ? "" : `<strong class="pc-kit-price">${esc(money(k.priceCents))}</strong>`}
          <i class="pc-mark pc-mark-radio" aria-hidden="true">${on ? "<b></b>" : ""}</i></button>`;
      }).join("");
      const custom = chosen && chosen.custom
        ? `<div class="pc-qty" role="group" aria-label="Quantas garrafas">
            <button type="button" class="pc-step-btn" data-qty="-5" aria-label="Menos 5 garrafas" ${bottles() <= CUSTOM_MIN ? "disabled" : ""}>−</button>
            <output aria-live="polite"><b>${bottles()} garrafas</b><small>${esc(money(quote() ? quote().subtotalCents : 0))}</small></output>
            <button type="button" class="pc-step-btn" data-qty="5" aria-label="Mais 5 garrafas" ${bottles() >= 500 ? "disabled" : ""}>+</button></div>`
        : "";
      return `<div class="pc-options" role="radiogroup" aria-label="${esc(text(s, "t"))}">${options}</div>${custom}`;
    }
    if (s.kind === "mix") {
      // Kit cheio: os sabores continuam tocáveis e o toque oferece o kit seguinte (upsell).
      const mix = answers.mix || {};
      return `<div class="pc-flavors pc-mix" role="group" aria-label="${esc(text(s, "t"))}">${flavors().filter((f) => f.visible !== false).map((f, k) => {
        const q = mix[f.name] || 0;
        const ready = available(f.name) >= PER_FLAVOR;
        return `<div class="pc-mixcard" style="--i:${k}">
          <button type="button" class="pc-flavor" aria-pressed="${q > 0}" data-add="${esc(f.name)}" aria-label="Somar 5 garrafas de ${esc(f.name)}">
            <span class="pc-flavor-art"><img src="${esc(f.image)}" alt="" width="533" height="1600" loading="lazy" decoding="async">${q ? `<i class="pc-qtybadge">${q}</i>` : ""}${ready ? `<i class="pc-ready">Pronta entrega</i>` : ""}</span>
            <span class="pc-flavor-name">${esc(f.name)}</span></button>
          ${q ? `<div class="pc-mixrow"><button type="button" class="pc-step-btn" data-sub="${esc(f.name)}" aria-label="Tirar 5 garrafas de ${esc(f.name)}">−</button><span>${q}</span><button type="button" class="pc-step-btn" data-add="${esc(f.name)}" aria-label="Somar 5 garrafas de ${esc(f.name)}">+</button></div>` : ""}
        </div>`;
      }).join("")}</div>`;
    }
    if (s.kind === "stock") {
      if (stock.status === "idle" || stock.status === "loading") return `<p class="pc-wait" role="status">Um instante.</p>`;
      const items = coverage();
      const block = (title, key, tone) => {
        const rows = items.filter((i) => i[key] > 0);
        return rows.length ? `<div class="pc-stockbox pc-stock-${tone}"><h3>${esc(title)}</h3><ul>${rows.map((i) => `<li><b>${i[key]}</b> ${esc(i.name)}</li>`).join("")}</ul></div>` : "";
      };
      if (stock.status === "error") return block("Seu pedido", "q", "later");
      return block("Pronta entrega", "ready", "ready") + block("Lote exclusivo para você", "later", "later");
    }
    // Resumo: cada resposta com o atalho para alterar.
    return `<dl class="pc-summary">${summaryRows().map((r) => `<div><dt>${esc(r.label)}</dt><dd>${esc(r.value)}</dd>${r.fixed ? "" : `<button type="button" class="pc-edit" data-edit="${r.step}" aria-label="Alterar ${esc(r.label)}">Alterar</button>`}</div>`).join("")}</dl>`;
  }

  function option(label, on, role, k, disabled = false) {
    return `<button type="button" class="pc-option" role="${role}" aria-checked="${on}" aria-disabled="${disabled}" data-value="${esc(label)}" style="--i:${k}">
      <span>${esc(label)}</span><i class="pc-mark pc-mark-${role}" aria-hidden="true">${on ? (role === "radio" ? "<b></b>" : icon.check) : ""}</i></button>`;
  }

  function renderFoot() {
    const s = step();
    if (s.kind === "summary") {
      foot.hidden = false;
      foot.innerHTML = `<a class="pc-send" href="${esc(whatsappUrl())}" target="_blank" rel="noopener noreferrer" data-pc-send>${icon.whats}Enviar pelo WhatsApp</a>
        <p class="pc-foot-note">${esc(flow.done)}</p>`;
      return;
    }
    const auto = (s.kind === "single" && value(s.id) !== s.other) || (s.kind === "kits" && !(kitOf(value(s.id)) || {}).custom);
    if (auto) { foot.hidden = true; foot.innerHTML = ""; return; }
    const picked = Array.isArray(value(s.id)) ? value(s.id).length : 0;
    const minimo = s.perFlavor && picked ? Math.max(s.minOrder || 0, picked * s.perFlavor) : 0;
    const counter = s.kind === "mix" ? `${mixTotal()} de ${bottles()} garrafas`
      : minimo ? `${picked} ${picked === 1 ? "sabor" : "sabores"}` : s.max && picked ? `${picked} de ${s.max}` : "";
    // Aviso quando o número de sabores sobe o pedido mínimo (5 garrafas de cada sabor).
    const alerta = minimo > (s.minOrder || 0)
      ? `<p class="pc-foot-alert" role="status">Com ${picked} sabores, o pedido mínimo passa a ser de ${minimo} garrafas, ${s.perFlavor} de cada sabor.</p>`
      : "";
    const ok = stepDone(s);
    const skip = s.optional && !picked;
    foot.hidden = false;
    // Com o aviso de upgrade aberto, ele é a única decisão na tela: o Continuar volta no "Agora não".
    if (s.kind === "mix" && upsell) {
      foot.innerHTML = upsellHtml();
      foot.querySelector("[data-upgrade]")?.addEventListener("click", acceptUpsell);
      foot.querySelector("[data-upsell-no]")?.addEventListener("click", () => {
        const name = upsell && upsell.name;
        upsell = null;
        renderFoot();
        (name && body.querySelector(`.pc-flavor[data-add="${CSS.escape(name)}"]`) || body.querySelector("h2"))?.focus({ preventScroll: true });
      });
      return;
    }
    foot.innerHTML = `${alerta}<div class="pc-foot-row"><span class="pc-counter" aria-live="polite">${counter}</span>
      <button type="button" class="pc-next" data-pc-next ${ok ? "" : "disabled"}>${skip ? "Pular" : "Continuar"}${icon.next}</button></div>`;
    foot.querySelector("[data-pc-next]").addEventListener("click", () => go(index + 1));
  }

  function bind(s) {
    if (s.kind === "single") {
      body.querySelectorAll(".pc-option").forEach((b) => b.addEventListener("click", () => {
        answers[s.id] = b.dataset.value;
        if (b.dataset.value !== s.other) delete answers[`${s.id}Outro`];
        refreshOptions(s);
        if (b.dataset.value === s.other) {
          const input = body.querySelector("[data-other]");
          input.closest("label").hidden = false;
          renderFoot();
          input.focus();
          return;
        }
        renderFoot();
        autoTimer = setTimeout(() => go(index + 1), AUTO_DELAY);
      }));
      body.querySelector("[data-other]")?.addEventListener("input", (e) => {
        answers[`${s.id}Outro`] = e.target.value;
        const next = foot.querySelector("[data-pc-next]");
        if (next) next.disabled = !stepDone(s);
      });
      body.querySelector("[data-pc-switch]")?.addEventListener("click", () => open(s.switchTo.flow, lastFocus));
      body.querySelector("[data-other]")?.addEventListener("keydown", (e) => { if (e.key === "Enter" && stepDone(s)) { e.preventDefault(); go(index + 1); } });
    }
    if (s.kind === "multi" || s.kind === "flavors") {
      body.querySelectorAll("[data-value]").forEach((b) => b.addEventListener("click", () => {
        const list = [...(value(s.id) || [])];
        const v = b.dataset.value;
        const at = list.indexOf(v);
        if (at >= 0) list.splice(at, 1);
        else if (!s.max || list.length < s.max) list.push(v);
        else return;
        answers[s.id] = list;
        const keep = body.scrollTop;
        body.querySelector(".pc-content").innerHTML = content(s);
        body.querySelectorAll(".pc-option, .pc-flavor").forEach((el) => el.classList.add("is-static"));
        body.scrollTop = keep;
        bind(s);
        renderFoot();
        body.querySelector(`[data-value="${CSS.escape(v)}"]`)?.focus({ preventScroll: true });
      }));
    }
    if (s.kind === "kits") {
      body.querySelectorAll(".pc-kit").forEach((b) => b.addEventListener("click", () => {
        const kit = kitOf(b.dataset.value);
        if (!kit) return;
        answers.kit = kit.id;
        if (kit.custom) answers.qtd = Math.max(CUSTOM_MIN, Number(answers.qtd) || 0);
        // Kit menor que os sabores já escolhidos: a escolha de sabores recomeça.
        if (mixTotal() > bottles()) answers.mix = {};
        dir = 0; render();
        if (!kit.custom) autoTimer = setTimeout(() => { dir = 1; go(index + 1); }, AUTO_DELAY);
        else body.querySelector(".pc-qty [data-qty='5']")?.focus({ preventScroll: true });
      }));
      body.querySelectorAll("[data-qty]").forEach((b) => b.addEventListener("click", () => {
        answers.qtd = Math.min(500, Math.max(CUSTOM_MIN, bottles() + Number(b.dataset.qty)));
        if (mixTotal() > bottles()) answers.mix = {};
        dir = 0; render();
        body.querySelector(`[data-qty='${b.dataset.qty}']`)?.focus({ preventScroll: true });
      }));
    }
    if (s.kind === "mix") {
      const change = (name, delta, focusSel) => {
        const mix = { ...(answers.mix || {}) };
        const next = (mix[name] || 0) + delta;
        if (delta > 0 && mixTotal() + delta > bottles()) {
          // Kit cheio: em vez de travar, avisa o mínimo por sabor e oferece o kit seguinte.
          upsell = { name };
          renderFoot();
          foot.querySelector("[data-upgrade]")?.focus({ preventScroll: true });
          return;
        }
        upsell = null;
        if (next > 0) mix[name] = next; else delete mix[name];
        answers.mix = mix;
        dir = 0; render();
        body.querySelector(focusSel)?.focus({ preventScroll: true });
      };
      body.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => {
        if (b.getAttribute("aria-disabled") === "true" || b.disabled) return;
        const pill = b.classList.contains("pc-step-btn");
        change(b.dataset.add, PER_FLAVOR, pill ? `.pc-mixrow [data-add="${CSS.escape(b.dataset.add)}"]` : `.pc-flavor[data-add="${CSS.escape(b.dataset.add)}"]`);
      }));
      body.querySelectorAll("[data-sub]").forEach((b) => b.addEventListener("click", () => {
        change(b.dataset.sub, -PER_FLAVOR, `.pc-mixrow [data-sub="${CSS.escape(b.dataset.sub)}"], .pc-flavor[data-add="${CSS.escape(b.dataset.sub)}"]`);
      }));
    }
    if (s.kind === "fields") {
      body.querySelectorAll("input, textarea").forEach((input) => {
        input.addEventListener("input", () => {
          answers[input.name] = input.value;
          const next = foot.querySelector("[data-pc-next]");
          if (next) next.disabled = !stepDone(s);
        });
        if (input.tagName === "INPUT") input.addEventListener("keydown", (e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          const inputs = [...body.querySelectorAll("input")];
          const i = inputs.indexOf(input);
          if (i < inputs.length - 1) inputs[i + 1].focus();
          else if (stepDone(s)) go(index + 1);
        });
      });
    }
    if (s.kind === "summary") {
      body.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => go(steps.findIndex((x) => x.id === b.dataset.edit))));
      foot.querySelector("[data-pc-send]").addEventListener("click", send);
    }
  }

  function refreshOptions(s) {
    body.querySelectorAll(".pc-option").forEach((b) => {
      const on = b.dataset.value === value(s.id);
      b.setAttribute("aria-checked", String(on));
      b.classList.add("is-static");
      b.querySelector(".pc-mark").innerHTML = on ? "<b></b>" : "";
    });
  }

  // Linhas do resumo e da mensagem, na ordem das perguntas.
  function answerLines() {
    const lines = [];
    for (const s of flow.steps) {
      if (s.when && !s.when(answers)) continue;
      if (["kits", "mix", "stock"].includes(s.kind)) { lines.push(...pedidoLines(s)); continue; }
      if (s.kind === "fields") {
        s.fields.forEach((f) => {
          const v = f.name === "cupom" && flow === FLOWS.pedido ? couponLine() : String(answers[f.name] || "").trim();
          if (v) lines.push({ group: f.group, label: f.line, value: v, step: s.id, top: !!f.top });
        });
        continue;
      }
      let v = value(s.id);
      if (Array.isArray(v)) v = v.join("; ");
      if (s.other && v === s.other) v = String(answers[`${s.id}Outro`] || "").trim() || v;
      if (!v && s.kind === "flavors") v = "Quero sugestões da equipe";
      if (v) lines.push({ group: s.group, label: s.label, value: v, step: s.id });
    }
    return lines;
  }

  function summaryRows() { return answerLines().sort((a, b) => Number(b.top || 0) - Number(a.top || 0)); }

  function message() {
    const lines = answerLines();
    const out = [flow.intro];
    Object.entries(flow.groups).forEach(([key, title]) => {
      const items = lines.filter((l) => l.group === key).sort((a, b) => Number(b.top || 0) - Number(a.top || 0));
      if (!items.length) return;
      out.push("", `*${title}*`, ...items.map((l) => `• ${l.label}: ${l.value}`));
    });
    return out.join("\n");
  }

  const whatsappUrl = () => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}`;

  // CRM: mesmo formato dos formulários anteriores, sem bloquear o WhatsApp.
  function leadData() {
    const origem = value("origem");
    const base = {
      nome: answers.nome || "",
      bairro: answers.bairro || "",
      instagram: answers.instagram || "",
      origem: origem === "Outro" ? "Outro" : origem || "",
      origemOutro: origem === "Outro" ? answers.origemOutro || "" : "",
      mensagem: message(),
    };
    if (flow === FLOWS.pedido) {
      // Só o cupom confirmado pelo servidor vai como atribuição ao criador.
      return { ...base, couponCode: coupon.status === "ok" ? coupon.code : "" };
    }
    if (flow.type === "revenda") {
      return { ...base, negocio: answers.negocio || "", tipo: value("tipo") === "Outro" ? answers.tipoOutro || "Outro" : value("tipo") || "", publicos: value("publicos") || [] };
    }
    return { ...base, perfilTipo: value("area") === "Outro" ? answers.areaOutro || "Outro" : value("area") || "", publicos: value("publicos") || [] };
  }

  function send() {
    try { window.KombuLead?.send(leadData(), flow.type); } catch { /* o WhatsApp segue mesmo assim */ }
    const kind = flow === FLOWS.pedido ? "pedido" : flow.type;
    close();
    toast(kind === "pedido" ? "Abrimos o WhatsApp com o seu pedido. É só enviar a mensagem."
      : kind === "revenda" ? "Abrimos o WhatsApp com suas respostas. É só enviar a mensagem."
      : "Abrimos o WhatsApp com sua proposta. É só enviar a mensagem.");
  }

  function toast(text) {
    let el = document.querySelector(".pc-toast");
    if (!el) {
      el = document.createElement("p");
      el.className = "pc-toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.remove("is-on");
    void el.offsetWidth;
    el.classList.add("is-on");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("is-on"), 6000);
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest?.("[data-precontato]");
    if (!trigger) return;
    e.preventDefault();
    open(trigger.dataset.precontato, trigger);
    // A prévia do bloco final: tocar numa opção já responde a primeira pergunta.
    const mock = e.target.closest("[data-mock-pick]");
    if (mock) body.querySelector(`.pc-option[data-value="${CSS.escape(mock.dataset.mockPick)}"]`)?.click();
  });

  const params = new URLSearchParams(location.search);
  const page = document.body.dataset.page;
  // /experimente?kit=… (links da home) ou #pedido abre o pedido já no kit escolhido.
  const pedidoUrl = page === "tasting" && (params.has("kit") || params.has("sabor") || ["#pedido", "#consultar"].includes(location.hash));
  if (params.has("contato") || pedidoUrl) {
    const kind = page === "partnerships" ? "parceria" : page === "tasting" ? "pedido" : "revenda";
    requestAnimationFrame(() => open(kind));
  }

  window.KombuPrecontato = { open, close, message: () => (flow ? message() : "") };
  if (reduceMotion) document.documentElement.classList.add("pc-calm");
})();
