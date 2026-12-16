// Sede Nexora · conteúdo (pt / en)
// © Nexora Team · Heitor Freitas Melo
export const WHATS = '5579998500905';
export const IMG = '../portfolio/img/';
export const ARACAJU = { lat: -10.9472, lon: -37.0731 };

export const UI = {
  pt: {
    titulo: 'Sede Nexora', sub: 'a ilha de Heitor Freitas Melo · Nexora Team',
    comecar: 'Entrar na ilha', carregando: 'Montando a ilha',
    climaAgora: 'Agora em Aracaju', igual: 'A ilha está com o mesmo tempo daqui.',
    ctrlPc: [['W A S D', 'andar'], ['Shift', 'correr'], ['Espaço', 'pular'], ['E', 'entrar / usar'], ['arrastar', 'girar a câmera']],
    ctrlCel: [['joystick', 'andar (empurre mais para correr)'], ['⤒', 'pular'], ['arrastar à direita', 'girar a câmera']],
    entrar: 'Entrar', predios: 'prédios', jogos: 'jogos', chips: 'chips',
    jogar: 'Jogar', telas: 'Ver telas reais', vitrine: 'Vitrine no GitHub', quero: 'Quero isso no meu negócio',
    recorde: 'recorde', voltar: 'Voltar à ilha', denovo: 'Jogar de novo', aprendeu: 'O que isso tem a ver com o sistema',
    tempo: 'tempo', pontos: 'pontos', fim: 'Fim de jogo', otimo: 'Mandou muito bem!', bom: 'Boa!', quase: 'Quase lá!',
    menu: 'Menu', mapa: 'Mapa da ilha', irAte: 'Ir até lá', clima: 'Clima', aoVivo: 'Ao vivo', qualidade: 'Qualidade', leve: 'Leve', alta: 'Alta',
    leitura: 'Prefere ler? Portfólio com telas', site3d: 'Portfólio 3D', som: 'Som', idioma: 'English',
    chipNovo: 'Chip coletado', missao: 'Missão',
    m1: 'Ande pela ilha', m2: 'Pegue um chip 💠', m3: 'Entre em um prédio', m4: 'Jogue um minijogo', mLivre: (p, j, c) => `Explore: faltam ${p} prédios, ${j} jogos e ${c} chips`,
    mFim: 'Você zerou a ilha! Passa no Farol 💬',
    certTit: 'Visitante oficial da Sede Nexora', certTxt: (p) => `Você fez ${p} pontos, conheceu todos os sistemas e pegou todos os chips. Agora me conta o seu projeto?`,
    caminhao: 'Entregas', sair: 'Sair', semGl: 'Seu navegador não abriu o 3D. Use o portfólio com telas:',
    climas: { 0: 'céu limpo', 1: 'poucas nuvens', 2: 'parcialmente nublado', 3: 'nublado', 45: 'neblina', 51: 'garoa', 61: 'chuva fraca', 63: 'chuva', 65: 'chuva forte', 80: 'pancadas de chuva', 95: 'trovoada' },
    noite: 'noite', dia: 'dia',
    msgWhats: (itens) => `Olá Heitor! Explorei a Sede Nexora${itens ? ' e me interessei por: ' + itens : ''}. Quero conversar sobre um projeto.`,
  },
  en: {
    titulo: 'Nexora HQ', sub: "Heitor Freitas Melo's island · Nexora Team",
    comecar: 'Enter the island', carregando: 'Building the island',
    climaAgora: 'Right now in Aracaju', igual: 'The island has the same weather as here.',
    ctrlPc: [['W A S D', 'walk'], ['Shift', 'run'], ['Space', 'jump'], ['E', 'enter / use'], ['drag', 'rotate camera']],
    ctrlCel: [['joystick', 'walk (push further to run)'], ['⤒', 'jump'], ['drag on the right', 'rotate camera']],
    entrar: 'Enter', predios: 'buildings', jogos: 'games', chips: 'chips',
    jogar: 'Play', telas: 'See real screens', vitrine: 'GitHub showcase', quero: 'I want this for my business',
    recorde: 'best', voltar: 'Back to the island', denovo: 'Play again', aprendeu: 'What this has to do with the system',
    tempo: 'time', pontos: 'points', fim: 'Game over', otimo: 'Awesome!', bom: 'Nice!', quase: 'Almost there!',
    menu: 'Menu', mapa: 'Island map', irAte: 'Go there', clima: 'Weather', aoVivo: 'Live', qualidade: 'Quality', leve: 'Light', alta: 'High',
    leitura: 'Rather read? Portfolio with screens', site3d: '3D portfolio', som: 'Sound', idioma: 'Português',
    chipNovo: 'Chip collected', missao: 'Mission',
    m1: 'Walk around the island', m2: 'Grab a chip 💠', m3: 'Enter a building', m4: 'Play a mini game', mLivre: (p, j, c) => `Explore: ${p} buildings, ${j} games and ${c} chips left`,
    mFim: 'You beat the island! Visit the Lighthouse 💬',
    certTit: 'Official Nexora HQ visitor', certTxt: (p) => `You scored ${p} points, met every system and grabbed every chip. Now tell me about your project?`,
    caminhao: 'Deliveries', sair: 'Exit', semGl: 'Your browser could not open 3D. Use the portfolio with screens:',
    climas: { 0: 'clear sky', 1: 'few clouds', 2: 'partly cloudy', 3: 'overcast', 45: 'fog', 51: 'drizzle', 61: 'light rain', 63: 'rain', 65: 'heavy rain', 80: 'rain showers', 95: 'thunderstorm' },
    noite: 'night', dia: 'day',
    msgWhats: (itens) => `Hi Heitor! I explored Nexora HQ${itens ? ' and I am interested in: ' + itens : ''}. I would like to talk about a project.`,
  },
};

// prédios da ilha: ângulo (graus, 0 = norte), distância do centro, cor, placa
export const PREDIOS = [
  { id: 'agenda', ang: 0, R: 36, cor: '#a78bfa', icone: '🎬', placa: 'ESTÚDIO', repo: 'nexora-agenda', jogo: 'agenda', telas: ['agenda_lista', 'agenda_gravacao', 'agenda_quadro', 'agenda_relatorios'],
    pt: { nome: 'Estúdio de TV', prod: 'Nexora Agenda', frase: 'Gravações e escalas de equipe para emissoras e produtoras.', itens: [['🚫', 'Ninguém escalado em dois lugares ao mesmo tempo'], ['📺', 'Quadro do dia na TV, com luz de "no ar"'], ['📊', 'Horas por pessoa em Excel e CSV']], jogoNome: 'Escala relâmpago' },
    en: { nome: 'TV Studio', prod: 'Nexora Agenda', frase: 'Recordings and crew scheduling for TV stations and producers.', itens: [['🚫', 'Nobody booked in two places at once'], ['📺', 'Hallway TV board with "on air" light'], ['📊', 'Hours per person in Excel and CSV']], jogoNome: 'Lightning crew' } },
  { id: 'radio', ang: 42, R: 38, cor: '#ff8a3d', icone: '📻', placa: 'RÁDIO', repo: 'aplicativo-radio', jogo: 'radio', telas: ['radio_menu', 'radio_farol', 'radio_mare', 'radio_historico'],
    pt: { nome: 'Torre da Rádio', prod: 'Nexora Rádio', frase: 'O app da sua rádio, com a sua marca. Nasceu do App Rádio Atalaia, que está na Google Play e na App Store.', itens: [['🔒', 'Toca com a tela bloqueada'], ['📡', 'Todas as rádios do grupo num app só'], ['🔁', 'Reconecta sozinho quando o sinal cai']], jogoNome: 'Sintoniza aí' },
    en: { nome: 'Radio Tower', prod: 'Nexora Radio', frase: 'Your radio app, with your brand. Born from the Rádio Atalaia app, live on Google Play and the App Store.', itens: [['🔒', 'Plays with the screen locked'], ['📡', 'Every station of the group in one app'], ['🔁', 'Reconnects by itself when the signal drops']], jogoNome: 'Tune it in' } },
  { id: 'refeitorio', ang: 82, R: 37, cor: '#22c97a', icone: '🍽️', placa: 'REFEITÓRIO', repo: 'sistema-cantina', jogo: 'refeitorio', telas: ['refeitorio_terminal', 'refeitorio_painel', 'refeitorio_liberacoes', 'refeitorio_fechamento'],
    pt: { nome: 'Refeitório', prod: 'Nexora Refeitório', frase: 'Refeitório corporativo sem vale de papel: cada refeição cobrada do setor certo.', itens: [['🪪', 'Terminal por matrícula ou crachá'], ['⛔', 'Bloqueia fora do horário ou refeição repetida'], ['🧾', 'Ticket na impressora e fechamento por setor']], jogoNome: 'Hora do almoço' },
    en: { nome: 'Cafeteria', prod: 'Nexora Cafeteria', frase: 'A corporate cafeteria with no paper vouchers: every meal billed to the right department.', itens: [['🪪', 'Kiosk by employee ID or badge'], ['⛔', 'Blocks out-of-hours or repeated meals'], ['🧾', 'Printed ticket and closing per department']], jogoNome: 'Lunch rush' } },
  { id: 'estoque', ang: 124, R: 38, cor: '#22b8e6', icone: '📦', placa: 'ESTOQUE', repo: 'sistema-estoque', jogo: 'estoque', telas: ['estoque_painel', 'estoque_produto', 'estoque_sugestao', 'estoque_validade'],
    pt: { nome: 'Galpão do Estoque', prod: 'Nexora Estoque', frase: 'Estoque e almoxarifado: saiba o que tem antes de faltar.', itens: [['🧾', 'Entrada pela nota fiscal (XML)'], ['📉', 'Avisa no mínimo e sugere a compra'], ['🏷️', 'Lotes, validade e código de barras']], jogoNome: 'Não deixa faltar' },
    en: { nome: 'Stock Warehouse', prod: 'Nexora Stock', frase: 'Inventory and warehouse: know what you have before it runs out.', itens: [['🧾', 'Entry from the invoice XML'], ['📉', 'Warns at minimum and suggests the purchase'], ['🏷️', 'Batches, expiry and barcodes']], jogoNome: "Don't run out" } },
  { id: 'gsi', ang: 160, R: 40, cor: '#ffb020', icone: '🚚', placa: 'GSI', repo: 'gsi-refeicoes', jogo: 'gsi', telas: ['gsi_painel', 'gsi_execucao', 'gsi_motoristas', 'gsi_m_entrega', 'gsi_site'],
    pt: { nome: 'Pátio da GSI', prod: 'case GSI Alimentação', frase: 'O sistema da operação de uma empresa de refeições para obras, em uso todo dia, e o site que traz os clientes.', itens: [['📍', 'Rotas com GPS e previsão de chegada'], ['📸', 'Entrega com foto e assinatura, até sem internet'], ['🧾', 'Emissão de NF-e pela SEFAZ']], jogoNome: 'Entrega na obra' },
    en: { nome: 'GSI Yard', prod: 'GSI Alimentação case', frase: 'The operations system of a catering company for construction sites, used daily, plus the website that brings clients.', itens: [['📍', 'GPS routes and arrival estimates'], ['📸', 'Delivery with photo and signature, even offline'], ['🧾', 'Brazilian e-invoices via SEFAZ']], jogoNome: 'Site delivery' } },
  { id: 'studio', ang: 212, R: 37, cor: '#ff2bd6', icone: '✂️', placa: 'BARBEARIA', repo: 'nexora-studio', jogo: 'studio', telas: ['studio_site', 'studio_agenda', 'studio_agendar', 'studio_painel'],
    pt: { nome: 'Barbearia & Tattoo', prod: 'Nexora Studio', frase: 'Agenda e gestão para barbearias e estúdios de tatuagem. O cliente agenda sem criar conta.', itens: [['📅', 'Nunca dois clientes no mesmo horário'], ['💈', 'Site com a marca do estabelecimento'], ['💰', 'Equipe, estoque e financeiro']], jogoNome: 'Encaixa o cliente' },
    en: { nome: 'Barber & Tattoo', prod: 'Nexora Studio', frase: 'Booking and management for barbershops and tattoo studios. Clients book without an account.', itens: [['📅', 'Never two clients at the same time'], ['💈', 'Branded booking website'], ['💰', 'Staff, stock and finances']], jogoNome: 'Fit the client' } },
  { id: 'licencas', ang: 256, R: 38, cor: '#ffd54a', icone: '🔐', placa: 'COFRE', repo: 'nexora-licencas', jogo: 'licencas', telas: ['licencas_painel', 'licencas_licenca'],
    pt: { nome: 'Cofre de Licenças', prod: 'Nexora Licenças', frase: 'A central que controla cada cliente dos sistemas Nexora, com chaves assinadas digitalmente.', itens: [['✍️', 'Chaves com assinatura Ed25519'], ['⏸️', 'Suspende e libera com um clique'], ['📴', 'Continua funcionando se a internet cair']], jogoNome: 'Chave falsa' },
    en: { nome: 'License Vault', prod: 'Nexora Licenses', frase: 'The control center for every Nexora client, with digitally signed keys.', itens: [['✍️', 'Keys signed with Ed25519'], ['⏸️', 'Suspend and release in one click'], ['📴', 'Keeps working if the internet drops']], jogoNome: 'Fake key' } },
  { id: 'escritorio', ang: 300, R: 37, cor: '#3fc3ff', icone: '👨‍💻', placa: 'HEITOR', jogo: 'quiz', telas: [],
    pt: { nome: 'Escritório do Heitor', prod: 'quem constrói a Nexora', frase: 'Desenvolvedor Full Stack de Aracaju/SE, bacharel em Sistemas de Informação. Do banco de dados ao app na loja.', itens: [['🏆', '7 cases de sucesso em uso todo dia'], ['🧪', '2.285 testes automatizados nos produtos'], ['🛠️', '60+ tecnologias no dia a dia']], jogoNome: 'Quiz do Heitor' },
    en: { nome: "Heitor's Office", prod: 'who builds Nexora', frase: 'Full Stack developer from Aracaju, Brazil, B.Sc. in Information Systems. From the database to the app in the store.', itens: [['🏆', '7 success cases used every day'], ['🧪', '2,285 automated tests across products'], ['🛠️', '60+ technologies day to day']], jogoNome: "Heitor's quiz" } },
  { id: 'farol', ang: 196, R: 73, cor: '#25d366', icone: '💬', placa: 'CONTATO', jogo: null, telas: [],
    pt: { nome: 'Farol · Contato', prod: 'vamos conversar', frase: 'Tem um processo que ainda é no papel? Me conta como a operação funciona hoje.', itens: [['💬', 'WhatsApp (79) 99850-0905'], ['✉️', 'heitormello260@gmail.com'], ['🤝', 'Orçamento sem compromisso']] },
    en: { nome: 'Lighthouse · Contact', prod: "let's talk", frase: 'Still running a process on paper? Tell me how things work today.', itens: [['💬', 'WhatsApp +55 79 99850-0905'], ['✉️', 'heitormello260@gmail.com'], ['🤝', 'Free quote']] } },
];

// curiosidades reveladas pelos chips
export const FATOS = [
  ['Os produtos Nexora somam 2.285 testes automatizados.', 'Nexora products add up to 2,285 automated tests.'],
  ['O App Rádio Atalaia está publicado na Google Play e na App Store.', 'The Rádio Atalaia app is live on Google Play and the App Store.'],
  ['O sistema da GSI emite nota fiscal eletrônica direto na SEFAZ.', 'The GSI system issues e-invoices straight to SEFAZ.'],
  ['O app dos motoristas da GSI funciona sem internet e sincroniza depois.', 'The GSI driver app works offline and syncs later.'],
  ['O Nexora Studio tem 1.401 testes automatizados.', 'Nexora Studio has 1,401 automated tests.'],
  ['O Nexora Agenda nasceu na TV Atalaia, organizando gravações e equipes.', 'Nexora Agenda was born at TV Atalaia, organizing shoots and crews.'],
  ['As licenças Nexora são assinadas com Ed25519: mexeu na chave, não abre.', 'Nexora licenses are signed with Ed25519: tamper with the key and it will not open.'],
  ['O Nexora Estoque lê o XML da nota e dá entrada sozinho.', 'Nexora Stock reads the invoice XML and enters the items by itself.'],
  ['O site da GSI teve o vídeo da capa reduzido de 4,7 MB para 0,45 MB.', "GSI's website hero video went from 4.7 MB to 0.45 MB."],
  ['Heitor é bacharel em Sistemas de Informação pela UNIT, em Aracaju.', 'Heitor holds a B.Sc. in Information Systems from UNIT, Aracaju.'],
  ['Na TV Atalaia, Heitor também fez memorandos no Google Workspace e e-mails do GLPI.', 'At TV Atalaia, Heitor also built Google Workspace memos and GLPI emails.'],
  ['Esta ilha usa o clima real de Aracaju, puxado agora da internet.', 'This island uses the real Aracaju weather, fetched live.'],
];

export const CASES = [
  { icone: '📻', link: 'https://github.com/heitorfmelo/aplicativo-radio', img: 'radio_farol', pt: ['App Rádio Atalaia', 'Publicado na Google Play e na App Store, em uso pelos ouvintes.'], en: ['Rádio Atalaia app', 'Live on Google Play and the App Store, used by listeners.'] },
  { icone: '🎬', link: 'https://github.com/heitorfmelo/nexora-agenda', img: 'agenda_quadro', pt: ['Escalas e Gravações · TV Atalaia', 'De planilha e mensagem para agenda única sem conflito de horário.'], en: ['Crew and recordings · TV Atalaia', 'From spreadsheets and chat to one schedule with no clashes.'] },
  { icone: '🍽️', link: 'https://github.com/heitorfmelo/sistema-cantina', img: 'refeitorio_terminal', pt: ['Refeitório · TV Atalaia', 'De vale de papel para terminal por matrícula e relatório pronto.'], en: ['Cafeteria · TV Atalaia', 'From paper vouchers to an ID kiosk and ready reports.'] },
  { icone: '📝', link: 'https://github.com/heitorfmelo/memorandos-workspace', img: 'memorandos', pt: ['Fluxo de Memorandos', 'Numerado num clique, aprovado por etapas e arquivado no Drive.'], en: ['Memo workflow', 'Numbered in one click, approved step by step, filed in Drive.'] },
  { icone: '✉️', link: 'https://github.com/heitorfmelo/glpi-notificacoes', img: 'glpi_1', pt: ['E-mails do GLPI', 'Sete e-mails com a marca e um botão para a próxima ação.'], en: ['GLPI emails', 'Seven branded emails with one next-action button.'] },
  { icone: '🌐', link: 'https://gsialimentacao.com', img: 'gsi_site', pt: ['Site GSI Alimentação', 'Cotação online, SEO e GEO, vídeo da capa 10x mais leve.'], en: ['GSI Alimentação website', 'Online quotes, SEO and GEO, hero video 10x lighter.'] },
];

// nomes curtos nas etiquetas da sala
export const TAGS = {
  pt: { porta: '🚪 Vila', mural: '📜 Trajetória', escritorio: 'Mesa do Heitor', licencas: 'Cofre', estoque: 'Estoque', gsi: 'Pátio GSI', radio: 'Rádio', agenda: 'Estúdio', studio: 'Barbearia', refeitorio: 'Refeitório', arcade: 'Fliperama', farol: 'Contato',
    gato: 'Gata Pipoca', cachorro: 'Caramelo', papagaio: 'Louro José', aquario: 'Aquário', cafe: 'Café' },
  en: { porta: '🚪 Village', mural: '📜 My story', escritorio: "Heitor's desk", licencas: 'Vault', estoque: 'Stock', gsi: 'GSI yard', radio: 'Radio', agenda: 'Studio', studio: 'Barbershop', refeitorio: 'Cafeteria', arcade: 'Arcade', farol: 'Contact',
    gato: 'Pipoca the cat', cachorro: 'Caramelo', papagaio: 'Louro the parrot', aquario: 'Aquarium', cafe: 'Coffee' },
};
export const ARCADE = { id: 'arcade', cor: '#8a6cff', icone: '🕹️', jogo: 'cobrinha',
  pt: { nome: 'Fliperama', prod: 'segredo da sede', frase: 'Uma pausa entre um deploy e outro. Coma os chips da Nexora sem bater na parede.', itens: [['🕹️', 'Setas ou deslize para virar'], ['💠', 'Cada chip vale 10 pontos'], ['🏆', 'Bata o seu recorde']], jogoNome: 'Cobrinha Nexora' },
  en: { nome: 'Arcade', prod: 'HQ secret', frase: 'A break between deploys. Eat the Nexora chips without hitting the wall.', itens: [['🕹️', 'Arrows or swipe to turn'], ['💠', 'Each chip is worth 10 points'], ['🏆', 'Beat your best score']], jogoNome: 'Nexora Snake' } };
// o que acontece ao clicar nos bichos e cantinhos
export const SEGREDO_TXT = {
  gato: [['Miau! A Pipoca adora dormir no tapete quentinho.', 'Meow! Pipoca loves napping on the warm rug.']],
  cachorro: [['Au au! O Caramelo segue o Heitor pela sede inteira.', 'Woof! Caramelo follows Heitor all over the HQ.']],
  aquario: [['Blub blub. Os peixes não têm deploy, mas nadam o dia inteiro.', 'Blub blub. The fish never deploy, but they swim all day.']],
  cafe: [['☕ Pausa pro café. Código bom também precisa de pausa.', '☕ Coffee break. Good code needs breaks too.']],
  papagaio: FATOS_PAP(),
};
function FATOS_PAP() { return [
  ['Curupaco! Os produtos Nexora somam 2.285 testes automatizados!', 'Squawk! Nexora products add up to 2,285 automated tests!'],
  ['Curupaco! O app da Rádio Atalaia está na Play Store e na App Store!', 'Squawk! The Rádio Atalaia app is on the Play Store and App Store!'],
  ['O sistema da GSI emite nota fiscal direto na SEFAZ! Curupaco!', 'The GSI system issues e-invoices straight to SEFAZ! Squawk!'],
  ['O app dos motoristas funciona até sem internet! Curupaco!', 'The driver app works even offline! Squawk!'],
  ['O Nexora Agenda nasceu na TV Atalaia! Curupaco!', 'Nexora Agenda was born at TV Atalaia! Squawk!'],
  ['Mexeu na chave da licença, não abre! Ed25519! Curupaco!', 'Tamper with the license key and it will not open! Ed25519! Squawk!'],
  ['O Heitor é formado em Sistemas de Informação pela UNIT! Curupaco!', 'Heitor has a degree in Information Systems from UNIT! Squawk!'],
  ['Olha a janela: o tempo aqui é o mesmo de Aracaju agora! Curupaco!', 'Look at the window: the weather here is the same as Aracaju right now! Squawk!'],
]; }

// falas das estações (caixa de diálogo): curtas, duas por estação
export const FALAS = {
  escritorio: [['Essa é a minha mesa. Daqui saem os sistemas da Nexora, do banco de dados ao app na loja.', 'No mural estão os cases que já estão em uso todo dia. Topa um quiz sobre mim?'], ["This is my desk. Nexora's systems come out of here, from the database to the app in the store.", 'The wall shows cases already used every day. Up for a quiz about me?']],
  licencas: [['Esse é o cofre de licenças. Cada sistema instalado num cliente tem uma chave assinada daqui.', 'Se alguém mexer num único caractere da chave, o sistema não abre. Bora caçar chave falsa?'], ['This is the license vault. Every system installed at a client has a key signed from here.', 'If someone changes a single character of the key, the system will not open. Hunt some fake keys?']],
  estoque: [['Aqui é o Nexora Estoque: lote, validade e código de barras de tudo que entra e sai.', 'Quando um item chega no mínimo, o sistema já sugere a compra. Consegue não deixar faltar?'], ['This is Nexora Stock: batch, expiry and barcode of everything coming in and out.', 'When an item hits its minimum, the system suggests the purchase. Can you keep it stocked?']],
  gsi: [['Esse caminhão é da GSI, uma empresa de refeições para obras que usa o meu sistema todo dia.', 'O motorista confirma a entrega com foto, mesmo sem internet. Quer fazer umas entregas?'], ['This truck belongs to GSI, a catering company for construction sites that uses my system every day.', 'Drivers confirm deliveries with a photo, even offline. Want to make some deliveries?']],
  radio: [['Cabine da rádio! O Nexora Rádio nasceu do app da Rádio Atalaia, que está nas lojas.', 'Ele toca com a tela bloqueada e volta sozinho se o sinal cair. Pega o sinal aí!'], ['Radio booth! Nexora Radio was born from the Rádio Atalaia app, live in the stores.', 'It plays with the screen locked and comes back by itself if the signal drops. Catch the signal!']],
  agenda: [['Estúdio de TV. O Nexora Agenda organiza gravações ao vivo, de estúdio e externas.', 'Regra de ouro: ninguém escalado em dois lugares ao mesmo tempo. Monta a equipe?'], ['TV studio. Nexora Agenda organizes live, studio and field recordings.', 'Golden rule: nobody booked in two places at once. Build the crew?']],
  studio: [['Barbearia e tattoo! No Nexora Studio o cliente agenda pelo site, sem criar conta.', 'O sistema nunca põe dois clientes no mesmo horário. Consegue encaixar todo mundo?'], ['Barbershop and tattoo! In Nexora Studio clients book on the website, no account needed.', 'The system never puts two clients at the same time. Can you fit everyone in?']],
  refeitorio: [['Refeitório sem vale de papel: o funcionário passa o crachá e o ticket sai na hora.', 'Cada refeição já é cobrada do setor certo. Bora pegar umas bandejas?'], ['A cafeteria with no paper vouchers: the employee taps the badge and the ticket prints.', 'Each meal is billed to the right department. Catch some trays?']],
  arcade: [['Psiu... você achou o fliperama secreto! É a pausa oficial entre um deploy e outro.', 'Coma os chips da Nexora sem bater na parede.'], ['Psst... you found the secret arcade! The official break between deploys.', 'Eat the Nexora chips without hitting the wall.']],
  farol: [['Gostou do que viu? Me conta como funciona a sua operação hoje.', 'Eu respondo rapidinho no WhatsApp ou por e-mail.'], ['Liked what you saw? Tell me how your operation works today.', 'I reply quickly on WhatsApp or by email.']],
};
export const TUTORIAL = {
  pt: { louro1: 'Curupaco! Bem-vindo à Sede Nexora!', heitor1: 'Oi! Eu sou o Heitor. Cada estação desta sala é um sistema que eu criei.', pc: 'Ande com as setas ou clicando no chão. Chegou numa estação? Aperte Z ou Enter.', cel: 'Arraste o dedo na área do controle para andar, ou toque no chão. Chegou numa estação? Aperte Ⓐ.', louro2: 'E fala com a gente também! Os bichos guardam segredos. Curupaco!', vila: 'Psiu! A porta amarela leva pra Vila Nexora, lá fora. Tem gente pra conversar e Bugs selvagens no mato. Pegou um, ganha desconto!', volta: 'Curupaco! Bem-vindo de volta à Sede Nexora!' },
  en: { louro1: 'Squawk! Welcome to Nexora HQ!', heitor1: "Hi! I'm Heitor. Every station in this room is a system I built.", pc: 'Walk with the arrows or by clicking the floor. Reached a station? Press Z or Enter.', cel: 'Drag your finger on the control area to walk, or tap the floor. Reached a station? Press Ⓐ.', louro2: 'And talk to us too! The animals keep secrets. Squawk!', vila: 'Psst! The yellow door leads to Nexora Village outside. People to talk to and wild Bugs in the tall grass. Catch one, win a discount!', volta: 'Squawk! Welcome back to Nexora HQ!' },
};

// ---------- Vila Nexora ----------
export const NPC_INFO = {
  prof: { nome: ['Prof. Debug', 'Prof. Debug'], vai: null },
  chefe: { nome: ['Seu Botãozinho', 'Mr. Little Button'], vai: 'farol',
    pt: ['Heitor, é só um botãozinho! Faz em cinco minutos, né?', 'E já que tá aí… coloca um app, um site e um robô no WhatsApp. Pra amanhã.', '@Bora entender o problema primeiro. Às vezes o botão certo resolve tudo. Às vezes o problema é outro.'],
    en: ['Heitor, it is just one little button! Five minutes, right?', 'And while you are at it… add an app, a website and a WhatsApp bot. For tomorrow.', '@Let us understand the problem first. Sometimes the right button solves it all. Sometimes the problem is elsewhere.'] },
  planilha: { nome: ['Seu Planilhão', 'Mr. Spreadsheet'], vai: 'estoque',
    pt: ['Minha empresa roda numa planilha de 47 abas. Só eu sei a fórmula da aba 32.', 'Se o meu notebook morrer, a empresa morre junto.', '@Isso cabe num sistema com estoque mínimo e aviso automático. Ninguém fica refém de uma aba.'],
    en: ['My company runs on a 47-tab spreadsheet. Only I know the formula on tab 32.', 'If my laptop dies, the company dies with it.', '@That fits in a system with minimum stock and automatic alerts. Nobody held hostage by a tab.'] },
  vale: { nome: ['Dona Vale', 'Ms. Voucher'], vai: 'refeitorio',
    pt: ['Perdi meu vale do almoço de novo! Molhou na chuva.', 'E o RH ainda conta os papeizinhos na mão no fim do mês.', '@No Nexora Refeitório é o crachá: passou, sai o ticket e o relatório fecha sozinho.'],
    en: ['I lost my lunch voucher again! It got soaked in the rain.', 'And HR still counts the little papers by hand at the end of the month.', '@In Nexora Cafeteria it is the badge: tap it, the ticket prints and the report closes by itself.'] },
  motorista: { nome: ['Zé do Caminhão', 'Joe the Trucker'], vai: 'gsi',
    pt: ['Antes eu ligava pro escritório pra saber a próxima entrega.', 'Hoje o app me dá a rota e guarda a entrega mesmo sem sinal. Sobe sozinha quando a internet volta.', '@Esse é o app da GSI Alimentação. Eu mantenho ele no ar, todo dia.'],
    en: ['I used to call the office to find out the next delivery.', 'Now the app gives me the route and stores the delivery even with no signal. It uploads when the internet is back.', '@That is the GSI Alimentação app. I keep it running every day.'] },
  estagiario: { nome: ['Estagiário Ctrl+C', 'Intern Ctrl+C'], vai: 'escritorio',
    pt: ['Copiei um código da internet e funcionou. Não sei por quê. Ninguém mexe!', 'Aí alguém mexeu. Agora não funciona e eu também não sei por quê.', '@Por isso os produtos Nexora têm 2.285 testes automatizados. Quebrou, o teste avisa antes do cliente.'],
    en: ['I copied some code from the internet and it worked. No idea why. Nobody touch it!', 'Then someone touched it. Now it does not work and I still do not know why.', '@That is why Nexora products have 2,285 automated tests. If it breaks, the test tells me before the client does.'] },
  salao: { nome: ['Dona Navalha', 'Ms. Razor'], vai: 'studio',
    pt: ['Meu salão era caderno e WhatsApp. Já marquei dois clientes na mesma cadeira.', 'Um veio cortar o cabelo e quase saiu tatuado. Quase!', '@O Nexora Studio só mostra horário vago, e o cliente agenda sozinho pelo site.'],
    en: ['My salon ran on a notebook and WhatsApp. I once booked two clients in the same chair.', 'One came for a haircut and almost left with a tattoo. Almost!', '@Nexora Studio only shows free slots, and clients book by themselves on the website.'] },
  coco: { nome: ['Seu Coco', 'Mr. Coconut'], vai: 'radio',
    pt: ['Olha a água de coco! Aqui na orla de Atalaia o sinal da rádio pega até na areia.', 'O app toca com a tela bloqueada. Vendo coco e escuto o jogo ao mesmo tempo.', '@É o app da Rádio Atalaia, que eu fiz. Está na Google Play e na App Store.'],
    en: ['Fresh coconut water! Here on Atalaia beach the radio signal reaches the sand.', 'The app plays with the screen locked. I sell coconuts and listen to the match at the same time.', '@That is the Rádio Atalaia app I built. It is on Google Play and the App Store.'] },
  memorando: { nome: ['Dona Memorando', 'Ms. Memo'], vai: 'escritorio' },
  chamado: { nome: ['Seu Chamado', 'Mr. Ticket'], vai: 'escritorio' },
  padeiro: { nome: ['Seu Pão de Bit', 'Mr. Bread Bit'], vai: 'jogo:padaria' },
  freguesa: { nome: ['Freguesa da Manhã', 'Morning Regular'], vai: 'jogo:padaria' },
  professora: { nome: ['Profª Rede', 'Prof. Network'], vai: 'jogo:faculdade' },
  calouro: { nome: ['Calouro de SI', 'IS freshman'], vai: 'trajetoria' },
  apresentadora: { nome: ['Âncora Clara', 'Anchor Clara'], vai: 'jogo:agenda' },
  cinegrafista: { nome: ['Cinegrafista Beto', 'Cameraman Beto'], vai: 'agenda' },
  mestre: { nome: ['Mestre de Obras', 'Site Foreman'], vai: 'jogo:gsi' },
  pedreiro: { nome: ['Pedreiro Nonato', 'Bricklayer Nonato'], vai: 'estoque' },
  pescador: { nome: ['Seu Anzol', 'Mr. Hook'], vai: 'jogo:pesca' },
  barbeiro: { nome: ['Barbeiro Navalha', 'Barber Razor'], vai: 'jogo:studio' },
  tatuadora: { nome: ['Tatuadora Íris', 'Tattoo artist Íris'], vai: 'studio' },
  dono: { nome: ['Seu Bodega', 'Mr. Bodega'], vai: 'jogo:estoque' },
  repositor: { nome: ['Repositor Júnior', 'Stocker Júnior'], vai: 'estoque' },
  locutor: { nome: ['Locutor Grave', 'DJ Deep Voice'], vai: 'jogo:radio' },
  ouvinte: { nome: ['Ouvinte Fiel', 'Loyal Listener'], vai: 'radio' },
  veterana: { nome: ['Veterana de SI', 'IS senior'], vai: 'trajetoria',
    pt: ['Ali é a faculdade. O Heitor se formou em Sistemas de Informação na UNIT, em 2025.', 'Antes de programar ele trabalhou com suporte e redes. Por isso pensa no problema antes do código.', '@Quer a história completa? Tem um mural lá na sede, em cima da minha mesa.'],
    en: ['That is the college. Heitor graduated in Information Systems at UNIT in 2025.', 'Before coding he worked in tech support and networks. That is why he thinks about the problem before the code.', '@Want the full story? There is a wall board back at the HQ, above my desk.'] },
};
export const PROF = {
  pt: ['Olá! Eu sou o Prof. Debug. Estudo os Bugs selvagens que vivem no mato alto da Vila.', 'Todo dia te dou 3 Nexobolas. Ande pelo mato, espere um Bug aparecer e jogue a bola no momento certo.', 'Pegou um? Você ganha um cupom de desconto num serviço da Nexora Team. Mas Bug é liso: às vezes escapa.'],
  en: ['Hello! I am Prof. Debug. I study the wild Bugs living in the Village tall grass.', 'Every day I give you 3 Nexoballs. Walk in the grass, wait for a Bug and throw the ball at the right moment.', 'Caught one? You win a discount coupon on a Nexora Team service. But Bugs are slippery: sometimes they escape.'],
};
export const PLACAS = {
  mato: ['⚠️ Mato alto! Bugs selvagens à solta. Fale com o Prof. Debug antes de entrar.', '⚠️ Tall grass! Wild Bugs on the loose. Talk to Prof. Debug before going in.'],
  orla: ['Orla de Atalaia · Aracaju/SE. A Sede Nexora fica logo ali, na porta com a estrela.', 'Atalaia beach · Aracaju, Brazil. Nexora HQ is right there, at the door with the star.'],
};
// criaturas originais: chance base de captura e peso de aparição
export const BUGDEX = [
  { id: 'bugzinho', dica: ['Na vida real: deploy na sexta à tarde é arriscado. Teste antes e publique cedo.', 'In real life: Friday afternoon deploys are risky. Test first and ship early.'], peso: 26, base: 0.7, rar: 1, pt: ['Bugzinho', 'Aparece toda sexta-feira às 17h59, logo depois do deploy.'], en: ['Lil Bug', 'Shows up every Friday at 5:59 pm, right after the deploy.'] },
  { id: 'gambiarra', dica: ['Na vida real: gambiarra vira problema caro. Vale resolver direito quando dá.', 'In real life: quick hacks become expensive problems. Fix it properly when you can.'], peso: 24, base: 0.65, rar: 1, pt: ['Gambiarrão', 'Feito de fita isolante e boa intenção. Funciona, mas ninguém sabe até quando.'], en: ['Duct Taper', 'Made of duct tape and good intentions. It works, nobody knows for how long.'] },
  { id: 'planilhossauro', dica: ['Na vida real: quando a planilha vira o sistema da empresa, é hora de um sistema de verdade.', 'In real life: when the spreadsheet becomes the company system, it is time for a real one.'], peso: 17, base: 0.5, rar: 2, pt: ['Planilhossauro', 'Fóssil vivo de 47 abas. Ruge #REF! quando alguém apaga uma coluna.'], en: ['Spreadsheetosaur', 'A living fossil with 47 tabs. Roars #REF! when someone deletes a column.'] },
  { id: 'loop', dica: ['Na vida real: automação sem limite pode travar tudo. Todo processo precisa de um fim claro.', 'In real life: unbounded automation can freeze everything. Every process needs a clear end.'], peso: 15, base: 0.45, rar: 2, pt: ['Loop Infinito', 'Nunca termina. Se você está lendo isto, ele ainda está rodando.'], en: ['Infinite Loop', 'It never ends. If you are reading this, it is still running.'] },
  { id: 'erro404', dica: ['Na vida real: mudou o endereço de uma página? Redirecione o antigo, ou o cliente encontra um erro.', 'In real life: changed a page address? Redirect the old one, or clients hit an error.'], peso: 10, base: 0.35, rar: 3, pt: ['Erro 404', 'Ninguém encontra. Só aparece quando alguém muda o link sem avisar.'], en: ['Error 404', 'Nobody can find it. It only shows up when someone changes a link without telling.'] },
  { id: 'telaazul', dica: ['Na vida real: salve sempre e tenha backup. A Tela Azul não avisa antes.', 'In real life: save often and keep backups. The Blue Screen gives no warning.'], peso: 8, base: 0.3, rar: 3, pt: ['Tela Azul', 'Lendário. Some com tudo o que você não salvou.'], en: ['Blue Screen', 'Legendary. Takes away everything you did not save.'] },
];
// trajetória do Heitor (mesmos fatos do portfólio)
export const TRAJETORIA = {
  falas: {
    pt: ['Prazer, Heitor Freitas Melo! Sou de Aracaju e comecei no suporte técnico e redes, na NETIZ.', 'Configurava equipamento, coordenava equipe de campo e atendia cliente com prazo apertado. Ali aprendi a enxergar o problema antes do código.', 'Em agosto de 2024 criei a Nexora Team, para fazer sistemas próprios e sob medida.', 'Em 2025 me formei em Sistemas de Informação na UNIT e fui para a TV Atalaia como dev full stack e infraestrutura.', 'Lá fiz o refeitório com crachá, a escala de gravações, o app das rádios, os memorandos e o novo visual do GLPI.', 'Hoje mantenho no ar o sistema e o site da GSI Alimentação e sigo criando os produtos Nexora. Meu jeito: entender a rotina, trocar papel por sistema simples e deixar tudo testado.'],
    en: ['Nice to meet you, I am Heitor Freitas Melo! I am from Aracaju and I started in tech support and networks at NETIZ.', 'I set up equipment, coordinated field crews and served clients on tight deadlines. That is where I learned to see the problem before the code.', 'In August 2024 I founded Nexora Team, to build my own products and custom systems.', 'In 2025 I graduated in Information Systems at UNIT and joined TV Atalaia as a full stack and infrastructure developer.', 'There I built the badge cafeteria, the crew schedule, the radio app, the memo workflow and the new GLPI look.', 'Today I keep the GSI Alimentação system and website running and keep building Nexora products. My way: understand the routine, swap paper for simple systems and test everything.'],
  },
  etapas: [
    { ic: '🛠️', quando: ['antes', 'before'], pt: ['NETIZ · suporte técnico e redes (N1 e N2)', 'Redes e equipamentos Huawei, equipes de campo, estoque de equipamentos, treinamento e atendimento com SLA.'], en: ['NETIZ · tech support and networks (L1/L2)', 'Huawei networks and equipment, field crews, equipment stock, training and SLA-driven support.'] },
    { ic: '🚀', quando: ['desde ago/2024', 'since Aug 2024'], pt: ['Nexora Team · dev full stack autônomo', 'Produtos próprios (Estoque, Refeitório, Agenda, Studio, Rádio, Licenças) e sistemas sob medida.'], en: ['Nexora Team · independent full stack dev', 'Own products (Stock, Cafeteria, Agenda, Studio, Radio, Licenses) and custom systems.'] },
    { ic: '🎓', quando: ['2025', '2025'], pt: ['UNIT · bacharel em Sistemas de Informação', 'Universidade Tiradentes, Aracaju/SE.'], en: ['UNIT · B.Sc. in Information Systems', 'Universidade Tiradentes, Aracaju, Brazil.'] },
    { ic: '📺', quando: ['2025', '2025'], pt: ['TV Atalaia (Record TV) · dev full stack e infraestrutura', 'Refeitório com terminal e ticket, escalas e gravações, app de rádios em Flutter, memorandos no Google Workspace, GLPI, Zabbix e Grafana.'], en: ['TV Atalaia (Record TV) · full stack and infrastructure dev', 'Badge cafeteria and tickets, crew schedules, Flutter radio app, Google Workspace memos, GLPI, Zabbix and Grafana.'] },
    { ic: '🚚', quando: ['hoje', 'today'], pt: ['GSI Alimentação · sistema e site em produção', 'Pedidos, rotas, entregas com foto e assinatura, nota fiscal eletrônica e o site com cotação online.'], en: ['GSI Alimentação · system and website in production', 'Orders, routes, deliveries with photo and signature, e-invoices and the website with online quotes.'] },
  ],
};
