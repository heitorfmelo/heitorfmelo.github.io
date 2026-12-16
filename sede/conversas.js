// Sede Nexora · conversas em árvore: cada fala abre perguntas, como num RPG
// Linhas com "@" no começo são do Heitor; as outras são de quem está falando.
// © Nexora Team · Heitor Freitas Melo

// ---------- moradores da Vila ----------
export const CONV_NPC = {
  chefe: {
    pt: {
      abre: ['Heitor! Que bom te ver. Preciso de um botãozinho no meu sistema. Coisa simples, cinco minutos, né?', 'E já que tá aí, coloca também um app, um site e um robô no WhatsApp. Pra amanhã, de preferência.'],
      ops: [
        { r: 'Que botão é esse?', f: ['Um botão que "resolve tudo". Aperta e o relatório do mês sai pronto.', 'Hoje três pessoas passam dois dias juntando planilha, conferindo e mandando por e-mail.', '@Então o problema não é o botão. É a informação espalhada em três lugares que não conversam.', '@Quando os dados entram num lugar só, o relatório sai mesmo com um clique. Mas o clique é o fim do trabalho, não o começo.'] },
        { r: 'Por que não dá pra amanhã?', f: ['Ué, não é só programar?', '@Programar é a parte rápida. Antes eu preciso entender quem usa, o que entra, o que sai e o que não pode dar errado.', '@Um sistema feito na pressa vira mais uma planilha pra alguém consertar depois. Prefiro entregar menos, funcionando e testado.'] },
        { r: 'Como a gente começa?', f: ['@Começa com uma conversa: você me conta como a rotina funciona hoje, do começo ao fim.', '@Eu volto com o que dá pra resolver primeiro e mostro o sistema rodando com dados de exemplo.', '@Aí a gente ajusta ao seu jeito. O orçamento é sem compromisso.'] },
      ],
      fim: 'Gostei. Mas o robô do WhatsApp continua na lista, viu?',
    },
    en: {
      abre: ['Heitor! Good to see you. I need one little button in my system. Simple stuff, five minutes, right?', 'And while you are at it, add an app, a website and a WhatsApp bot. For tomorrow, ideally.'],
      ops: [
        { r: 'What button is that?', f: ['A button that "fixes everything". Press it and the monthly report is ready.', 'Today three people spend two days merging spreadsheets, checking and emailing.', '@So the problem is not the button. It is the data scattered in three places that do not talk to each other.', '@Once the data lives in one place, the report really is one click. But the click is the end of the work, not the start.'] },
        { r: 'Why not by tomorrow?', f: ['Isn\'t it just coding?', '@Coding is the quick part. First I need to understand who uses it, what goes in, what comes out and what must never fail.', '@A rushed system becomes one more spreadsheet someone has to fix later. I would rather deliver less, working and tested.'] },
        { r: 'How do we start?', f: ['@It starts with a conversation: you tell me how the routine works today, start to finish.', '@I come back with what can be solved first and show the system running with sample data.', '@Then we adjust it to your way of working. The quote is free.'] },
      ],
      fim: 'I like it. But the WhatsApp bot stays on the list, okay?',
    },
  },
  planilha: {
    pt: {
      abre: ['Minha empresa inteira roda numa planilha de 47 abas. Estoque, compras, tudo.', 'Só eu sei a fórmula da aba 32. Se o meu notebook morrer, a empresa morre junto.'],
      ops: [
        { r: 'E o que mais dá errado?', f: ['Semana passada faltou luva na obra. A planilha dizia que tinha 40 caixas.', 'Alguém deu baixa na aba errada. E ninguém sabe quem foi, porque todo mundo usa o mesmo arquivo.', '@Esse é o perigo: a planilha aceita qualquer coisa e não guarda quem mexeu.'] },
        { r: 'Como o Heitor resolveria?', f: ['@No Nexora Estoque cada entrada e saída fica registrada no sistema, não num arquivo que qualquer um sobrescreve.', '@A entrada pode vir direto do XML da nota fiscal, sem digitar item por item.', '@E cada produto tem um estoque mínimo: chegou nele, o sistema avisa e já sugere quanto comprar.', '@Também controla lote, validade e código de barras. Nada de luva vencida esquecida no fundo.'] },
        { r: 'E minha planilha, eu perco?', f: ['@Não precisa jogar fora. O que você já tem serve de ponto de partida para cadastrar os produtos.', '@A diferença é que a informação deixa de depender de um notebook e de uma pessoa só.'] },
      ],
      fim: 'Vou dar um enterro digno pra aba 32.',
    },
    en: {
      abre: ['My whole company runs on a 47-tab spreadsheet. Stock, purchases, everything.', 'Only I know the formula on tab 32. If my laptop dies, the company dies with it.'],
      ops: [
        { r: 'What else goes wrong?', f: ['Last week the site ran out of gloves. The spreadsheet said we had 40 boxes.', 'Someone logged it on the wrong tab. Nobody knows who, because everyone uses the same file.', '@That is the danger: a spreadsheet accepts anything and does not record who changed what.'] },
        { r: 'How would Heitor fix it?', f: ['@In Nexora Stock every entry and exit is recorded in the system, not in a file anyone can overwrite.', '@Entries can come straight from the invoice XML, no typing item by item.', '@Each product has a minimum: when it gets there, the system warns you and suggests how much to buy.', '@It also tracks batches, expiry and barcodes. No expired gloves forgotten at the back.'] },
        { r: 'Do I lose my spreadsheet?', f: ['@No need to throw it away. What you have is the starting point to register the products.', '@The difference is that the data no longer depends on one laptop and one person.'] },
      ],
      fim: 'I will give tab 32 a proper funeral.',
    },
  },
  vale: {
    pt: {
      abre: ['Perdi meu vale do almoço de novo! Molhou na chuva e virou papa.', 'E no fim do mês o RH ainda conta esses papeizinhos na mão, um por um.'],
      ops: [
        { r: 'Por que isso é um problema?', f: ['Tem gente que pega dois vales. Tem vale que some. E ninguém sabe quanto cada setor gastou.', '@No fim, a empresa paga refeição que não consegue conferir. E o RH perde dias contando papel.'] },
        { r: 'Como funciona sem vale?', f: ['@No Nexora Refeitório você passa o crachá ou digita a matrícula no terminal.', '@O sistema confere se está no horário e se você ainda não almoçou hoje. Se estiver tudo certo, o ticket sai na impressora.', '@Cada refeição já fica ligada ao setor certo. No fim do mês, o fechamento sai pronto.'] },
        { r: 'Isso já funciona de verdade?', f: ['@Funciona. Eu fiz esse sistema na TV Atalaia, aqui em Aracaju, quando trabalhei lá.', '@Saiu do vale de papel para o terminal por matrícula, com relatório pronto. Virou um dos meus cases.'] },
      ],
      fim: 'Crachá não molha na chuva. Já gostei.',
    },
    en: {
      abre: ['I lost my lunch voucher again! It got soaked in the rain.', 'And at the end of the month HR still counts these little papers by hand, one by one.'],
      ops: [
        { r: 'Why is that a problem?', f: ['Some people take two vouchers. Some vouchers vanish. Nobody knows how much each department spent.', '@In the end the company pays for meals it cannot check. And HR loses days counting paper.'] },
        { r: 'How does it work without vouchers?', f: ['@In Nexora Cafeteria you tap your badge or type your employee ID at the kiosk.', '@The system checks the meal time and whether you already ate today. If all is fine, the ticket prints.', '@Each meal is tied to the right department. At month end, the closing is ready.'] },
        { r: 'Does this really work?', f: ['@It does. I built it at TV Atalaia, here in Aracaju, when I worked there.', '@It went from paper vouchers to an ID kiosk with ready reports. It became one of my cases.'] },
      ],
      fim: 'Badges do not get soaked. I like it already.',
    },
  },
  motorista: {
    pt: {
      abre: ['E aí, Heitor! Acabei de voltar de uma obra lá pros lados da Zona de Expansão.', 'Antes eu ligava pro escritório toda hora pra saber a próxima entrega. Hoje o celular me diz tudo.'],
      ops: [
        { r: 'O que o app mostra?', f: ['A rota do dia, com o GPS e a previsão de chegada em cada obra.', 'Chegou, eu tiro a foto da entrega e o cliente assina na tela.', '@Assim o escritório sabe o que foi entregue, quando e pra quem, sem ligação.'] },
        { r: 'E quando não tem sinal?', f: ['Obra no meio do nada não tem sinal nenhum. Antes eu perdia a entrega.', '@O app guarda a entrega no celular e manda sozinho quando a internet volta. Nada se perde.'] },
        { r: 'E o escritório, o que ganha?', f: ['@O escritório vê as entregas acontecendo, os pedidos e a nota fiscal eletrônica emitida direto na SEFAZ.', '@É o sistema da GSI Alimentação, uma empresa de refeições para obras. Eu mantenho no ar, todo dia, junto com o site deles.'] },
      ],
      fim: 'Bora que ainda tenho mais três entregas hoje!',
    },
    en: {
      abre: ['Hey, Heitor! I just got back from a construction site out on the edge of town.', 'I used to call the office all the time to ask for the next delivery. Now my phone tells me everything.'],
      ops: [
        { r: 'What does the app show?', f: ['The route of the day, with GPS and the arrival estimate for each site.', 'When I arrive, I take a photo of the delivery and the client signs on the screen.', '@That way the office knows what was delivered, when and to whom, without a phone call.'] },
        { r: 'And with no signal?', f: ['Sites in the middle of nowhere have no signal. I used to lose deliveries.', '@The app stores the delivery on the phone and sends it by itself when the internet is back. Nothing is lost.'] },
        { r: 'What does the office get?', f: ['@The office sees deliveries happening, the orders and the e-invoices issued straight to SEFAZ.', '@It is the GSI Alimentação system, a catering company for construction sites. I keep it running every day, along with their website.'] },
      ],
      fim: 'Gotta go, three more deliveries today!',
    },
  },
  estagiario: {
    pt: {
      abre: ['Heitor, copiei um código da internet e funcionou! Não sei por quê. Ninguém mexe!', 'Aí alguém mexeu. Agora não funciona e eu continuo sem saber por quê.'],
      ops: [
        { r: 'Isso acontece muito?', f: ['Toda sexta, umas cinco da tarde. É quase uma tradição.', '@Acontece quando ninguém consegue provar que o sistema ainda funciona depois de uma mudança.'] },
        { r: 'Como evitar?', f: ['@Com testes automatizados: pequenos programas que conferem o sistema inteiro sozinhos, em segundos.', '@Os produtos Nexora somam 2.285 testes. Mudou alguma coisa, eles rodam. Quebrou, o teste avisa antes do cliente.', '@Não é burocracia. É o que deixa eu mexer num sistema na sexta e dormir tranquilo.'] },
        { r: 'E se eu quiser aprender?', f: ['@Entenda o problema antes de copiar a solução. Leia o código que você cola.', '@E escreva um teste pra cada bug que você corrigir. Ele nunca mais volta escondido.'] },
      ],
      fim: 'Vou escrever meu primeiro teste. Depois do café.',
    },
    en: {
      abre: ['Heitor, I copied some code from the internet and it worked! No idea why. Nobody touch it!', 'Then someone touched it. Now it does not work and I still do not know why.'],
      ops: [
        { r: 'Does this happen a lot?', f: ['Every Friday, around 5 pm. It is almost a tradition.', '@It happens when nobody can prove the system still works after a change.'] },
        { r: 'How do you avoid it?', f: ['@With automated tests: small programs that check the whole system by themselves, in seconds.', '@Nexora products add up to 2,285 tests. Change something and they run. If it breaks, the test tells me before the client.', '@It is not red tape. It is what lets me change a system on Friday and sleep well.'] },
        { r: 'What if I want to learn?', f: ['@Understand the problem before copying a solution. Read the code you paste.', '@And write a test for every bug you fix. It will never sneak back in.'] },
      ],
      fim: 'I will write my first test. After coffee.',
    },
  },
  salao: {
    pt: {
      abre: ['Meu salão funcionava no caderno e no WhatsApp. Um dia marquei dois clientes na mesma cadeira, no mesmo horário.', 'Um veio cortar o cabelo e quase saiu tatuado. Quase!'],
      ops: [
        { r: 'E o cliente, como marca?', f: ['Me manda mensagem às onze da noite perguntando se tem horário amanhã.', '@No Nexora Studio o salão tem um site com a própria marca. O cliente escolhe o serviço, o profissional e o horário, sem criar conta.', '@E o sistema só mostra horário que está vago de verdade.'] },
        { r: 'E pra quem trabalha no salão?', f: ['@Cada profissional vê a própria agenda. A dona vê tudo: equipe, estoque de produtos e financeiro.', '@Serve para barbearia e para estúdio de tatuagem, que têm serviços de duração bem diferente.'] },
        { r: 'Por que não basta o caderno?', f: ['Porque o caderno não avisa quando eu erro.', '@Exatamente. O sistema nunca põe dois clientes no mesmo horário. Ele não deixa o erro acontecer.'] },
      ],
      fim: 'Vou mostrar pro meu tatuador. Ele vive perdendo cliente.',
    },
    en: {
      abre: ['My salon ran on a notebook and WhatsApp. One day I booked two clients in the same chair at the same time.', 'One came for a haircut and almost left with a tattoo. Almost!'],
      ops: [
        { r: 'How do clients book?', f: ['They text me at 11 pm asking if there is a slot tomorrow.', '@In Nexora Studio the salon has its own branded website. Clients pick the service, the professional and the time, with no account.', '@And the system only shows slots that are really free.'] },
        { r: 'What about the staff?', f: ['@Each professional sees their own schedule. The owner sees everything: staff, product stock and finances.', '@It works for barbershops and tattoo studios, whose services take very different times.'] },
        { r: 'Why is the notebook not enough?', f: ['Because the notebook does not warn me when I make a mistake.', '@Exactly. The system never puts two clients at the same time. It does not let the mistake happen.'] },
      ],
      fim: 'I will show it to my tattoo artist. He keeps losing clients.',
    },
  },
  coco: {
    pt: {
      abre: ['Olha a água de coco geladinha! Aqui na orla de Atalaia eu escuto o jogo pelo app da rádio.', 'Deixo o celular no bolso, tela bloqueada, e o som continua.'],
      ops: [
        { r: 'Que app é esse?', f: ['O app da Rádio Atalaia. Tem na Google Play e na App Store.', '@Fui eu que fiz, quando trabalhava na TV Atalaia. Todas as rádios do grupo ficam num app só.'] },
        { r: 'E quando a internet cai?', f: ['Na areia o sinal some às vezes. Antes eu tinha que abrir o app de novo.', '@Agora ele reconecta sozinho quando o sinal volta. O ouvinte nem precisa mexer.'] },
        { r: 'Outra rádio pode ter um?', f: ['@Pode. Desse app nasceu o Nexora Rádio: cada emissora ganha o próprio app, com a própria marca.', '@Ele é publicado nas lojas no nome da rádio, com as mesmas qualidades: tela bloqueada e reconexão automática.'] },
      ],
      fim: 'Leva um coco aí! Por conta da casa… brincadeira, é cinco reais.',
    },
    en: {
      abre: ['Ice-cold coconut water! Here on Atalaia beach I listen to the match on the radio app.', 'I keep my phone in my pocket, screen locked, and the sound keeps going.'],
      ops: [
        { r: 'Which app is that?', f: ['The Rádio Atalaia app. It is on Google Play and the App Store.', '@I built it when I worked at TV Atalaia. Every station of the group is in one app.'] },
        { r: 'And when the internet drops?', f: ['On the sand the signal disappears sometimes. I used to reopen the app.', '@Now it reconnects by itself when the signal is back. Listeners do not need to touch it.'] },
        { r: 'Can another station have one?', f: ['@Yes. Nexora Radio was born from that app: each station gets its own app, with its own brand.', '@It is published in the stores under the station name, with the same features: locked screen and automatic reconnection.'] },
      ],
      fim: 'Grab a coconut! On the house… just kidding.',
    },
  },
  veterana: {
    pt: {
      abre: ['Ali é a faculdade. O Heitor se formou em Sistemas de Informação na UNIT, em 2025.', 'Mas antes de programar ele trabalhou com suporte técnico e redes.'],
      ops: [
        { r: 'E isso mudou o quê?', f: ['Quem já atendeu cliente com o sistema fora do ar aprende a pensar no problema antes do código.', 'Ele coordenava equipe de campo, configurava equipamento e cuidava do estoque de equipamentos. Conhece a rotina por dentro.'] },
        { r: 'E depois da faculdade?', f: ['Foi para a TV Atalaia como dev full stack e de infraestrutura. Fez o refeitório, a escala de gravações, o app das rádios, os memorandos e o visual do GLPI.', 'E desde 2024 tem a Nexora Team, onde cria os próprios produtos e mantém o sistema da GSI.'] },
        { r: 'Onde vejo a história toda?', f: ['Na sede tem um mural da trajetória, em cima da mesa dele. Ele conta tudo direitinho.', 'Ou pede pra ele aqui mesmo: escolhe a opção da trajetória.'] },
      ],
      fim: 'Boa sorte com os Bugs do mato! Eles são lisos.',
    },
    en: {
      abre: ['That is the college. Heitor graduated in Information Systems at UNIT in 2025.', 'But before coding he worked in tech support and networks.'],
      ops: [
        { r: 'What did that change?', f: ['Anyone who served clients with a system down learns to think about the problem before the code.', 'He coordinated field crews, set up equipment and managed the equipment stock. He knows the routine from the inside.'] },
        { r: 'And after college?', f: ['He joined TV Atalaia as a full stack and infrastructure developer. He built the cafeteria, the crew schedule, the radio app, the memos and the GLPI look.', 'And since 2024 he runs Nexora Team, building his own products and maintaining the GSI system.'] },
        { r: 'Where can I see the whole story?', f: ['At the HQ there is a story board above his desk. He tells it all there.', 'Or ask him right here: pick the story option.'] },
      ],
      fim: 'Good luck with the grass Bugs! They are slippery.',
    },
  },
};

// ---------- estações da sede ----------
export const CONV_EST = {
  escritorio: {
    pt: { abre: ['Essa é a minha mesa. Daqui saem os sistemas da Nexora, do banco de dados ao app na loja.', 'No mural ficam os cases que estão em uso todo dia.'],
      ops: [
        { r: 'O que você faz, exatamente?', f: ['@Eu crio sistemas web e apps que trocam papel, planilha e mensagem solta por um processo organizado.', '@Cuido de tudo: banco de dados, telas, app no celular, servidor e publicação nas lojas.', '@E deixo cada produto testado: os produtos Nexora somam 2.285 testes automatizados.'] },
        { r: 'Quais cases já estão no ar?', f: ['@O app da Rádio Atalaia, nas lojas. O refeitório e a escala de gravações da TV Atalaia.', '@O fluxo de memorandos no Google Workspace e os e-mails do GLPI.', '@E o sistema e o site da GSI Alimentação, que eu mantenho todo dia.'] },
      ] },
    en: { abre: ["This is my desk. Nexora's systems come out of here, from the database to the app in the store.", 'The board shows cases used every day.'],
      ops: [
        { r: 'What exactly do you do?', f: ['@I build web systems and apps that replace paper, spreadsheets and loose messages with an organized process.', '@I handle it all: database, screens, mobile app, server and store publishing.', '@And every product is tested: Nexora products add up to 2,285 automated tests.'] },
        { r: 'Which cases are live?', f: ['@The Rádio Atalaia app, in the stores. The cafeteria and the crew schedule at TV Atalaia.', '@The memo workflow on Google Workspace and the GLPI emails.', '@And the GSI Alimentação system and website, which I maintain every day.'] },
      ] },
  },
  licencas: {
    pt: { abre: ['Esse é o cofre de licenças. Cada sistema Nexora instalado num cliente tem uma chave que sai daqui.'],
      ops: [
        { r: 'Pra que serve uma licença?', f: ['@Ela diz quem é o cliente e até quando o acesso dele vale.', '@Daqui eu suspendo ou libero um cliente com um clique, sem precisar mexer no servidor dele.'] },
        { r: 'E se alguém falsificar?', f: ['@Cada chave é assinada digitalmente com Ed25519. Mudou um único caractere, a assinatura não confere e o sistema não abre.', '@E se a internet cair, o sistema continua funcionando com a última chave válida.'] },
      ] },
    en: { abre: ['This is the license vault. Every Nexora system installed at a client has a key that comes from here.'],
      ops: [
        { r: 'What is a license for?', f: ['@It says who the client is and until when their access is valid.', '@From here I suspend or release a client in one click, without touching their server.'] },
        { r: 'What if someone forges one?', f: ['@Every key is digitally signed with Ed25519. Change a single character and the signature fails, so the system will not open.', '@And if the internet drops, the system keeps working with the last valid key.'] },
      ] },
  },
  estoque: {
    pt: { abre: ['Aqui é o Nexora Estoque, para almoxarifado e estoque de empresas.', 'A ideia é simples: saber o que tem antes de faltar.'],
      ops: [
        { r: 'Como funciona?', f: ['@A entrada pode vir do XML da nota fiscal: o sistema lê os itens e dá entrada sozinho.', '@Você vê na hora o que tem, o que está acabando e o que está perto de vencer.', '@E cada produto tem um mínimo. Chegou nele, o sistema avisa e sugere quanto comprar.'] },
        { r: 'Pra quem serve?', f: ['@Para quem tem almoxarifado, obra, loja ou cozinha e hoje controla tudo em planilha ou caderno.', '@Também controla lote, validade e código de barras, o que ajuda muito com alimento e produto químico.'] },
      ] },
    en: { abre: ['This is Nexora Stock, for company warehouses and storerooms.', 'The idea is simple: know what you have before it runs out.'],
      ops: [
        { r: 'How does it work?', f: ['@Entries can come from the invoice XML: the system reads the items and enters them by itself.', '@You see right away what you have, what is running low and what is close to expiring.', '@Each product has a minimum. When it gets there, the system warns you and suggests how much to buy.'] },
        { r: 'Who is it for?', f: ['@For anyone with a storeroom, construction site, shop or kitchen who still tracks it in a spreadsheet or notebook.', '@It also tracks batches, expiry and barcodes, which helps a lot with food and chemicals.'] },
      ] },
  },
  gsi: {
    pt: { abre: ['Esse caminhão é da GSI Alimentação, uma empresa de refeições para obras que usa o meu sistema todo dia.'],
      ops: [
        { r: 'O que o sistema faz?', f: ['@Organiza pedidos, rotas e entregas. O motorista segue a rota no GPS, com previsão de chegada.', '@Na obra, confirma a entrega com foto e assinatura. Sem internet, guarda no celular e envia depois.', '@E o escritório emite a nota fiscal eletrônica direto na SEFAZ.'] },
        { r: 'E o site da GSI?', f: ['@Também fui eu: tem cotação online, foi preparado para aparecer bem no Google e nas buscas com IA.', '@O vídeo da capa caiu de 4,7 MB para 0,45 MB, então abre rápido até no 4G da obra.'] },
      ] },
    en: { abre: ['This truck belongs to GSI Alimentação, a catering company for construction sites that uses my system every day.'],
      ops: [
        { r: 'What does the system do?', f: ['@It organizes orders, routes and deliveries. Drivers follow the GPS route with arrival estimates.', '@At the site they confirm with photo and signature. Offline, it is stored on the phone and sent later.', '@And the office issues e-invoices straight to SEFAZ.'] },
        { r: 'And the GSI website?', f: ['@I built it too: online quotes, prepared to show up well on Google and in AI search.', '@The hero video went from 4.7 MB to 0.45 MB, so it loads fast even on 4G at a site.'] },
      ] },
  },
  radio: {
    pt: { abre: ['Cabine da rádio! O Nexora Rádio nasceu do app da Rádio Atalaia, que está na Google Play e na App Store.'],
      ops: [
        { r: 'O que o app tem de especial?', f: ['@Toca com a tela bloqueada, então o ouvinte guarda o celular e continua ouvindo.', '@Se o sinal cair, ele reconecta sozinho. E todas as rádios do grupo ficam num app só.'] },
        { r: 'Como a minha rádio teria um?', f: ['@Cada emissora ganha o próprio app, com a própria marca, publicado nas lojas no nome dela.', '@A gente conversa sobre as rádios, as cores e o conteúdo, e eu cuido da parte técnica e da publicação.'] },
      ] },
    en: { abre: ['Radio booth! Nexora Radio was born from the Rádio Atalaia app, live on Google Play and the App Store.'],
      ops: [
        { r: 'What is special about it?', f: ['@It plays with the screen locked, so listeners pocket the phone and keep listening.', '@If the signal drops, it reconnects by itself. And every station of the group lives in one app.'] },
        { r: 'How would my station get one?', f: ['@Each station gets its own app, with its own brand, published in the stores under its name.', '@We talk about the stations, colors and content, and I handle the technical side and publishing.'] },
      ] },
  },
  agenda: {
    pt: { abre: ['Estúdio de TV. O Nexora Agenda organiza gravações e escalas de equipe para emissoras e produtoras.', 'Ele nasceu na TV Atalaia.'],
      ops: [
        { r: 'Qual problema ele resolve?', f: ['@Antes a escala vivia em planilha e mensagem. Era comum escalar a mesma pessoa em duas gravações no mesmo horário.', '@No Nexora Agenda isso não acontece: o sistema confere e não deixa escalar quem já está ocupado.'] },
        { r: 'O que mais ele faz?', f: ['@Mostra o quadro do dia numa TV do corredor, com a luz de "no ar" acesa durante as gravações.', '@E gera as horas por pessoa em Excel e CSV, prontas para o fechamento.'] },
      ] },
    en: { abre: ['TV studio. Nexora Agenda organizes recordings and crew schedules for TV stations and producers.', 'It was born at TV Atalaia.'],
      ops: [
        { r: 'What problem does it solve?', f: ['@Schedules used to live in spreadsheets and messages. The same person often got booked on two shoots at once.', '@With Nexora Agenda that cannot happen: the system checks and blocks booking someone who is busy.'] },
        { r: 'What else does it do?', f: ['@It shows the day board on a hallway TV, with the "on air" light during shoots.', '@And it exports hours per person in Excel and CSV, ready for payroll.'] },
      ] },
  },
  studio: {
    pt: { abre: ['Barbearia e tattoo! O Nexora Studio é agenda e gestão para barbearias e estúdios de tatuagem.'],
      ops: [
        { r: 'Como o cliente agenda?', f: ['@Pelo site com a marca do estabelecimento, sem precisar criar conta.', '@Ele escolhe o serviço e o profissional, e o sistema só mostra horário que está vago de verdade.'] },
        { r: 'E a gestão do salão?', f: ['@Cada profissional tem a própria agenda. A dona do salão acompanha equipe, estoque de produtos e financeiro.', '@E nunca entram dois clientes no mesmo horário na mesma cadeira.'] },
      ] },
    en: { abre: ['Barbershop and tattoo! Nexora Studio is booking and management for barbershops and tattoo studios.'],
      ops: [
        { r: 'How do clients book?', f: ['@On a website with the shop brand, with no account needed.', '@They pick the service and the professional, and the system only shows slots that are really free.'] },
        { r: 'And running the shop?', f: ['@Each professional has their own schedule. The owner follows staff, product stock and finances.', '@And two clients never land on the same chair at the same time.'] },
      ] },
  },
  refeitorio: {
    pt: { abre: ['Refeitório sem vale de papel: o funcionário passa o crachá e o ticket sai na hora.'],
      ops: [
        { r: 'Como funciona o terminal?', f: ['@O funcionário passa o crachá ou digita a matrícula.', '@O sistema confere o horário e se ele já fez aquela refeição hoje. Se estiver tudo certo, imprime o ticket.'] },
        { r: 'E o fechamento do mês?', f: ['@Cada refeição já fica ligada ao setor certo. O fechamento sai pronto, por setor.', '@Esse sistema eu fiz na TV Atalaia: trocou o vale de papel por terminal e relatório pronto.'] },
      ] },
    en: { abre: ['A cafeteria with no paper vouchers: employees tap their badge and the ticket prints right away.'],
      ops: [
        { r: 'How does the kiosk work?', f: ['@The employee taps the badge or types their ID.', '@The system checks the time and whether they already had that meal today. If all is fine, it prints the ticket.'] },
        { r: 'And the monthly closing?', f: ['@Each meal is tied to the right department. The closing is ready, by department.', '@I built this at TV Atalaia: paper vouchers became a kiosk and ready reports.'] },
      ] },
  },
};

// ---------- piadas: o que todo mundo acha que é, mas não é ----------
export const PIADAS = {
  chefe: { pt: { r: '😂 Mito ou verdade?', f: ['Ouvi dizer que quanto mais botão, melhor o sistema!', '@Se fosse assim, o controle da TV a cabo seria o melhor software do mundo.', 'Ele tem 54 botões e eu só uso o do volume…', '@Pois é. Sistema bom é o que a equipe usa sem manual de 80 páginas.'] },
    en: { r: '😂 Myth or truth?', f: ['I heard the more buttons, the better the system!', '@If that were true, the cable TV remote would be the best software ever.', 'It has 54 buttons and I only use the volume one…', '@Exactly. Good software is the one your team uses without an 80-page manual.'] } },
  planilha: { pt: { r: '😂 Mito ou verdade?', f: ['Planilha é de graça. Sistema é que é caro.', '@A planilha é de graça. As horas por semana corrigindo fórmula quebrada, não.', 'Nem a luva que faltou na obra…', 'Tá bom, tá bom. Mas posso manter a aba "FINAL_AGORA_VAI"? É sentimental.'] },
    en: { r: '😂 Myth or truth?', f: ['Spreadsheets are free. Systems are expensive.', '@The spreadsheet is free. The hours every week fixing broken formulas are not.', 'Neither was the missing gloves at the site…', 'Fine, fine. But can I keep the "FINAL_REALLY_FINAL" tab? It is sentimental.'] } },
  vale: { pt: { r: '😂 Mito ou verdade?', f: ['Sistema de refeitório é coisa de empresa gigante, né?', '@Se alguém conta papelzinho no fim do mês, já vale a pena.', 'Contar papelzinho é o meu cardio do mês…', 'E eu plastifiquei o vale. Agora ele é à prova d\'água. Só não é à prova de fome.'] },
    en: { r: '😂 Myth or truth?', f: ['Cafeteria systems are for huge companies, right?', '@If someone counts little papers at month end, it is already worth it.', 'Counting papers is my monthly cardio…', 'And I laminated my voucher. Now it is waterproof. Just not hunger-proof.'] } },
  motorista: { pt: { r: '😂 Mito ou verdade?', f: ['Sem internet o app não funciona, né?', '@Funciona. Ele guarda a entrega e manda quando o sinal volta.', 'Diferente do meu cunhado, que some sem sinal e nunca mais volta.', 'E o GPS antigo mandava eu virar à direita no meio da ponte. Esse não.'] },
    en: { r: '😂 Myth or truth?', f: ['No internet, no app, right?', '@It still works. It keeps the delivery and sends it when the signal is back.', 'Unlike my brother-in-law, who goes offline and never comes back.', 'And my old GPS told me to turn right in the middle of a bridge. Not this one.'] } },
  estagiario: { pt: { r: '😂 Mito ou verdade?', f: ['Programador sabe consertar impressora, né?', '@Todo mundo acha. Ninguém sabe consertar impressora. Nem a própria impressora.', 'Ela me olhou com ódio hoje de manhã.', '@E outro mito: "funciona na minha máquina" não é entrega. A não ser que você mande a máquina junto.'] },
    en: { r: '😂 Myth or truth?', f: ['Programmers can fix printers, right?', '@Everyone thinks so. Nobody can fix a printer. Not even the printer.', 'It gave me a hateful look this morning.', '@Another myth: "works on my machine" is not a delivery. Unless you ship the machine.'] } },
  salao: { pt: { r: '😂 Mito ou verdade?', f: ['Cliente não gosta de agendar pela internet.', '@Ele não gosta é de esperar resposta no WhatsApp às onze da noite.', 'Verdade. Ele gosta de agendar de pijama. Eu também.', 'E quando ele pede "só aparar", ninguém sabe o que isso significa. Nem ele.'] },
    en: { r: '😂 Myth or truth?', f: ['Clients do not like booking online.', '@What they do not like is waiting for a WhatsApp reply at 11 pm.', 'True. They like booking in their pajamas. Me too.', 'And when they ask for "just a trim", nobody knows what that means. Not even them.'] } },
  coco: { pt: { r: '😂 Mito ou verdade?', f: ['Rádio morreu! Ninguém mais ouve rádio.', '@O pessoal ouve. Só que agora é no celular: no carro, na praia, no trabalho.', 'E ninguém precisa segurar a antena pra cima com o braço esticado.', 'Meu coco tá tão gelado que já tem até Wi-Fi.'] },
    en: { r: '😂 Myth or truth?', f: ['Radio is dead! Nobody listens anymore.', '@People do. Just on the phone now: in the car, at the beach, at work.', 'And nobody has to hold the antenna up with their arm stretched out.', 'My coconut is so cold it has Wi-Fi.'] } },
  veterana: { pt: { r: '😂 Mito ou verdade?', f: ['Quem faz Sistemas de Informação conserta o computador da família toda.', 'É verdade. De graça. No almoço de domingo.', '@Mito pela metade: a gente aprende a resolver problema de empresa. A impressora da tia continua sem solução.', 'E o TCC? Pronto. Só falta começar.'] },
    en: { r: '😂 Myth or truth?', f: ['IS students fix the whole family\'s computers.', 'True. For free. At Sunday lunch.', '@Half myth: we learn to solve business problems. Auntie\'s printer is still unsolved.', 'And the thesis? Done. I just need to start it.'] } },
};
// falas soltas que aparecem em balão quando o Heitor passa perto
export const BALOES = {
  prof: { pt: ['Cuidado: tem um Loop Infinito no mato. Ou tinha. Ou tem. Ou tinha…', 'Bug não morde. Só derruba produção.', 'Missão do dia já tá no meu quadro!'], en: ['Careful: there is an Infinite Loop in the grass. Or was. Or is. Or was…', 'Bugs do not bite. They just break production.', "Today's missions are on my board!"] },
  chefe: { pt: ['Reunião pra marcar a próxima reunião, às 15h!', 'Meu sobrinho faz site num fim de semana.', 'Coloca uma IA aí que resolve.', 'Se roda no meu computador, tá pronto.'], en: ['Meeting to schedule the next meeting, 3 pm!', 'My nephew builds websites over a weekend.', 'Just add some AI, it will fix it.', 'If it runs on my computer, it is done.'] },
  planilha: { pt: ['Ctrl+S a cada 3 segundos. É cardio.', 'Mesclei as células por estética.', 'PROCV é meu sobrenome.', 'Abas: FINAL, FINAL2, FINAL_AGORA_VAI.'], en: ['Ctrl+S every 3 seconds. It is cardio.', 'I merged the cells for aesthetics.', 'VLOOKUP is my middle name.', 'Tabs: FINAL, FINAL2, FINAL_REALLY.'] },
  vale: { pt: ['Achei um vale de 2019 na carteira. Vale?', 'Hoje tem frango? Sempre tem frango.', 'Meu vale virou papel machê.'], en: ['Found a 2019 voucher in my wallet. Still good?', 'Chicken today? There is always chicken.', 'My voucher turned into papier-mâché.'] },
  motorista: { pt: ['Buzinei pra obra. A obra não respondeu.', 'O sinal também saiu pra almoçar.', 'Entrega feita, foto tirada, assinatura colhida!'], en: ['I honked at the site. The site did not answer.', 'The signal went to lunch too.', 'Delivered, photo taken, signature collected!'] },
  estagiario: { pt: ['git push --force. Confiança é tudo.', 'Comentei o código todo. Não faz nada, mas é seguro.', 'Funciona na minha máquina!', 'Apaguei a node_modules. Me sinto leve.'], en: ['git push --force. Confidence is everything.', 'I commented out all the code. It does nothing, but it is safe.', 'Works on my machine!', 'Deleted node_modules. I feel light.'] },
  salao: { pt: ['"Só aparar", disse ele. Saiu careca.', 'Tatuagem "Amor eterno". Remoção agendada pra terça.', 'Degradê perfeito, agenda organizada.'], en: ['"Just a trim," he said. Left bald.', '"Eternal love" tattoo. Removal booked for Tuesday.', 'Perfect fade, organized schedule.'] },
  coco: { pt: ['Olha o coco! Aceito Pix, cartão e elogio.', 'Rádio no talo, coco no canudo.', 'Coco gelado e sinal pegando!'], en: ['Coconut here! Pix, card or compliments.', 'Radio loud, coconut on the straw.', 'Cold coconut and good signal!'] },
  veterana: { pt: ['Meu código compilou de primeira. Desconfiei.', 'TCC pronto, só falta começar.', 'Estudei redes. Hoje só uso a de dormir.'], en: ['My code compiled on the first try. Suspicious.', 'Thesis done, just need to start it.', 'I studied networks. Now I only use the hammock.'] },
};

// ---------- variações: a mesma conversa com outras palavras, para quase nunca repetir ----------
export const ABRE_ALT = {
  chefe: { pt: [['Heitor, rapidinho: sabe aquele sistema? Só falta "um detalhe".', 'Um detalhe que muda tudo, mas é rapidinho, confia.'], ['Ô Heitor! Tive uma ideia genial no banho.', 'É um botão que faz o relatório, manda e-mail e ainda faz café. Dá pra hoje?']],
    en: [['Heitor, real quick: you know that system? It just needs "one small detail".', 'A detail that changes everything, but it is quick, trust me.'], ['Hey Heitor! I had a brilliant idea in the shower.', 'A button that builds the report, sends the email and makes coffee. Can we have it today?']] },
  planilha: { pt: [['Heitor, a planilha travou de novo. Tô esperando ela "responder" faz 20 minutos.', 'Se eu fechar, perco a aba 32. Se não fechar, perco o dia.'], ['Bom dia! Hoje a planilha só deu #REF! três vezes. Recorde positivo.', 'Mas ainda tem a aba "NÃO MEXER", que alguém mexeu.']],
    en: [['Heitor, the spreadsheet froze again. Waiting for it to "respond" for 20 minutes.', 'If I close it, I lose tab 32. If I do not, I lose the day.'], ['Morning! The spreadsheet only showed #REF! three times today. A positive record.', 'But there is still the "DO NOT TOUCH" tab, which someone touched.']] },
  vale: { pt: [['Adivinha? O vale foi pra máquina de lavar junto com a calça.', 'Agora ele é um confete muito limpinho.'], ['Heitor, fiquei sem almoço porque o vale saiu voando aqui na orla.', 'Uma gaivota levou. Ela almoçou, eu não.']],
    en: [['Guess what? My voucher went into the washing machine with my pants.', 'Now it is very clean confetti.'], ['Heitor, I missed lunch because my voucher flew away on the beach.', 'A seagull took it. She had lunch, I did not.']] },
  motorista: { pt: [['Heitor! Fiz 8 entregas hoje e nenhuma ligação pro escritório.', 'Minha mãe até estranhou, achou que eu tinha sumido.'], ['Opa! Tava sem sinal lá na obra, mas as entregas subiram sozinhas agora.', 'Parece mágica, mas disseram que é "sincronização".']],
    en: [['Heitor! I made 8 deliveries today and zero calls to the office.', 'My mom got worried, she thought I had vanished.'], ['Hey! No signal at the site, but the deliveries just uploaded by themselves.', 'Looks like magic, but they say it is "sync".']] },
  estagiario: { pt: [['Heitor, apaguei uma linha de código e o sistema ficou mais rápido.', 'Era a linha que fazia o sistema funcionar.'], ['Hoje eu aprendi uma coisa: "temporário" em programação dura uns cinco anos.', 'Tem uma gambiarra minha de 2022 que ainda está no ar.']],
    en: [['Heitor, I deleted one line of code and the system got faster.', 'It was the line that made the system work.'], ['Today I learned: "temporary" in programming lasts about five years.', 'I have a 2022 hack that is still live.']] },
  salao: { pt: [['Heitor, hoje o salão está lotado e ninguém marcou dois na mesma cadeira!', 'Tô até estranhando a paz.'], ['Um cliente chegou dizendo "marquei pelo Instagram, pelo WhatsApp e por telefone".', 'Agora ele tem três horários e nenhum cabelo cortado.']],
    en: [['Heitor, the salon is packed today and nobody booked two in one chair!', 'The peace feels strange.'], ['A client showed up saying "I booked on Instagram, WhatsApp and by phone".', 'Now he has three slots and zero haircuts.']] },
  coco: { pt: [['Oi, Heitor! Hoje vendi 40 cocos e escutei o jogo inteiro sem cair.', 'O sinal caiu, mas o app voltou sozinho. Igual meu bumerangue.'], ['Fala, Heitor! Quer coco? Hoje ele vem com trilha sonora: tô ouvindo a rádio.', 'Celular no bolso, tela bloqueada, e o som firme.']],
    en: [['Hi, Heitor! Sold 40 coconuts today and heard the whole match without dropping.', 'The signal dropped, but the app came back by itself. Like my boomerang.'], ['Hey, Heitor! Coconut? Today it comes with a soundtrack: I am on the radio.', 'Phone in my pocket, screen locked, sound steady.']] },
  veterana: { pt: [['Oi! Vim rever a faculdade. Saudade da cantina, não das provas.', 'Sabia que o Heitor também saiu daqui? SI, turma de 2025.'], ['Ei! Tô estudando pra uma prova de banco de dados.', 'O Heitor dizia: "dado bem guardado é problema que não acontece".']],
    en: [['Hi! Came back to visit the college. I miss the cafeteria, not the exams.', 'Did you know Heitor graduated here too? IS, class of 2025.'], ['Hey! Studying for a database exam.', 'Heitor used to say: "well-kept data is a problem that never happens".']] },
};
export const FIM_ALT = {
  chefe: { pt: ['Fechado. Mas se der pra encaixar um botãozinho no meio…', 'Tá bom, primeiro a conversa. Depois o botão. Depois o café.'], en: ['Deal. But if you can sneak in one little button…', 'Fine, conversation first. Then the button. Then coffee.'] },
  planilha: { pt: ['Vou salvar tudo antes que a planilha mude de ideia.', 'Aba 32, você foi uma guerreira.'], en: ['I will save everything before the spreadsheet changes its mind.', 'Tab 32, you were a warrior.'] },
  vale: { pt: ['Vou ali ver se a gaivota devolve meu vale.', 'Crachá no pescoço, fome resolvida!'], en: ['I will go see if the seagull returns my voucher.', 'Badge on, hunger solved!'] },
  motorista: { pt: ['Valeu, Heitor! A próxima obra é longe, mas o app sabe o caminho.', 'Bora! Foto tirada, assinatura colhida, cliente feliz.'], en: ['Thanks, Heitor! The next site is far, but the app knows the way.', 'Let us go! Photo taken, signature collected, happy client.'] },
  estagiario: { pt: ['Vou rodar os testes. Se ficar tudo verde, eu choro.', 'Prometo ler o código antes de colar. A partir de amanhã.'], en: ['Running the tests. If it is all green, I will cry.', 'I promise to read the code before pasting. Starting tomorrow.'] },
  salao: { pt: ['Bora que tem degradê marcado pra daqui a pouco!', 'Agenda cheia e organizada. Que sonho.'], en: ['Gotta go, a fade is booked in a minute!', 'Full and organized schedule. What a dream.'] },
  coco: { pt: ['Volta depois que o coco tá sempre gelado!', 'Leva o coco e a dica: baixa o app da rádio.'], en: ['Come back, the coconut is always cold!', 'Take the coconut and a tip: get the radio app.'] },
  veterana: { pt: ['Vai lá! E não esquece de salvar o trabalho.', 'Se encontrar o Planilhossauro, me chama. Ele caiu na minha prova.'], en: ['Go on! And do not forget to save your work.', 'If you find the Spreadsheetosaur, call me. It was on my exam.'] },
};
export const REVISITA = {
  pt: ['De novo por aqui? Gostei! Bora continuar o papo.', 'Ô, voltou! Ficou alguma dúvida?', 'Olha quem apareceu de novo! Quer saber mais alguma coisa?', 'Você de novo! Já virou freguês da Vila.'],
  en: ['Back again? Nice! Let us keep talking.', 'Oh, you are back! Any questions left?', 'Look who is here again! Want to know more?', 'You again! You are a Village regular now.'],
};
export const EST_ABRE_ALT = {
  escritorio: { pt: [['Bem-vindo ao meu cantinho! É aqui que café vira sistema.', 'Esses cases no mural estão rodando todo dia em empresa de verdade.']], en: [['Welcome to my corner! This is where coffee becomes software.', 'The cases on the board run every day at real companies.']] },
  licencas: { pt: [['Aqui fica o cofre. Nada de chave debaixo do tapete.']], en: [['Here is the vault. No keys under the doormat.']] },
  estoque: { pt: [['Prateleira cheia, coração tranquilo. Esse é o Nexora Estoque.']], en: [['Full shelves, calm heart. This is Nexora Stock.']] },
  gsi: { pt: [['Olha o caminhão da GSI! Esse aí roda a cidade levando refeição pra obra.']], en: [['Look at the GSI truck! It drives around town taking meals to construction sites.']] },
  radio: { pt: [['No ar! Essa é a cabine da rádio, de onde nasceu o Nexora Rádio.']], en: [['On air! This is the radio booth, where Nexora Radio was born.']] },
  agenda: { pt: [['Silêncio, gravando! Brincadeira. Esse é o estúdio do Nexora Agenda.']], en: [['Quiet, recording! Just kidding. This is the Nexora Agenda studio.']] },
  studio: { pt: [['Senta que lá vem o degradê! Aqui é o Nexora Studio.']], en: [['Have a seat, here comes the fade! This is Nexora Studio.']] },
  refeitorio: { pt: [['Hora do almoço! Aqui ninguém precisa de vale de papel.']], en: [['Lunch time! Nobody needs a paper voucher here.']] },
};
// balões extras para cada morador
export const BALOES_EXTRA = {
  prof: { pt: ['Hoje vi um Erro 404 perto do mato. Ou não vi. Ele não foi encontrado.', 'A Tela Azul é lendária. Quem viu, perdeu o trabalho.', 'Nexobola boa é a que acerta no verde.', 'Debug é ciência. E paciência.'], en: ['Saw an Error 404 near the grass. Or not. It was not found.', 'Blue Screen is legendary. Whoever saw it lost their work.', 'A good Nexoball lands on green.'] },
  chefe: { pt: ['Esse prazo é pra ontem, mas sem pressa.', 'Tá vendo esse botão? Quero igual, mas diferente.', 'Manda por e-mail e por WhatsApp e imprime também.', 'Faz um app tipo o Uber, mas pra minha padaria.'], en: ['This deadline is for yesterday, but no rush.', 'See that button? I want the same, but different.', 'Send it by email, WhatsApp and print it too.'] },
  planilha: { pt: ['Quem apagou a coluna B???', 'Salvei como "planilha_nova_final_v3_agora_sim".', 'Minha planilha tem mais abas que meu navegador.', 'PROCV, PROCH, PROCURA AJUDA.'], en: ['Who deleted column B???', 'Saved as "sheet_new_final_v3_for_real".', 'My spreadsheet has more tabs than my browser.'] },
  vale: { pt: ['Crachá não amassa. Já gostei.', 'Será que o RH aceita vale com marca de café?', 'Tô de olho na gaivota.', 'Hoje é dia de feijoada? Diz que sim.'], en: ['Badges do not crumple. Love it.', 'Will HR accept a voucher with a coffee stain?', 'Keeping an eye on that seagull.'] },
  motorista: { pt: ['Rota pronta, café no copo, bora!', 'Obra no fim do mundo? O GPS acha.', 'A assinatura do cliente parece um eletrocardiograma.', 'Entrega com foto: sem "não chegou nada aqui".'], en: ['Route ready, coffee in hand, let us go!', 'Site at the end of the world? The GPS finds it.', 'The client signature looks like an EKG.'] },
  estagiario: { pt: ['Primeiro dia e já derrubei o servidor de teste. Ainda bem que era de teste.', 'Teste passou! Acho que quebrei o teste.', 'Ctrl+Z é meu melhor amigo.', 'Meu código tem comentário: "não sei, mas funciona".'], en: ['First day and I already crashed the test server. Good thing it was a test.', 'Test passed! I think I broke the test.', 'Ctrl+Z is my best friend.'] },
  salao: { pt: ['Cliente pediu corte "do jogador". Qual jogador?', 'Agenda cheia, celular em paz.', 'Hoje tem tatuagem de âncora. Clássico.', 'Fila zero, café quente.'], en: ['Client asked for "the footballer cut". Which footballer?', 'Full schedule, quiet phone.', 'Anchor tattoo today. A classic.'] },
  coco: { pt: ['Coco com canudo de papel. Sustentável e molenga.', 'O sinal foi dar um mergulho e já voltou.', 'Gol! Escutei pelo app, com o celular no bolso.', 'Calor de Aracaju: o coco agradece.'], en: ['Coconut with a paper straw. Sustainable and soggy.', 'The signal went for a swim and came back.', 'Goal! Heard it on the app, phone in my pocket.'] },
  veterana: { pt: ['Fiz backup do backup do TCC.', 'Professor disse: "é só um projetinho". Nunca é.', 'Banco de dados sem chave primária é festa sem lista de convidados.', 'Estágio, TCC e café. Nessa ordem.'], en: ['I backed up my thesis backup.', 'Professor said "it is just a small project". It never is.', 'A database without a primary key is a party without a guest list.'] },
};
// época de festas
export const BALOES_FESTA = {
  pt: ['Natal em Aracaju: 31 graus e neve de mentirinha.', 'Amigo secreto da firma: ganhei uma planilha.', 'Meta pra o ano novo: parar de usar planilha. De novo.', 'Panetone ou chocotone? Os dois, é Natal.', 'Já pulei sete ondas. A oitava era o sinal da internet.', 'Feliz Natal! Que seu deploy de fim de ano seja tranquilo.', 'Ano novo, sistema novo, vale de papel nunca mais!', 'Papai Noel usa GPS? Diz que o trenó é da GSI.'],
  en: ['Christmas in Aracaju: 31 °C and pretend snow.', 'Office secret Santa: I got a spreadsheet.', 'New year goal: stop using spreadsheets. Again.', 'Panettone or chocottone? Both, it is Christmas.', 'Merry Christmas! May your end-of-year deploy be calm.', 'New year, new system, no more paper vouchers!'],
};

// ---------- novos moradores: Dona Memorando, Seu Chamado, a padaria e a faculdade ----------
Object.assign(CONV_NPC, {
  memorando: {
    pt: { abre: ['Bom dia! Vim protocolar um memorando. Trouxe o carimbo, a almofada e três vias.', 'A última via sumiu em 2019. Até hoje ninguém sabe se foi aprovado.'],
      ops: [
        { r: 'Por que some tanto papel?', f: ['Passa de mesa em mesa. Cada um põe numa pilha diferente.', '@E ninguém sabe em que etapa ele parou, nem qual é o número certo.'] },
        { r: 'Como ficaria no sistema?', f: ['@O Heitor fez um fluxo de memorandos no Google Workspace, na TV Atalaia.', '@O número sai num clique, cada etapa aprova na sua vez e o memorando fica arquivado no Drive.', 'Sem carimbo?', '@Sem carimbo. Mas pode guardar ele de lembrança.'] },
        { r: 'Mas e quem gosta de papel?', f: ['Eu gosto do cheirinho de papel novo…', '@Pode imprimir quando quiser. A diferença é que o original não se perde mais.'] },
      ], fim: 'Vou aposentar o carimbo. Ele merece descanso.' },
    en: { abre: ['Good morning! I came to file a memo. I brought the stamp, the ink pad and three copies.', 'The last copy vanished in 2019. Nobody knows if it was ever approved.'],
      ops: [
        { r: 'Why does paper vanish so much?', f: ['It goes desk to desk. Everyone puts it in a different pile.', '@And nobody knows which step it stopped at, or what the right number is.'] },
        { r: 'How would it work in a system?', f: ['@Heitor built a memo workflow on Google Workspace at TV Atalaia.', '@The number comes in one click, each step approves in turn and the memo is filed in Drive.', 'No stamp?', '@No stamp. But you can keep it as a souvenir.'] },
        { r: 'What about people who love paper?', f: ['I love the smell of new paper…', '@Print it whenever you want. The difference is that the original never gets lost.'] },
      ], fim: 'I will retire the stamp. It deserves a rest.' },
  },
  chamado: {
    pt: { abre: ['Opa! Abri um chamado porque o mouse está sem pilha.', 'E outro porque abri o primeiro sem querer. E um terceiro pra cancelar o segundo.'],
      ops: [
        { r: 'O que é um chamado?', f: ['É o pedido de ajuda pro TI. Fica tudo registrado no GLPI.', '@E o problema é quando o e-mail do chamado chega todo feio e ninguém entende o que fazer.'] },
        { r: 'O que o Heitor mudou?', f: ['@Na TV Atalaia ele redesenhou os e-mails do GLPI: sete modelos com a marca da empresa.', '@Cada e-mail tem um botão só, com a próxima ação. A pessoa bate o olho e sabe o que fazer.'] },
        { r: 'E deu certo?', f: ['Agora eu leio o e-mail inteiro. Antes eu só via "Ticket #48213" e entrava em pânico.', '@Esse é o ponto: informação clara poupa ligação, retrabalho e pânico.'] },
      ], fim: 'Vou fechar meus três chamados. E abrir um pra agradecer.' },
    en: { abre: ['Hey! I opened a ticket because my mouse ran out of battery.', 'And another because I opened the first by accident. And a third to cancel the second.'],
      ops: [
        { r: 'What is a ticket?', f: ['It is the help request to IT. Everything is logged in GLPI.', '@The problem is when the ticket email arrives ugly and nobody knows what to do.'] },
        { r: 'What did Heitor change?', f: ['@At TV Atalaia he redesigned the GLPI emails: seven templates with the company brand.', '@Each email has a single button with the next action. One look and you know what to do.'] },
        { r: 'Did it work?', f: ['Now I read the whole email. I used to see "Ticket #48213" and panic.', '@That is the point: clear information saves calls, rework and panic.'] },
      ], fim: 'I will close my three tickets. And open one to say thanks.' },
  },
  padeiro: {
    pt: { abre: ['Bem-vindo à Pão de Bit! Pão quentinho, café passado e Wi-Fi de graça.', 'A senha do Wi-Fi é "paocomovo". Tudo minúsculo.'],
      ops: [
        { r: 'Qual o maior problema aqui?', f: ['Sete da manhã a fila vai até a calçada. Um pede pão, outro café, outro bolo…', 'Se eu erro um pedido, o cliente reclama e a fila para.', '@Pedido anotado certo é metade do atendimento. Bora treinar no balcão?'] },
        { r: 'Por que "Pão de Bit"?', f: ['Meu filho é programador. Ele disse que pão bom é 100% bit… quer dizer, bom.', '@Acho que ele quis dizer "byte". Mas "Pão de Byte" soa estranho mesmo.'] },
      ], fim: 'Volta amanhã que tem pão de queijo saindo às seis!' },
    en: { abre: ['Welcome to Pão de Bit! Warm bread, fresh coffee and free Wi-Fi.', 'The Wi-Fi password is "breadwithegg". All lowercase.'],
      ops: [
        { r: 'What is the biggest problem here?', f: ['At 7 am the line goes out the door. One wants bread, another coffee, another cake…', 'If I get an order wrong, the client complains and the line stops.', '@A correct order is half the service. Want to practice at the counter?'] },
        { r: 'Why "Pão de Bit"?', f: ['My son is a programmer. He said good bread is 100% bit… I mean, good.', '@I think he meant "byte". But "Bread of Byte" does sound odd.'] },
      ], fim: 'Come back tomorrow, cheese bread comes out at six!' },
  },
  freguesa: {
    pt: { abre: ['Todo dia eu peço a mesma coisa: pão na chapa e café com leite.', 'E todo dia vem errado. Hoje veio bolo. Nem reclamei, tava bom.'],
      ops: [
        { r: 'Isso acontece muito?', f: ['A fila é grande e o pedido é gritado. Aí vira telefone sem fio.', '@Com o pedido registrado, ninguém precisa adivinhar. É a mesma lógica dos pedidos da GSI.'] },
      ], fim: 'Se vier certo amanhã, eu desconfio.' },
    en: { abre: ['Every day I order the same: toasted bread and coffee with milk.', 'And every day it comes wrong. Today I got cake. I did not complain, it was good.'],
      ops: [
        { r: 'Does that happen a lot?', f: ['The line is long and orders are shouted. It turns into a game of telephone.', '@With the order recorded, nobody has to guess. Same logic as the GSI orders.'] },
      ], fim: 'If it comes right tomorrow, I will get suspicious.' },
  },
  professora: {
    pt: { abre: ['Bem-vindo à sala de Sistemas de Informação! Hoje a aula é sobre processos.', 'Antes de escrever uma linha de código, a gente desenha o passo a passo.'],
      ops: [
        { r: 'Por que o processo vem antes?', f: ['Porque sistema que automatiza bagunça só faz bagunça mais rápido.', '@Exatamente. Primeiro eu entendo a rotina com quem vive ela. Depois desenho, construo e testo.'] },
        { r: 'O Heitor foi aluno daqui?', f: ['Turma de 2025. A foto está no mural da parede, ó.', 'Hoje ele escreve teste automatizado pra tudo que pode dar errado.'] },
      ], fim: 'Agora vai pro quadro e me monta um processo na ordem certa!' },
    en: { abre: ['Welcome to the Information Systems room! Today the class is about processes.', 'Before writing a single line of code, we draw the step by step.'],
      ops: [
        { r: 'Why does process come first?', f: ['Because a system that automates a mess just makes a faster mess.', '@Exactly. First I understand the routine with the people who live it. Then I design, build and test.'] },
        { r: 'Was Heitor a student here?', f: ['Class of 2025. The photo is on the wall board, look.', 'Now he writes automated tests for everything that can go wrong.'] },
      ], fim: 'Now go to the board and build a process in the right order!' },
  },
  calouro: {
    pt: { abre: ['Primeiro semestre! Já instalei 14 linguagens de programação e não sei usar nenhuma.', 'Quanto tempo leva pra virar dev?'],
      ops: [
        { r: 'Dica pra quem está começando?', f: ['@Escolha um problema de verdade e resolva. Pode ser o da padaria aqui do lado.', '@Você aprende mais terminando um projeto pequeno que começando dez grandes.'] },
        { r: 'O Heitor começou como?', f: ['Dizem que foi no suporte técnico e redes, antes até da faculdade.', '@Foi. Atender cliente com problema ensina a pensar no que importa pra ele, não só no código.'] },
      ], fim: 'Vou desinstalar 13 linguagens. Começo amanhã.' },
    en: { abre: ['First semester! I installed 14 programming languages and I cannot use any of them.', 'How long does it take to become a dev?'],
      ops: [
        { r: 'Tips for beginners?', f: ['@Pick a real problem and solve it. It can be the bakery next door.', '@You learn more finishing one small project than starting ten big ones.'] },
        { r: 'How did Heitor start?', f: ['They say in tech support and networks, even before college.', '@That is right. Serving clients with problems teaches you to focus on what matters to them, not just the code.'] },
      ], fim: 'I will uninstall 13 languages. Starting tomorrow.' },
  },
});
Object.assign(PIADAS, {
  memorando: { pt: { r: '😂 Mito ou verdade?', f: ['Documento só vale se tiver carimbo!', '@O carimbo é bonito, mas quem garante é o registro: quem aprovou, quando e em que etapa.', 'Então meu carimbo de patinho não tem valor legal?', '@Valor sentimental. E isso ninguém tira.'] }, en: { r: '😂 Myth or truth?', f: ['A document only counts if it is stamped!', '@Stamps are nice, but the record is what counts: who approved, when and at which step.', 'So my duck stamp has no legal value?', '@Sentimental value. Nobody can take that away.'] } },
  chamado: { pt: { r: '😂 Mito ou verdade?', f: ['Desligar e ligar de novo resolve tudo.', '@Resolve muita coisa, é verdade. Mas abre o chamado mesmo assim, que aí o TI descobre por que travou.', 'Eu desliguei o roteador da firma inteira. Resolveu meu problema e criou o de todo mundo.'] }, en: { r: '😂 Myth or truth?', f: ['Turning it off and on again fixes everything.', '@It fixes a lot, true. But open the ticket anyway so IT learns why it froze.', 'I turned off the whole office router. Fixed my problem and created everyone else\'s.'] } },
  padeiro: { pt: { r: '😂 Mito ou verdade?', f: ['Padaria não precisa de sistema, é só pão!', '@São 400 pães por manhã, três fornadas e fiado na caderneta. Isso é logística!', 'Falando em fiado… o Seu Botãozinho me deve desde março.'] }, en: { r: '😂 Myth or truth?', f: ['A bakery does not need a system, it is just bread!', '@400 loaves a morning, three batches and a tab notebook. That is logistics!', 'Speaking of tabs… Mr. Little Button owes me since March.'] } },
  professora: { pt: { r: '😂 Mito ou verdade?', f: ['Quem é bom em matemática vira bom programador.', '@Ajuda, mas o principal é saber quebrar um problema grande em passos pequenos.', 'E ter paciência com ponto e vírgula. Muita paciência.'] }, en: { r: '😂 Myth or truth?', f: ['People good at math become good programmers.', '@It helps, but the key is breaking a big problem into small steps.', 'And patience with semicolons. Lots of patience.'] } },
  calouro: { pt: { r: '😂 Mito ou verdade?', f: ['Programador trabalha de pijama o dia todo.', '@Às vezes. Mas reunião com cliente pede pelo menos a camisa de botão.', 'Camisa em cima, pijama embaixo. Entendi o esquema.'] }, en: { r: '😂 Myth or truth?', f: ['Programmers work in pajamas all day.', '@Sometimes. But client meetings call for at least a button shirt.', 'Shirt on top, pajamas below. Got it.'] } },
});
Object.assign(BALOES, {
  memorando: { pt: ['Três vias, dois carimbos e uma oração.', 'Memorando nº 047/2019… alguém viu?', 'Aprovado? Reprovado? Perdido?'], en: ['Three copies, two stamps and a prayer.', 'Memo no. 047/2019… anyone seen it?', 'Approved? Rejected? Lost?'] },
  chamado: { pt: ['Chamado aberto: o café acabou.', 'Já tentou desligar e ligar?', 'Ticket #48213: prioridade "pra ontem".'], en: ['Ticket opened: coffee ran out.', 'Have you tried turning it off and on?', 'Ticket #48213: priority "yesterday".'] },
});
Object.assign(BALOES_EXTRA, {
  memorando: { pt: ['Meu carimbo tem nome: Carimbildo.', 'Arquivo morto? Mortinho de saudade.', 'Fluxo no Drive e eu aqui com a almofada de tinta.'], en: ['My stamp has a name: Stampy.', 'Dead archive? Dead of nostalgia.'] },
  chamado: { pt: ['Abri chamado pra pedir pra abrir chamado.', 'O e-mail novo do GLPI tem botão! Cliquei três vezes.', 'Prioridade alta: o mouse tá lento.'], en: ['Opened a ticket to ask how to open tickets.', 'The new GLPI email has a button! I clicked it three times.'] },
});

// ---------- "explica pra minha mãe": cada sistema em 3 frases, sem termo técnico ----------
export const EXPLICA = {
  escritorio: { pt: ['Sabe quando a empresa faz tudo no papel, na planilha e no "me manda no zap"?', 'O Heitor transforma isso num programa feito sob medida, que todo mundo usa no computador ou no celular.', 'Aí ninguém perde informação e o trabalho anda mais rápido.'], en: ['You know when a business runs on paper, spreadsheets and "text me"?', 'Heitor turns that into a custom program everyone uses on a computer or phone.', 'So nobody loses information and work moves faster.'] },
  licencas: { pt: ['É como a chave da casa, só que de um programa.', 'Quem pagou recebe uma chave que só funciona com ele. Chave falsa não abre.', 'E o Heitor consegue pausar ou liberar o acesso de longe, num clique.'], en: ['It is like a house key, but for a program.', 'Whoever pays gets a key that only works for them. A fake key does not open it.', 'And Heitor can pause or release access remotely, in one click.'] },
  estoque: { pt: ['É um caderno de estoque que faz as contas sozinho.', 'Quando algo está acabando, ele avisa antes de faltar e diz quanto comprar.', 'E quando chega mercadoria, ele lê a nota e anota tudo, sem ninguém digitar.'], en: ['It is a stock notebook that does the math by itself.', 'When something is running low, it warns before it runs out and says how much to buy.', 'When goods arrive, it reads the invoice and writes everything down, no typing.'] },
  gsi: { pt: ['A GSI leva comida para quem trabalha em obra.', 'O programa diz ao motorista o caminho, e na entrega ele tira foto e o cliente assina no celular.', 'Assim o escritório sabe na hora o que foi entregue, mesmo se a obra não tiver internet.'], en: ['GSI brings meals to construction workers.', 'The program shows the driver the way, and at delivery he takes a photo and the client signs on the phone.', 'So the office knows right away what was delivered, even if the site has no internet.'] },
  radio: { pt: ['É o rádio dentro do celular, com a cara da sua emissora.', 'Pode bloquear a tela e guardar no bolso que continua tocando.', 'Se a internet cair um pouquinho, ele volta sozinho.'], en: ['It is the radio inside your phone, with your station look.', 'Lock the screen and pocket it, it keeps playing.', 'If the internet drops for a moment, it comes back by itself.'] },
  agenda: { pt: ['É a agenda da equipe da TV, num lugar só.', 'O programa não deixa marcar a mesma pessoa em dois lugares na mesma hora.', 'E mostra numa TV do corredor quem está gravando agora.'], en: ['It is the TV crew calendar, all in one place.', 'The program will not book the same person in two places at once.', 'And it shows on a hallway TV who is recording right now.'] },
  studio: { pt: ['É o caderno de horários do salão, só que na internet.', 'O cliente escolhe o horário sozinho, pelo celular, e só aparece horário vago.', 'A dona do salão vê a agenda de todo mundo e as contas do mês.'], en: ['It is the salon appointment book, but online.', 'Clients pick their time on the phone, and only free times show up.', 'The owner sees everyone\'s schedule and the month\'s numbers.'] },
  refeitorio: { pt: ['Em vez de vale de papel, o funcionário passa o crachá.', 'A máquina confere se ele já almoçou e imprime o ticket.', 'No fim do mês, a conta de quanto cada setor comeu já está pronta.'], en: ['Instead of a paper voucher, the employee taps a badge.', 'The machine checks if they already ate and prints the ticket.', 'At month end, the count of what each department ate is ready.'] },
};
// "antes e depois" de cada estação
export const ANTES = {
  estoque: { pt: ['Antes: planilha de 47 abas, contagem no olho e item faltando sem ninguém perceber.', 'Depois: o sistema avisa no estoque mínimo e a nota entra pelo XML.'], en: ['Before: a 47-tab spreadsheet, eyeball counts and items running out unnoticed.', 'After: the system warns at minimum stock and invoices come in via XML.'] },
  refeitorio: { pt: ['Antes: vale de papel, fila parada e o RH contando papelzinho no fim do mês.', 'Depois: crachá no terminal, ticket na hora e fechamento pronto por setor.'], en: ['Before: paper vouchers, a stuck line and HR counting slips at month end.', 'After: badge at the kiosk, instant ticket and closing ready by department.'] },
  agenda: { pt: ['Antes: escala em planilha e mensagem, gente escalada em dois lugares.', 'Depois: uma agenda só, que não deixa escalar quem está ocupado.'], en: ['Before: schedules in spreadsheets and chats, people booked twice.', 'After: one calendar that will not book someone who is busy.'] },
  studio: { pt: ['Antes: caderno, WhatsApp às onze da noite e dois clientes na mesma cadeira.', 'Depois: o cliente agenda sozinho e só vê horário vago.'], en: ['Before: a notebook, WhatsApp at 11 pm and two clients in one chair.', 'After: clients book by themselves and only see free slots.'] },
  gsi: { pt: ['Antes: ligação pro escritório a cada entrega e entrega perdida sem sinal.', 'Depois: rota no GPS, foto e assinatura, e tudo sobe sozinho quando volta o sinal.'], en: ['Before: a call to the office for every delivery, lost deliveries without signal.', 'After: GPS route, photo and signature, and it all uploads when the signal is back.'] },
  radio: { pt: ['Antes: ouvinte que bloqueava a tela perdia o som, e a rádio caía com o sinal.', 'Depois: toca com a tela bloqueada e reconecta sozinho.'], en: ['Before: locking the screen killed the sound, and the radio dropped with the signal.', 'After: it plays with the screen locked and reconnects by itself.'] },
  licencas: { pt: ['Antes: sistema copiado de cliente pra cliente, sem controle de quem usa.', 'Depois: cada cliente tem uma chave assinada, que dá pra pausar num clique.'], en: ['Before: systems copied client to client, no control over who uses them.', 'After: each client has a signed key that can be paused in one click.'] },
  escritorio: { pt: ['Antes: tudo no papel, na planilha e no "me manda no zap".', 'Depois: sistemas sob medida, testados e no ar todo dia.'], en: ['Before: everything on paper, spreadsheets and "text me".', 'After: custom systems, tested and live every day.'] },
};

// ---------- TV da Orla e canteiro de obras ----------
Object.assign(CONV_NPC, {
  apresentadora: {
    pt: { abre: ['Boa noite! Faltam 3 minutos pro jornal e o cinegrafista sumiu.', 'Ah, não: ele estava escalado em duas gravações ao mesmo tempo. De novo.'],
      ops: [
        { r: 'Por que isso acontece?', f: ['A escala era numa planilha e em grupo de mensagem. Cada um marcava de um jeito.', '@E ninguém via que a mesma pessoa estava em dois lugares na mesma hora.'] },
        { r: 'Como o Heitor resolveu?', f: ['@Com o Nexora Agenda: uma escala só, e o sistema não deixa escalar quem já está ocupado.', '@E o quadro do dia fica numa TV do corredor, com a luz de "no ar" acesa durante a gravação.'] },
      ], fim: 'Entrando ao vivo em 3, 2…' },
    en: { abre: ['Good evening! Three minutes to the news and the cameraman is missing.', 'Oh no: he was booked on two shoots at the same time. Again.'],
      ops: [
        { r: 'Why does that happen?', f: ['The schedule lived in a spreadsheet and a chat group. Everyone marked it differently.', '@And nobody saw the same person was in two places at once.'] },
        { r: 'How did Heitor fix it?', f: ['@With Nexora Agenda: one schedule, and the system will not book someone who is busy.', '@And the day board sits on a hallway TV, with the "on air" light during shoots.'] },
      ], fim: 'Going live in 3, 2…' },
  },
  cinegrafista: {
    pt: { abre: ['E aí! Hoje já gravei uma entrevista, um jogo e um show na orla.', 'Pelo menos agora não estou escalado nos três ao mesmo tempo.'],
      ops: [
        { r: 'E as horas extras?', f: ['Antes eu anotava num caderninho e torcia pra ninguém perder.', '@No Nexora Agenda as horas de cada pessoa saem prontas em Excel e CSV, pro fechamento.'] },
      ], fim: 'Bora que a luz do "no ar" acendeu!' },
    en: { abre: ['Hey! Today I shot an interview, a match and a beach concert.', 'At least now I am not booked on all three at once.'],
      ops: [
        { r: 'What about overtime?', f: ['I used to write it in a notebook and hope nobody lost it.', '@In Nexora Agenda each person\'s hours come out ready in Excel and CSV for payroll.'] },
      ], fim: 'Gotta go, the "on air" light is on!' },
  },
  mestre: {
    pt: { abre: ['Opa! Aqui são 40 trabalhadores e o almoço chega às onze em ponto.', 'Quem traz é a GSI. Comida boa e caminhão pontual.'],
      ops: [
        { r: 'Como você sabe que chegou tudo?', f: ['O motorista entrega, tira foto e eu assino no celular dele.', '@E o escritório da GSI vê na hora, mesmo que aqui no canteiro não tenha sinal nenhum.'] },
        { r: 'E se faltar marmita?', f: ['Já aconteceu de vir a menos, antes. Era um telefonema atrás do outro.', '@Com o pedido registrado e a entrega com foto, fica claro o que saiu e o que chegou.'] },
      ], fim: 'Meio-dia é sagrado. Bora almoçar!' },
    en: { abre: ['Hey! 40 workers here and lunch arrives at 11 sharp.', 'GSI brings it. Good food and a punctual truck.'],
      ops: [
        { r: 'How do you know everything arrived?', f: ['The driver delivers, takes a photo and I sign on his phone.', '@And the GSI office sees it right away, even with no signal here at the site.'] },
        { r: 'What if meals are missing?', f: ['It used to happen. Call after call.', '@With the order recorded and a photo of the delivery, it is clear what left and what arrived.'] },
      ], fim: 'Noon is sacred. Lunch time!' },
  },
  pedreiro: {
    pt: { abre: ['Faltou cimento de novo! A planilha do almoxarifado jurava que tinha 30 sacos.', 'Achei três. E um gato dormindo em cima.'],
      ops: [
        { r: 'Por que a conta não bate?', f: ['Um tira e não anota, outro anota na aba errada.', '@Por isso o Nexora Estoque avisa no mínimo e registra cada entrada e saída no sistema.'] },
      ], fim: 'Vou ali pedir cimento. E tirar o gato do saco.' },
    en: { abre: ['Out of cement again! The storeroom spreadsheet swore we had 30 bags.', 'I found three. And a cat sleeping on top.'],
      ops: [
        { r: 'Why do the numbers not match?', f: ['One takes it and does not write it down, another writes on the wrong tab.', '@That is why Nexora Stock warns at the minimum and records every entry and exit in the system.'] },
      ], fim: 'I will go order cement. And get the cat off the bag.' },
  },
});
Object.assign(PIADAS, {
  apresentadora: { pt: { r: '😂 Mito ou verdade?', f: ['A apresentadora usa roupa social só da cintura pra cima.', 'Verdade. Hoje tô de chinelo.', '@E a câmera nunca vai saber.'] }, en: { r: '😂 Myth or truth?', f: ['Anchors only dress formally from the waist up.', 'True. I am wearing flip-flops today.', '@And the camera will never know.'] } },
  mestre: { pt: { r: '😂 Mito ou verdade?', f: ['Obra sempre atrasa.', '@Atrasa mais quando a informação atrasa. Material e comida no horário ajudam muito.', 'E chuva em Aracaju. Contra a chuva nem sistema dá jeito.'] }, en: { r: '😂 Myth or truth?', f: ['Construction is always late.', '@It is later when information is late. Materials and meals on time help a lot.', 'And rain in Aracaju. No system beats the rain.'] } },
});
Object.assign(BALOES, {
  apresentadora: { pt: ['Boa noite, Aracaju!', 'Volta já, depois do intervalo.', 'Teleprompter travou. Improvisa!'], en: ['Good evening, Aracaju!', 'Back after the break.', 'The teleprompter froze. Improvise!'] },
  cinegrafista: { pt: ['Gravando! Ninguém passa na frente.', 'Bateria em 2%. Clássico.'], en: ['Recording! Nobody walk in front.', 'Battery at 2%. Classic.'] },
  mestre: { pt: ['Capacete na cabeça, pessoal!', 'Onze horas: chegou a marmita!'], en: ['Helmets on, people!', 'Eleven o\'clock: lunch is here!'] },
  pedreiro: { pt: ['Esse prumo tá torto ou sou eu?', 'Cadê o cimento?!'], en: ['Is this plumb line crooked or is it me?', 'Where is the cement?!'] },
});

// ---------- orla e prédios por segmento: pescador, barbearia & tattoo, mercadinho e rádio ----------
Object.assign(CONV_NPC, {
  pescador: {
    pt: { abre: ['Bom dia! Aqui no píer eu não pesco peixe, não. Pesco problema de empresa.', 'Ontem fisguei uma planilha de 47 abas. Devolvi pro mar, coitada.'],
      ops: [
        { r: 'Como assim, pescar problema?', f: ['Cada problema que nada por aqui tem um sistema que resolve.', '@Planilha de estoque vira Nexora Estoque. Agenda no caderno vira Nexora Studio. Lista de papel do refeitório vira Nexora Refeitório.'] },
        { r: 'Tem dica de pescador?', f: ['Problema que fica no fundo é o mais escondido, e vale mais.', '@E cuidado com a água-viva: é aquela solução rápida que queima depois.'] },
      ], fim: 'Pega a vara e vem pro píer!' },
    en: { abre: ['Morning! On this pier I do not catch fish. I catch business problems.', 'Yesterday I hooked a 47-tab spreadsheet. Threw it back, poor thing.'],
      ops: [
        { r: 'Catch problems?', f: ['Every problem swimming here has a system that solves it.', '@A stock spreadsheet becomes Nexora Stock. A booking notebook becomes Nexora Studio. A paper canteen list becomes Nexora Canteen.'] },
        { r: 'Any fishing tip?', f: ['Problems deep down are the most hidden ones, and worth more.', '@And watch the jellyfish: that quick fix that burns you later.'] },
      ], fim: 'Grab the rod and come to the pier!' },
  },
  barbeiro: {
    pt: { abre: ['Fala, chefe! Senta aí. Quer dizer… você marcou horário?', 'Porque eu tenho três clientes dizendo que marcaram às 15h. Pelo WhatsApp. Comigo.'],
      ops: [
        { r: 'Como resolve isso?', f: ['Antes era caderno e mensagem. Um apagava o outro.', '@Com a Nexora Studio o cliente escolhe o horário livre no site da barbearia, sem criar conta, e o sistema nunca deixa dois no mesmo horário.', '@Ele ainda recebe um link pra ver, remarcar ou cancelar dentro do prazo que eu defino.'] },
        { r: 'E o dinheiro do mês?', f: ['@No sistema tem receitas e despesas por categoria e forma de pagamento, os serviços que mais vendem e o faturamento por período.', 'Descobri que vendo mais pomada do que corte. Tô repensando a vida.'] },
      ], fim: 'Próximo! Com horário marcado, de preferência.' },
    en: { abre: ['Hey boss! Have a seat. Wait… did you book?', 'Because three clients say they booked 3 pm. On WhatsApp. With me.'],
      ops: [
        { r: 'How do you fix that?', f: ['It used to be a notebook and messages. One erased the other.', '@With Nexora Studio clients pick a free slot on the barbershop site, no account needed, and the system never books two people at once.', '@They also get a link to view, reschedule or cancel within the deadline I set.'] },
        { r: 'What about monthly money?', f: ['@The system has income and expenses by category and payment method, best-selling services and revenue by period.', 'Turns out I sell more pomade than haircuts. Rethinking life.'] },
      ], fim: 'Next! With a booking, preferably.' },
  },
  tatuadora: {
    pt: { abre: ['Oi! Tô desenhando uma carpa japonesa. Sessão de cinco horas.', 'Se eu errar a agenda, o próximo cliente espera de pé até meia-noite.'],
      ops: [
        { r: 'Como organiza sessão longa?', f: ['@Na Nexora Studio cada serviço tem duração e intervalo, e cada profissional tem os próprios horários na semana.', '@A ficha do cliente guarda o histórico e as anotações, tipo a pele, a referência e o que foi feito.'] },
        { r: 'E as fotos dos trabalhos?', f: ['@O site do estúdio mostra as fotos, os serviços e os preços. As fotos sobem sem os dados de localização do celular.', '@E o cliente pode exportar os dados ou excluir a conta quando quiser. É a LGPD.'] },
      ], fim: 'Volta quando decidir o desenho. Sem pressa.' },
    en: { abre: ['Hi! I am drawing a koi fish. Five-hour session.', 'If I mess up the schedule, the next client waits standing until midnight.'],
      ops: [
        { r: 'How do you plan long sessions?', f: ['@In Nexora Studio every service has a duration and a gap, and each artist has their own weekly hours.', '@The client record keeps history and notes, like skin, reference and what was done.'] },
        { r: 'And photos of your work?', f: ['@The studio site shows photos, services and prices. Photos upload without the phone location data.', '@And clients can export their data or delete their account any time. That is privacy law.'] },
      ], fim: 'Come back when you pick the design. No rush.' },
  },
  dono: {
    pt: { abre: ['Seja bem-vindo ao Mercadinho da Orla! Tem de tudo.', 'Quer dizer, o sistema antigo diz que tem 20 caixas de leite. A prateleira discorda.'],
      ops: [
        { r: 'Por que some mercadoria?', f: ['Um tira da prateleira e não anota, outro anota duas vezes.', '@No Nexora Estoque cada entrada e saída fica registrada com o nome de quem fez, e nada é apagado: correção entra como ajuste.'] },
        { r: 'E na hora de comprar?', f: ['Eu comprava no chute. Às vezes faltava, às vezes sobrava.', '@O sistema calcula quanto comprar pelo consumo recente e pelo prazo do fornecedor, e já monta um pedido por fornecedor.', '@E a nota fiscal entra pelo XML: confere os itens e confirma.'] },
      ], fim: 'Leva um coco? Esse eu tenho certeza que tem.' },
    en: { abre: ['Welcome to the Beach Market! We have everything.', 'Well, the old system says 20 boxes of milk. The shelf disagrees.'],
      ops: [
        { r: 'Why do goods vanish?', f: ['One takes from the shelf and does not write it, another writes it twice.', '@In Nexora Stock every entry and exit is recorded with who did it, and nothing is deleted: corrections go in as adjustments.'] },
        { r: 'And when buying?', f: ['I used to guess. Sometimes short, sometimes too much.', '@The system works out how much to buy from recent use and the supplier lead time, and builds one order per supplier.', '@And invoices come in through the XML file: check the items and confirm.'] },
      ], fim: 'Want a coconut? Those I am sure we have.' },
  },
  repositor: {
    pt: { abre: ['Acabei de jogar fora 30 iogurtes vencidos. Estavam lá atrás, escondidos.', 'O da frente vencia mês que vem. Claro.'],
      ops: [
        { r: 'Como evitar isso?', f: ['@No Nexora Estoque o saldo é por lote. A saída usa primeiro o que vence antes, e o sistema avisa o que está perto de vencer.', '@E dá pra imprimir etiqueta com código de barras pra prateleira e usar o leitor na saída.'] },
      ], fim: 'Vou ali reorganizar a gôndola. Pela validade, dessa vez.' },
    en: { abre: ['I just threw away 30 expired yogurts. Hidden at the back.', 'The front one expires next month. Of course.'],
      ops: [
        { r: 'How do you avoid that?', f: ['@In Nexora Stock the balance is per batch. Exits use what expires first, and the system warns what is about to expire.', '@And you can print barcode labels for the shelf and use the scanner on the way out.'] },
      ], fim: 'Off to reorganize the shelf. By expiry date this time.' },
  },
  locutor: {
    pt: { abre: ['Alô, alô, ouvinte da Maré FM! Noventa e oito vírgula sete!', 'Fora do ar eu falo normal. Só que não.'],
      ops: [
        { r: 'O app da rádio é bom?', f: ['O antigo parava quando o celular bloqueava a tela. O ouvinte reclamava ao vivo.', '@O Nexora Rádio toca com a tela bloqueada, tem controle na notificação e no fone, e volta a tocar sozinho quando a internet volta.', '@E mostra a música que está tocando agora, com a capa do álbum.'] },
        { r: 'Dá pra ter várias rádios?', f: ['@Dá: várias rádios num app só, com a marca, as cores e a logo da emissora, publicado na Play Store e na App Store.', '@E o endereço da transmissão muda num arquivo, sem precisar publicar versão nova.'] },
      ], fim: 'Fica com a gente que depois do intervalo tem mais!' },
    en: { abre: ['Hello, hello, Maré FM listener! Ninety-eight point seven!', 'Off air I talk normally. Not really.'],
      ops: [
        { r: 'Is the radio app good?', f: ['The old one stopped when the phone locked. Listeners complained live.', '@Nexora Radio plays with the screen locked, has controls in the notification and headphones, and resumes when the internet is back.', '@And it shows the song playing now, with the album cover.'] },
        { r: 'Several stations?', f: ['@Yes: several stations in one app, with the station brand, colors and logo, published on Play Store and App Store.', '@And the stream address changes in a file, no new release needed.'] },
      ], fim: 'Stay with us, more after the break!' },
  },
  ouvinte: {
    pt: { abre: ['Eu escuto a Maré FM no ônibus, no trabalho e dormindo.', 'Dormindo porque o app tem timer pra desligar sozinho. Senão eu gastava o plano todo.'],
      ops: [
        { r: 'E quem não enxerga bem?', f: ['@O app funciona com TalkBack e VoiceOver, avisa por voz quando a música muda e aceita fonte ampliada até 200% sem quebrar a tela.'] },
      ], fim: 'Vou ligar pra pedir uma música. Linha ocupada desde 2003.' },
    en: { abre: ['I listen to Maré FM on the bus, at work and asleep.', 'Asleep because the app has a sleep timer. Otherwise I would burn my data plan.'],
      ops: [
        { r: 'What about people who cannot see well?', f: ['@The app works with TalkBack and VoiceOver, announces when the song changes and supports text up to 200% without breaking.'] },
      ], fim: 'I will call to request a song. Line busy since 2003.' },
  },
});
Object.assign(PIADAS, {
  barbeiro: { pt: { r: '😂 Mito ou verdade?', f: ['Barbeiro sabe de tudo que acontece na cidade.', 'Verdade. Mas só conto depois do corte.'] }, en: { r: '😂 Myth or truth?', f: ['Barbers know everything that happens in town.', 'True. But I only tell after the haircut.'] } },
  dono: { pt: { r: '😂 Mito ou verdade?', f: ['Mercadinho de bairro fia no caderninho.', 'Fiava. O caderninho sumiu junto com três clientes.', '@Hoje é tudo registrado.'] }, en: { r: '😂 Myth or truth?', f: ['Corner shops sell on credit in a notebook.', 'Used to. The notebook vanished along with three clients.', '@Now everything is recorded.'] } },
  locutor: { pt: { r: '😂 Mito ou verdade?', f: ['Locutor tem voz grave de nascença.', 'Mito. É café, mel e trinta anos de "alô, ouvinte".'] }, en: { r: '😂 Myth or truth?', f: ['DJs are born with a deep voice.', 'Myth. It is coffee, honey and thirty years of "hello, listener".'] } },
  pescador: { pt: { r: '😂 Mito ou verdade?', f: ['Pescador sempre aumenta o tamanho do peixe.', 'Mito. Aquele problema tinha dois metros. Juro.'] }, en: { r: '😂 Myth or truth?', f: ['Fishermen always exaggerate the fish size.', 'Myth. That problem was two meters long. I swear.'] } },
});
Object.assign(BALOES, {
  pescador: { pt: ['Hoje tá dando problema de monte!', 'Fisguei um memorando de 2019.', 'Maré boa pra pescar planilha.'], en: ['Lots of problems biting today!', 'Hooked a memo from 2019.', 'Good tide for spreadsheets.'] },
  barbeiro: { pt: ['Degradê navalhado sai em 40 minutos.', 'Quem marcou às três?'], en: ['Skin fade takes 40 minutes.', 'Who booked three o\'clock?'] },
  tatuadora: { pt: ['Não mexe, tá no contorno.', 'Agenda de dezembro lotada.'], en: ['Do not move, I am on the outline.', 'December is fully booked.'] },
  dono: { pt: ['Olha o coco gelado!', 'Fiado só amanhã.'], en: ['Cold coconut here!', 'Credit only tomorrow.'] },
  repositor: { pt: ['Validade primeiro, sempre.', 'Quem escondeu o leite?'], en: ['Expiry first, always.', 'Who hid the milk?'] },
  locutor: { pt: ['Tocou agora: o hit do verão!', 'Manda o alô no zap!'], en: ['Now playing: the summer hit!', 'Send a shout-out!'] },
  ouvinte: { pt: ['Aumenta que essa é boa!', 'Timer de 30 minutos e cama.'], en: ['Turn it up, this one is good!', '30-minute timer and bed.'] },
});
// falas por época (São João, Carnaval, Black Friday)
export const BALOES_EVENTO = {
  saojoao: { pt: ['Arraiá da Vila Nexora! Quadrilha às oito.', 'Anarriê! Olha a planilha! É mentira!', 'Milho, pamonha e canjica. Dieta só em julho.', 'Forró pé de serra na orla hoje!', 'Fogueira acesa e sistema no ar.'], en: ['Nexora Village June party! Square dance at eight.', 'Look out, a spreadsheet! Just kidding!', 'Corn, pamonha and canjica. Diet in July.', 'Forró on the beach tonight!', 'Bonfire lit and system online.'] },
  carnaval: { pt: ['Bloco da Gambiarra saindo às dez!', 'Confete no teclado de novo.', 'Fantasia de Planilhossauro: sucesso.', 'Na quarta-feira de cinzas o sistema continua no ar.'], en: ['The Duct Tape parade leaves at ten!', 'Confetti in the keyboard again.', 'Spreadsheetosaur costume: a hit.', 'Ash Wednesday comes and the system stays online.'] },
  black: { pt: ['Black Friday: tudo pela metade do dobro.', 'Fila no mercadinho! Estoque aguenta?', 'Oferta boa é a que tem estoque de verdade.', 'Promoção sem controle de estoque é prejuízo com desconto.'], en: ['Black Friday: everything at half of double the price.', 'Line at the market! Will stock hold?', 'A good deal is one with real stock.', 'A sale without stock control is a loss with a discount.'] },
};

