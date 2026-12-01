// Custom Cursor
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;

if (cursor && ring) {
 document.addEventListener('mousemove', e => {
 mx = e.clientX;
 my = e.clientY;
 cursor.style.left = mx + 'px';
 cursor.style.top = my + 'px';
 });

 function animateRing() {
 rx += (mx - rx) * 0.12;
 ry += (my - ry) * 0.12;
 ring.style.left = rx + 'px';
 ring.style.top = ry + 'px';
 requestAnimationFrame(animateRing);
 }
 animateRing();

 document.querySelectorAll('a, button, .plan-btn, .event-card').forEach(el => {
 el.addEventListener('mouseenter', () => {
 cursor.style.width = '20px';
 cursor.style.height = '20px';
 ring.style.width = '52px';
 ring.style.height = '52px';
 });
 el.addEventListener('mouseleave', () => {
 cursor.style.width = '12px';
 cursor.style.height = '12px';
 ring.style.width = '36px';
 ring.style.height = '36px';
 });
 });
}

// Scroll reveal (reusable after dynamic content, e.g. loja product grid)
const revealObserver = new IntersectionObserver((entries) => {
 entries.forEach(entry => {
 if (entry.isIntersecting) {
 entry.target.classList.add('visible');
 }
 });
}, { threshold: 0.12 });

function observeReveals(root) {
 const scope = root && root.querySelectorAll ? root : document;
 scope.querySelectorAll('.reveal:not(.visible)').forEach(el => revealObserver.observe(el));
}

observeReveals(document);
window.observeReveals = observeReveals;

// Nav scroll effect — keep fixed at top:0 (no visualViewport translate; that caused header to slide down on mobile)
const nav = document.querySelector('nav');
if (nav) {
 const updateNavScroll = () => {
 if (window.scrollY > 40) {
 nav.classList.add('scrolled');
 } else {
 nav.classList.remove('scrolled');
 }
 };
 window.addEventListener('scroll', updateNavScroll, { passive: true });
 updateNavScroll();
}

// ─── FULL PT / EN TRANSLATIONS ───────────────────────────────────────────────
const translations = {
 pt: {
 // Nav
 'nav.home': 'Início',
 'nav.pilares': 'Pilares',
 'nav.planos': 'Planos',
 'nav.programa': 'Treino',
 'nav.corredores': 'Corredores',
 'nav.atitudes': 'Attituders',
 'nav.loja': 'Loja',
 'nav.solidariedade': 'Solidariedade',
 'nav.eventos': 'Eventos',
 'nav.roadmap': 'Roadmap',
 'nav.contacto': 'Contacto',
 'nav.cta': 'Juntar ao Clube',
 'nav.suplementacao': 'Suplementação',
 'nav.nutricao': 'Nutrição',
 'nav.resultados': 'Resultados',

 // Home hero
 'hero.eyebrow': 'Luanda · Lisboa · Maputo · Cape Town',
 'hero.title1': 'Corre Com',
 'hero.title2': 'Atitude.',
 'hero.sub': 'A maior comunidade lusófona de corrida ligada a uma <strong>marca africana</strong>. Não é só treino · é tribo, identidade e movimento.',
 'hero.cta1': 'Quero Entrar',
 'hero.cta2': 'Ver Eventos',
 'hero.scroll': 'Scroll',

 // Marquee / pillars labels
 'marquee.corrida': 'Corrida',
 'marquee.lifestyle': 'Lifestyle',
 'marquee.moda': 'Moda',
 'marquee.educacao': 'Educação',
 'marquee.pertencimento': 'Pertencimento',
 'marquee.nightruns': 'Night Runs',
 'marquee.comunidade': 'Comunidade',
 'promo.eyebrow': 'Próximo evento · 2º lote',
 'promo.title': 'BIC Color<br>Festival',
 'promo.meta': 'Sáb 21 Nov · 07h–00h',
 'promo.loc': 'Espaço Taliana · Talatona · Luanda',
 'promo.desc': 'Color Run, feira, espaço kids e Color Sunset. Camisola branca na corrida. Bilhetes a partir de 22.000 Kz — garante o teu lugar com a tribo Attitude.',
 'promo.btn1': 'Garantir bilhete · 22.000 Kz',
 'promo.btn2': 'Mais info',
 'promo.past.eyebrow': 'Evento passado',
 'promo.past.title': 'BIC Color<br>Festival',
 'promo.past.meta': 'Sáb 21 Nov 2026 · Talatona',
 'promo.past.loc': 'Espaço Taliana · Talatona · Luanda',
 'promo.past.desc': 'Attitude Run Club marcou presença no BIC Color Festival. A Attitude Run Club participou no BIC Color Festival, um evento que reuniu famílias, amigos e amantes da actividade física num ambiente de convívio, música e muita cor. A participação foi uma oportunidade para levar o espírito do clube para além da corrida: incentivar o movimento, partilhar energia positiva e celebrar uma vida mais activa em comunidade. Foi um dia de boa disposição e conexão. Obrigado à organização e a todos os participantes que fizeram parte desta experiência. 🌈',
 'promo.past.btn1': 'Ver eventos',
 'promo.past.btn2': 'Contacto',

 // Degrau a Degrau (atividade solidária)
 'degrau.eyebrow': 'Atividade solidária',
 'degrau.title': 'Degrau a<br>Degrau',
 'degrau.meta': 'Sáb 28 Nov · 07h00',
 'degrau.loc': 'Escadas da Fortaleza · Recolha de donativos',
 'degrau.desc': 'Atividade gratuita. Sobe degrau a degrau com a tribo e traz o teu donativo. Juntos fazemos a diferença.',
 'degrau.btn1': 'Participar · WhatsApp',
 'degrau.past.eyebrow': 'Atividade passada',
 'degrau.past.title': 'Degrau a<br>Degrau',
 'degrau.past.meta': 'Sáb 28 Nov 2026 · Escadas da Fortaleza',
 'degrau.past.loc': 'Escadas da Fortaleza · Recolha de donativos',
 'degrau.past.desc': 'A tribo subiu degrau a degrau e trouxe donativos. Obrigado a todos os que participaram nesta atividade solidária. A Attitude continua a fazer a diferença em comunidade.',
 'degrau.past.btn1': 'Ver solidariedade',

 // Pillars section
 'pillars.label': 'Os Cinco Pilares',
 'pillars.title': 'O clube<br>é mais que<br>a corrida.',
 'pillar.1.title': 'Corrida',
 'pillar.1.desc': 'Treinos semanais para todos os níveis. Pace groups, longões, night runs e treinos técnicos que te tornam melhor a cada semana.',
 'pillar.2.title': 'Lifestyle',
 'pillar.2.desc': 'Brunch pós-corrida, sunset runs, run + música, run + fotografia. O treino é só o começo da experiência.',
 'pillar.3.title': 'Moda',
 'pillar.3.desc': 'Drops exclusivos para membros, edições limitadas por cidade, coleções Night Run. A roupa é identidade, não apenas tecido.',
 'pillar.4.title': 'Educação',
 'pillar.4.desc': 'Técnicas, mobilidade, nutrição, mindset e preparação para provas. Workshops e conteúdos para evoluíres dentro e fora da pista.',
 'pillar.5.title': 'Pertencimento',
 'pillar.5.desc': 'O verdadeiro valor: sentires que fazes parte de algo maior. É isso que cria retenção. É isso que cria lealdade. É a tribo.',

 // Stats
 'stat.pilares': 'Pilares',
 'stat.cidades': 'Cidades',
 'stat.dias': 'Dias para o evento',
 'stat.impacto': 'Pessoas',

 // Gallery
 'gallery.label': 'A Tribo',
 'gallery.title': 'Isto não é<br>só corrida.<br>É família.',

 // Home CTA
 'cta.eyebrow': 'Junta-te à Tribo',
 'cta.title1': 'A tribo está',
 'cta.title2': 'a correr.',
 'cta.sub': 'O maior ativo não será a roupa. Será a tribo Attitude. A roupa vira símbolo. O treino vira ritual. A comunidade vira movimento.',
 'cta.btn1': 'Entrar Agora',
 'cta.btn2': 'Saber Mais',

 // Footer
 'footer.tagline': 'Move With Purpose · Corre Com Atitude',
 'footer.nav': 'Navegação',
 'footer.cidades': 'Cidades',
 'footer.fase1': 'Fase 1 · Luanda',
 'footer.fase2': 'Fase 2 · Lisboa · Maputo',
 'footer.fase3': 'Fase 3 · Cape Town · Benguela · Porto',
 'footer.local': 'Localização',
 'footer.contacto': 'Contacto',
 'footer.rights': '© 2025 Attitude Run Club · Attitude Sportwear',

 // Corredores
 'corredores.label': 'Corredores',
 'corredores.title': 'Os nossos<br>corredores.',
 'corredores.sub': 'Quem corre maratonas, halfs e tudo o que o asfalto permite. A cara da tribo.',
 'corredores.note': 'Fotos e nomes serão atualizados em breve.',
 'corredores.cta.label': 'Queres aparecer aqui?',
 'corredores.cta.title': 'Corre com<br>atitude.',
 'corredores.cta.btn': 'Juntar ao Clube',

 // Atitudes
 'atitudes.label': 'Attituders',
 'atitudes.title': 'Os<br>Attituders.',
 'atitudes.sub': 'As pessoas que promovem, organizam e empurram a tribo para a frente.',
 'atitudes.note': 'Fotos e nomes serão atualizados em breve.',
 'atitudes.cta.label': 'Faz parte do movimento',
 'atitudes.cta.title': 'Atitude<br>em ação.',
 'atitudes.cta.btn': 'Juntar ao Clube',

 // Programa de Treino
 'programa.label': 'Programa de Treino',
 'programa.title': 'Treina com<br>propósito.',
 'programa.sub': 'Estrutura clara para evoluíres — do primeiro quilómetro até às maratonas.',
 'programa.1.title': 'Base & Consistência',
 'programa.1.desc': 'Construção de volume, técnica de corrida e hábitos. Ideal para quem está a começar ou a voltar.',
 'programa.1.i1': '2–3 treinos de corrida / semana',
 'programa.1.i2': 'Foco em ritmo confortável',
 'programa.1.i3': 'Mobilidade e prevenção de lesões',
 'programa.2.title': 'Performance',
 'programa.2.desc': 'Intervalados, long runs e trabalho de velocidade. Para quem já corre e quer baixar tempos.',
 'programa.2.i1': '4–5 treinos / semana',
 'programa.2.i2': 'Intervalados + tempo runs',
 'programa.2.i3': 'Preparação para 10K / half',
 'programa.3.title': 'Maratona & Ultra',
 'programa.3.desc': 'Planos específicos para 42K e além. Volume, recuperação e estratégia de prova.',
 'programa.3.i1': 'Ciclos de 12–16 semanas',
 'programa.3.i2': 'Long runs progressivos',
 'programa.3.i3': 'Acompanhamento próximo',
 'programa.note': 'Detalhe completo do programa será publicado em breve. Fala connosco para começar já.',
 'programa.cta.label': 'Pronto para treinar?',
 'programa.cta.title': 'Entra no<br>programa.',
 'programa.cta.btn': 'Juntar ao Clube',
 'programa.cta.contact': 'Falar connosco',

 // Nutrição
 'nutri.label': 'Nutrição',
 'nutri.title': 'Alimenta a<br>performance.',
 'nutri.sub': 'O que comes determina como corres. Guias práticos para a tribo — do café da manhã ao dia de prova.',
 'nutri.1.title': 'Hidratação',
 'nutri.1.desc': 'A base de tudo. Em Luanda o calor cobra o seu preço — bebe antes de ter sede.',
 'nutri.1.i1': '2–3 L de água por dia (mais em treino longo)',
 'nutri.1.i2': 'Começa a hidratar 2–3 h antes de correr',
 'nutri.1.i3': 'Em sessões longas: eletrólitos (sódio, potássio)',
 'nutri.1.i4': 'Urina clara = bem hidratado',
 'nutri.2.title': 'Antes de correr',
 'nutri.2.desc': 'Combustível fácil de digerir. O objetivo é energia disponível, não estômago cheio.',
 'nutri.2.i1': '2–3 h antes: refeição com carbohidratos',
 'nutri.2.i2': '30–60 min antes: banana, pão, aveia leve',
 'nutri.2.i3': 'Evita gorduras e fibras pesadas pré-treino',
 'nutri.2.i4': 'Testa na semana o que vais usar em prova',
 'nutri.3.title': 'Durante o treino',
 'nutri.3.desc': 'Em esforços até ~60 min, água costuma bastar. Para long runs, planeia o abastecimento.',
 'nutri.3.i1': 'Até 60 min: água conforme sede',
 'nutri.3.i2': 'Acima de 60–90 min: 30–60 g carbohidratos / h',
 'nutri.3.i3': 'Gel, banana ou bebida desportiva — o que toleras',
 'nutri.3.i4': 'Treina a estratégia de prova nos long runs',
 'nutri.4.title': 'Depois de correr',
 'nutri.4.desc': 'A janela de recuperação importa. Reabastece músculo e repõe o que gastaste.',
 'nutri.4.i1': 'Nas 30–60 min: proteína + carbohidratos',
 'nutri.4.i2': 'Ex.: iogurte + fruta, ovos + pão, shake',
 'nutri.4.i3': 'Continua a hidratar nas horas seguintes',
 'nutri.4.i4': 'Refeição completa nas 2–3 h seguintes',
 'nutri.day.label': 'Dia a dia',
 'nutri.day.title': 'Hábitos que sustentam a evolução',
 'nutri.day.desc': 'Performance não se constrói só no treino. A base alimentar do dia a dia decide a recuperação, a imunidade e a consistência.',
 'nutri.day.p1t': 'Proteína em todas as refeições',
 'nutri.day.p1d': 'Ajuda a reparar músculo e a manter a saciedade. Ovos, peixe, frango, leguminosas, iogurte.',
 'nutri.day.p2t': 'Carbohidratos como combustível',
 'nutri.day.p2d': 'Arroz, batata, massas, frutas, aveia. Ajusta a quantidade ao volume de treino da semana.',
 'nutri.day.p3t': 'Vegetais e cores no prato',
 'nutri.day.p3d': 'Vitaminas, minerais e fibras. Quanto mais variedade, melhor o sistema imunitário aguenta o treino.',
 'nutri.day.p4t': 'Sono e consistência',
 'nutri.day.p4d': 'Nutrição sem sono de qualidade rende pouco. 7–9 h e horários regulares fazem diferença.',
 'nutri.note': 'Isto são princípios gerais. Cada corpo responde de forma diferente — se tens objetivos específicos ou restrições alimentares, fala connosco.',
 'nutri.cta.label': 'Quer ir mais longe?',
 'nutri.cta.title': 'Suplementação<br>e acompanhamento.',
 'nutri.cta.sub': 'Vê o espaço de suplementos ou fala connosco para orientações mais personalizadas.',
 'nutri.cta.btn': 'Ver Suplementação',
 'nutri.cta.contact': 'Falar connosco',

 // Resultados
 'ext.label': 'Resultados',
 'ext.title': 'A tribo<br>também corre fora.',
 'ext.sub': 'Participaste numa corrida fora do clube? Regista o teu nome e o teu resultado. Constrói o histórico da Attitude.',
 'ext.form.title': 'Registar resultado',
 'ext.form.sub': 'Preenche e o teu tempo aparece no histórico da tribo.',
 'ext.form.name': 'Nome',
 'ext.form.event': 'Evento / Corrida',
 'ext.form.distance': 'Distância',
 'ext.form.time': 'Tempo / Resultado',
 'ext.form.position': 'Posição (opcional)',
 'ext.form.date': 'Data do evento',
 'ext.form.notes': 'Nota (opcional)',
 'ext.form.image': 'Foto (opcional)',
 'ext.form.imageHint': 'Medalha, meta ou dorsal · JPEG/PNG/WebP · máx. 5 MB',
 'ext.form.imageType': 'Usa JPEG, PNG ou WebP.',
 'ext.form.imageSize': 'Imagem demasiado grande (máx. 5 MB).',
 'ext.form.imageUploading': 'A enviar foto…',
 'ext.form.imageFail': 'Falha no upload da imagem.',
 'ext.form.imageConfig': 'Upload de imagem não configurado.',
 'ext.form.btn': 'Publicar resultado',
 'ext.form.note': 'O resultado fica visível no histórico abaixo. A equipa pode remover entradas indevidas.',
 'ext.form.success': 'Resultado publicado. Obrigado!',
 'ext.form.error': 'Não foi possível publicar. Tenta de novo.',
 'ext.ph.name': 'Ex.: Wilson',
 'ext.ph.event': 'Night Run Party 2026',
 'ext.ph.distance': 'Ex.: 10K',
 'ext.ph.time': 'Ex.: 00:48:32',
 'ext.ph.position': 'Ex.: 12º geral',
 'ext.ph.notes': 'Como correu?',
 'ext.board.title': 'Histórico da tribo',
 'ext.board.sub': 'Resultados registados pelos Attituders em provas externas.',
 'ext.board.refresh': 'Atualizar',
 'ext.board.loading': 'A carregar resultados…',
 'ext.board.empty': 'Ainda não há resultados. Sê o primeiro a registar.',
 'ext.board.error': 'Não foi possível carregar o histórico. Tenta atualizar.',
 'ext.cta.label': 'Eventos do clube',
 'ext.cta.title': 'Vê também os<br>eventos Attitude.',
 'ext.cta.sub': 'Night runs, brunch runs e as próximas datas oficiais do clube.',
 'ext.cta.btn': 'Ver Eventos do Clube',

 // Contacto extras
 'contacto.local': 'Localização',
 'contacto.redes': 'Redes sociais',

 // Planos page
 'planos.label': 'Memberships',
 'planos.title': 'Escolhe<br>o teu nível.',
 'planos.sub': 'Inscrição única de 10.000 Kz + mensalidade. Todos os planos dão acesso à App Regibox e à tribo Attitude.',
 'plan.entry': 'Entry',
 'plan.popular': 'Mais Popular',
 'plan.elite': 'Elite',
 'plan.normal': 'Normal',
 'plan.plus': 'Plus',
 'plan.vip': 'VIP',
 'plan.period': 'por mês + 10.000 Kz inscrição',
 'plan.btn': 'Entrar Agora',
 'plan.n1': 'Participação nas corridas e caminhadas regulares',
 'plan.n2': 'Acesso ao grupo exclusivo de comunicação',
 'plan.n3': 'Desconto de 10% em produtos Attitude Sportwear',
 'plan.n4': 'Participação em desafios mensais',
 'plan.n5': 'Acesso aos parceiros do clube com descontos',
 'plan.n6': 'Prioridade nas inscrições para eventos pagos',
 'plan.n7': 'Certificado anual de participação',
 'plan.n8': 'Acesso à App Regibox',
 'plan.p1': 'Tudo do plano Normal',
 'plan.p2': 'Atividades especiais grátis (Yoga, Pilates, Mobilidade, Técnica)',
 'plan.p3': 'Plano de treino mensal na App',
 'plan.p4': 'Avaliação física trimestral',
 'plan.p5': 'Desconto de 20% em produtos Attitude',
 'plan.p6': 'Desconto em eventos do clube',
 'plan.p7': 'T-shirt oficial anual',
 'plan.p8': 'Acesso prioritário e vagas reservadas',
 'plan.p9': 'Sorteios exclusivos',
 'plan.p10': 'Medalha de reconhecimento por metas anuais',
 'plan.v1': 'Tudo dos planos anteriores',
 'plan.v2': 'Participação gratuita em todas as atividades',
 'plan.v3': 'Acesso completo a programas de performance',
 'plan.v4': 'Avaliação física e acompanhamento mensal',
 'plan.v5': 'Convites para eventos exclusivos VIP',
 'plan.v6': 'Desconto de 30% em produtos Attitude',
 'plan.v7': 'Kit VIP de boas-vindas',
 'plan.v8': 'Prioridade máxima em inscrições',
 'plan.v9': 'Área VIP nos eventos do clube',
 'plan.v10': 'Workshops e palestras grátis',
 'plan.v11': 'Nome no mural de membros VIP',
 'planos.cta.eyebrow': 'Pronto para começar?',
 'planos.cta.title': 'A tribo<br>espera por ti.',
 'planos.cta.btn': 'Inscrever Agora',

 // How to become a member
 'how.label': 'Como te tornares membro',
 'how.title': 'Quatro passos.<br>Uma tribo.',
 'how.intro': 'A adesão ao Attitude Run Club é feita exclusivamente através da App Regibox. Segue estes passos e entra na tribo.',
 'how.s1.title': 'Escolhe o teu plano',
 'how.s1.desc': 'Normal, Plus ou VIP. Compara os benefícios abaixo e decide o nível que faz sentido para ti.',
 'how.s2.title': 'Regista-te no Regibox',
 'how.s2.desc': 'Cria a tua conta na App Regibox · a plataforma oficial onde a membership é gerida.',
 'how.s3.title': 'Paga inscrição + mensalidade',
 'how.s3.desc': 'Inscrição única de 10.000 Kz + a mensalidade do plano que escolheste.',
 'how.s4.title': 'Entra na tribo',
 'how.s4.desc': 'Acesso à App, grupo exclusivo, corridas, desafios e todos os benefícios do teu plano.',
 'how.cta': 'Registar no Regibox',
 'how.teaser.title': 'Três passos<br>para entrar.',
 'how.teaser.s1': 'Escolhe o plano',
 'how.teaser.s1d': 'Normal, Plus ou VIP · vê os benefícios na página de Planos.',
 'how.teaser.s2': 'Regista no Regibox',
 'how.teaser.s2d': 'A membership é feita exclusivamente através da App Regibox.',
 'how.teaser.s3': 'Corre com a tribo',
 'how.teaser.s3d': 'App, grupo, corridas e todos os benefícios do teu nível.',
 'how.teaser.cta': 'Ver Planos &amp; Passos',

 // Eventos page
 'eventos.label': 'Eventos',
 'eventos.title': 'Histórico<br>& momentos.',
 'eventos.sub': 'O que já vivemos juntos. Cada corrida deixa marca — revê a Night Run Party e o resto da tribo em movimento.',
 'eventos.past.title': 'Eventos passados',
 'eventos.upcoming.title': 'Próximos eventos',
 'eventos.past.1.date': 'Agosto 2025 · Luanda',
 'eventos.past.1.name': 'Night Run · Neon Edition',
 'eventos.past.1.meta': 'LED Run · DJ no ponto final · Best outfit',
 'eventos.past.1.recap': 'Noite cheia de energia. Dezenas de Attituders em neon, percurso iluminado e vibe de tribo do início ao fim. Resumo: comunidade a 100%.',
 'eventos.past.2.date': 'Julho 2025 · Luanda',
 'eventos.past.2.name': 'Sunset Run + Networking',
 'eventos.past.2.meta': 'Pace social · Vista · Música',
 'eventos.past.2.recap': 'O pôr do sol mais bonito da semana. Corrida leve, conversas fortes e novas amizades no clube. Ideal para quem estava a começar.',
 'eventos.past.3.date': 'Junho 2025 · Luanda',
 'eventos.past.3.name': 'Run + Brunch',
 'eventos.past.3.meta': '5 km · Recovery · Café',
 'eventos.past.3.recap': 'Treino + mesa partilhada. Smoothies, café e networking depois dos 5 km. Formato que a tribo pediu para voltar.',
 'eventos.up.1.date': 'Sexta · 30 Outubro · 19h',
 'eventos.up.1.name': 'Night Run Party',
 'eventos.up.1.meta': 'Attituders Let\'s Go · 19h–00h · Ingressos · ticket.ao',
 'eventos.up.1.recap': 'O próximo grande encontro da tribo. Energia, corrida e atitude. Não fiques de fora.',
 'eventos.up.1.btn': 'Comprar ingresso',
 'eventos.formats.label': 'Experiências',
 'eventos.formats.title': 'Formatos<br>de eventos.',
 'event.tag.semanal': 'Semanal',
 'event.tag.especial': 'Especial',
 'event.tag.quinzenal': 'Quinzenal',
 'event.tag.cultural': 'Cultural',
 'event.tag.trimestral': 'Trimestral',
 'event.1.name': 'Night Run',
 'event.1.desc': 'Corrida noturna · Luzes · Música · Energia da tribo',
 'event.2.name': 'Fancy Run',
 'event.2.desc': 'Superheroes · Wakanda · Angola Heritage · White Party · Black & Gold',
 'event.3.name': 'Run + Brunch',
 'event.3.desc': '5km · Recovery · Smoothie bar · Café · Networking · Boa energia',
 'event.4.name': 'Story Run',
 'event.4.desc': 'Percurso com storytelling · Arte · Frases motivacionais · Fotos cinematográficas',
 'event.5.name': 'Sunset Run',
 'event.5.desc': 'O treino mais bonito da semana. Pace social, vista, música e tribo.',
 'event.6.name': 'Prova Interna',
 'event.6.desc': 'Ranking oficial · Medalhas · Badges de milestone · 100km Club',
 'eventos.cta.eyebrow': 'Próxima paragem',
 'eventos.cta.title': 'A tribo continua<br>a correr.',
 'eventos.cta.btn': 'Quero Participar',

 // Roadmap page
 'roadmap.label': 'Roadmap',
 'roadmap.title': '90 dias para<br>mudar tudo.',
 'roadmap.title.mid': 'dias para',
 'roadmap.title.end': 'mudar tudo.',
 'roadmap.sub': 'Do zero à tribo. O plano de lançamento em três meses.',
 'roadmap.m1.label': 'Mês Um',
 'roadmap.m1.title': 'Fundação',
 'roadmap.m1.1': 'Branding do clube',
 'roadmap.m1.2': 'Grupo piloto · 30 pessoas',
 'roadmap.m1.3': 'Kit do Fundador',
 'roadmap.m1.4': 'Primeiro treino oficial',
 'roadmap.m1.5': 'Reels teaser nas redes',
 'roadmap.m2.label': 'Mês Dois',
 'roadmap.m2.title': 'Crescimento',
 'roadmap.m2.1': 'Abrir membership pago',
 'roadmap.m2.2': 'Primeiro drop exclusivo',
 'roadmap.m2.3': '2 eventos sociais',
 'roadmap.m2.4': 'Parceria com café local',
 'roadmap.m2.5': 'Primeiros sponsors',
 'roadmap.m3.label': 'Mês Três',
 'roadmap.m3.title': 'Expansão',
 'roadmap.m3.1': 'Night Run inaugural',
 'roadmap.m3.2': 'Prova interna 5K',
 'roadmap.m3.3': 'Ranking oficial publicado',
 'roadmap.m3.4': 'Programa de referral',
 'roadmap.m3.5': 'Lançamento em Lisboa',
 'roadmap.cta.eyebrow': 'Faz parte desde o início',
 'roadmap.cta.title': 'O movimento<br>começa agora.',
 'roadmap.cta.btn': 'Juntar-me',

 // Contacto page
 'contacto.label': 'Contacto',
 'contacto.title': 'Fala<br>connosco.',
 'contacto.sub': 'Dúvidas, parcerias ou só queres dizer olá? Estamos aqui.',
 'contacto.talk': 'Vamos conversar',
 'contacto.email': 'Email',
 'contacto.whatsapp': 'WhatsApp',
 'contacto.instagram': 'Instagram',
 'contacto.inscricao': 'Inscrição',
 'contacto.regibox': 'Registar na App Regibox →',
 'contacto.form.name': 'Nome',
 'contacto.form.email': 'Email',
 'contacto.form.phone': 'Telefone / WhatsApp',
 'contacto.form.msg': 'Mensagem',
 'contacto.form.btn': 'Enviar Mensagem',
 'contacto.form.note': 'A mensagem fica no painel da equipa. Também podes escrever no WhatsApp para resposta mais rápida.',
 'contacto.form.ok': 'Mensagem enviada. A equipa responde em breve.',
 'contacto.form.err': 'Não foi possível enviar. Tenta de novo ou usa o WhatsApp.',
 'contacto.ph.name': 'O teu nome',
 'contacto.ph.phone': '+244 9XX XXX XXX',
 'contacto.ph.email': 'O teu email',
 'contacto.ph.msg': 'A tua mensagem...',

 // Loja
 'loja.label': 'Attitude Sportwear',
 'loja.title': 'Corre com<br>estilo.',
 'loja.sub': 'Peças oficiais de performance. Encomenda via WhatsApp · confirmamos stock, tamanho e pagamento contigo.',
 'loja.size': 'Tamanho',
 'loja.color': 'Cor',
 'loja.qty': 'Qtd',
 'loja.add': 'Adicionar',
 'loja.oneSize': 'Único',
 'loja.tank.desc': 'Singlet leve com gradiente e logo Attitude. Ideal para treino e prova.',
 'loja.socks.name': 'Meias Attitude',
 'loja.socks.desc': 'Meias de performance com logo Attitude. Conforto e suporte no treino.',
 'loja.shortsBlack.name': 'Shorts Run Preto',
 'loja.shortsBlack.desc': 'Shorts leves com cordão e logo Attitude. Movimento livre.',
 'loja.shortsWhite.name': 'Shorts Run Branco',
 'loja.shortsWhite.desc': 'Shorts brancos com detalhe Attitude. Look limpo para o dia a dia e treino.',
 'loja.visor.desc': 'Visor perfurado com bordado ATTITUDE. Proteção e estilo em corrida.',
 'loja.jacket.name': 'Casaco Wind Attitude',
 'loja.jacket.desc': 'Casaco leve com capuz e fecho. Proteção contra vento e chuva ligeira.',
 'loja.shorts2.name': 'Shorts 2-in-1',
 'loja.shorts2.desc': 'Shorts com compression laranja integrada. Performance e suporte.',
 'loja.cart.label': 'O teu pedido',
 'loja.cart.title': 'Resumo',
 'loja.cart.empty': 'Nenhum produto adicionado.',
 'loja.cart.subtotal': 'Subtotal',
 'loja.cart.shipping': 'Envio',
 'loja.cart.shippingFee': 'Taxa fixa: 4.000 Kz',
 'loja.cart.shippingNone': '—',
 'loja.cart.total': 'Total estimado',
 'loja.cart.note': 'Preços indicativos. Confirmamos stock e valor final no WhatsApp.',
 'loja.form.label': 'Checkout',
 'loja.form.title': 'Encomendar via WhatsApp',
 'loja.form.name': 'Nome completo',
 'loja.form.phone': 'Telefone / WhatsApp',
 'loja.form.email': 'Email',
 'loja.form.country': 'País / Região',
 'loja.form.address': 'Morada',
 'loja.form.address2': 'Morada (linha 2, opcional)',
 'loja.form.city': 'Localidade',
 'loja.form.province': 'Província',
 'loja.form.notes': 'Notas (opcional)',
 'loja.form.btn': 'Enviar pedido no WhatsApp',
 'loja.form.hint': 'Abre o WhatsApp com o teu pedido pré-preenchido. Respondemos para confirmar.',
 'loja.form.addrRequired': 'Preenche morada, localidade, província e país.',
 'loja.ph.name': 'O teu nome',
 'loja.ph.phone': '+244 9XX XXX XXX',
 'loja.ph.email': 'O teu email',
 'loja.ph.country': 'Angola',
 'loja.ph.address': 'Nome da rua e número da porta',
 'loja.ph.address2': 'Andar, apartamento, referência…',
 'loja.ph.city': 'Ex: Luanda, Talatona',
 'loja.ph.province': 'Luanda',
 'loja.ph.notes': 'Cor, preferência de entrega, etc.',
 'loja.pay.title': 'Pagamento',
 'loja.pay.bank': 'Transferência Bancária',
 'loja.pay.required': 'Selecciona o método de pagamento (transferência bancária).',
 'loja.pay.bankIntro': 'Efectue o seu pagamento por transferência bancária ou depósito directo na nossa conta:',
 'loja.pay.bankName': 'BANCO KEVE',
 'loja.pay.account': 'Número da Conta',
 'loja.pay.proof': 'Enviar comprovativo para WhatsApp: (+244) 932 826 818 ou Email: info@attitudesportwear.com',
 'loja.pay.contact': 'Para mais informações entre em contacto com a nossa equipa comercial: (+244) 932 826 818',
 'loja.cta.eyebrow': 'Membros Attitude',
 'loja.cta.title': 'Descontos exclusivos<br>nos planos.',
 'loja.cta.sub': 'Normal 10% · Plus 20% · VIP 30% em produtos Attitude Sportwear.',
 'loja.cta.btn': 'Ver Planos',
 'loja.mobile.checkout': 'Ver pedido',
 'loja.mobile.items': 'itens',
 'loja.mobile.item': 'item',
 'loja.mobile.cart': 'Ver carrinho',
 'loja.panel.title': 'Carrinho',
 'loja.panel.checkout': 'Ir para checkout',
 'loja.panel.continue': 'Continuar a comprar',
 'loja.loading': 'A carregar produtos…',
 'loja.search.ph': 'Pesquisar produtos…',
 'loja.sort.label': 'Ordenar',
 'loja.sort.order': 'Destaque',
 'loja.sort.priceAsc': 'Preço ↑',
 'loja.sort.priceDesc': 'Preço ↓',
 'loja.sort.nameAsc': 'Nome A-Z',
 'loja.sort.nameDesc': 'Nome Z-A',
 'loja.clear': 'Limpar filtros',
 'loja.loadMore': 'Carregar mais',
 'loja.quick': 'Vista rápida',
 'loja.empty.title': 'Nenhum produto encontrado',
 'loja.empty.sub': 'Tenta outra pesquisa ou limpa os filtros.',
 'loja.results': '{n} produtos',
 'loja.resultsOne': '1 produto',
 'loja.resultsFiltered': '{shown} de {total}',
 'checkout.title': 'Finaliza<br>o pedido.',
 'checkout.sub': 'Revisa os produtos e envia a encomenda pelo WhatsApp. Confirmamos stock, tamanho e pagamento contigo.',
 'checkout.back': '← Voltar à loja',
 'supp.label': 'Suplementação',
 'supp.title': 'Combustível<br>para a tribo.',
 'supp.sub': 'Em breve: proteína, creatina e mais. Espaço reservado · ainda sem preços nem marcas.',
 'supp.note': 'Catálogo em construção. Os espaços abaixo são placeholders · produtos reais e valores chegam em breve.',
 'supp.priceTbd': 'Preço em breve',
 'supp.cat.protein': 'Proteína',
 'supp.cat.creatine': 'Creatina',
 'supp.cat.bcaa': 'Aminoácidos',
 'supp.cat.pre': 'Pré-treino',
 'supp.cat.electro': 'Hidratação',
 'supp.cat.vitamin': 'Vitaminas',
 'supp.p1.name': 'Whey Protein',
 'supp.p1.desc': 'Pote placeholder · em breve',
 'supp.p2.name': 'Creatina Monohidratada',
 'supp.p2.desc': 'Pote placeholder · em breve',
 'supp.p3.name': 'BCAA',
 'supp.p3.desc': 'Pote placeholder · em breve',
 'supp.p4.name': 'Pré-treino',
 'supp.p4.desc': 'Pote placeholder · em breve',
 'supp.p5.name': 'Eletrólitos',
 'supp.p5.desc': 'Pote placeholder · em breve',
 'supp.p6.name': 'Multivitamínico',
 'supp.p6.desc': 'Pote placeholder · em breve',
 'supp.cta.eyebrow': 'Em breve',
 'supp.cta.title': 'Produtos reais<br>a caminho.',
 'supp.cta.sub': 'Queres ser avisado quando o catálogo abrir? Fala connosco.',
 'supp.cta.btn': 'Contactar',
  "eventos.past.4.date": "Maio 2025 · Luanda",
  "eventos.past.4.meta": "LED · Comunidade · Energia",
  "eventos.past.4.name": "First Night Run",
  "eventos.past.4.recap": "O início de tudo. A primeira noite em que a tribo correu junta sob as luzes da cidade.",
  "eventos.past.5.date": "Abril 2025 · Luanda",
  "eventos.past.5.meta": "Pace social · Vista · Música",
  "eventos.past.5.name": "Sunset Run",
  "eventos.past.5.recap": "Treinos ao pôr do sol que se tornaram o ritual semanal da comunidade.",
  "footer.addr1": "Benfica, Rua Direita do BFA",
  "footer.addr2": "Defronte ao Condomínio Ville Vermont",
  "footer.addr3": "Luanda, Angola",
  "footer.email": "attituderunclub@gmail.com",
  "footer.instagram": "Instagram",
  "footer.whatsapp": "WhatsApp: 932 826 818",
  "eventos.gallery.eyebrow": "30 Outubro 2026",
  "eventos.gallery.sub": "Momentos da noite em que a tribo correu junta. Energia, luzes e atitude na Rua do BFA.",
  "eventos.gallery.title": "Night Run Party · Galeria",
  "eventos.past.nrp.date": "30 Outubro 2026 · Luanda",
  "eventos.past.nrp.meta": "Attituders Let's Go · 19h–00h · Wakanda Training",
  "eventos.past.nrp.name": "Night Run Party",
  "eventos.past.nrp.recap": "A noite em que a tribo encheu a Rua do BFA. Corrida, energia e atitude do início ao fim. Obrigado a todos os que marcaram presença.",
  "eventos.past.bic.date": "Sáb 21 Nov 2026 · Talatona",
  "eventos.past.bic.name": "BIC Color Festival",
  "eventos.past.bic.meta": "Color Run · Feira · Kids · Color Sunset",
  "eventos.past.bic.recap": "Attitude Run Club marcou presença no BIC Color Festival. A Attitude Run Club participou no BIC Color Festival, um evento que reuniu famílias, amigos e amantes da actividade física num ambiente de convívio, música e muita cor. A participação foi uma oportunidade para levar o espírito do clube para além da corrida: incentivar o movimento, partilhar energia positiva e celebrar uma vida mais activa em comunidade. Foi um dia de boa disposição e conexão. Obrigado à organização e a todos os participantes que fizeram parte desta experiência. 🌈",
  "eventos.past.photos": "Ver fotos",
  "eventos.gallery.bic.title": "BIC Color Festival · Galeria",
  "eventos.gallery.bic.sub": "Momentos do dia em que a tribo pintou Talatona de cor e atitude.",
  "eventos.gallery.bic.empty": "Fotos em breve. A equipa está a carregar a galeria.",
  "eventos.gallery.nrp.empty": "Fotos em breve. A equipa está a carregar a galeria.",
  "eventos.gallery.back": "← Voltar a Eventos"},

 en: {
 // Nav
 'nav.home': 'Home',
 'nav.pilares': 'Pillars',
 'nav.planos': 'Plans',
 'nav.programa': 'Training',
 'nav.corredores': 'Runners',
 'nav.atitudes': 'Attituders',
 'nav.loja': 'Shop',
 'nav.solidariedade': 'Solidarity',
 'nav.eventos': 'Events',
 'nav.roadmap': 'Roadmap',
 'nav.contacto': 'Contact',
 'nav.cta': 'Join the Club',
 'nav.suplementacao': 'Supplements',
 'nav.nutricao': 'Nutrition',
 'nav.resultados': 'Results',

 // Home hero
 'hero.eyebrow': 'Luanda · Lisbon · Maputo · Cape Town',
 'hero.title1': 'Run With',
 'hero.title2': 'Attitude.',
 'hero.sub': 'The largest Portuguese-speaking running community linked to an <strong>African brand</strong>. It\'s not just training · it\'s tribe, identity and movement.',
 'hero.cta1': 'I Want In',
 'hero.cta2': 'See Events',
 'hero.scroll': 'Scroll',

 // Marquee
 'marquee.corrida': 'Running',
 'marquee.lifestyle': 'Lifestyle',
 'marquee.moda': 'Fashion',
 'marquee.educacao': 'Education',
 'marquee.pertencimento': 'Belonging',
 'marquee.nightruns': 'Night Runs',
 'marquee.comunidade': 'Community',
 'promo.eyebrow': 'Next event · 2nd batch',
 'promo.title': 'BIC Color<br>Festival',
 'promo.meta': 'Sat 21 Nov · 7am–12am',
 'promo.loc': 'Espaço Taliana · Talatona · Luanda',
 'promo.desc': 'Color Run, fair, kids zone and Color Sunset. White shirt required for the run. Tickets from 22,000 Kz — secure your spot with the Attitude tribe.',
 'promo.btn1': 'Get ticket · 22,000 Kz',
 'promo.btn2': 'More info',
 'promo.past.eyebrow': 'Past event',
 'promo.past.title': 'BIC Color<br>Festival',
 'promo.past.meta': 'Sat 21 Nov 2026 · Talatona',
 'promo.past.loc': 'Espaço Taliana · Talatona · Luanda',
 'promo.past.desc': 'Attitude Run Club was present at the BIC Color Festival. Attitude Run Club took part in the BIC Color Festival, an event that brought together families, friends and lovers of physical activity in an atmosphere of fellowship, music and lots of colour. Taking part was a chance to take the club spirit beyond running: encouraging movement, sharing positive energy and celebrating a more active life in community. It was a day of good vibes and connection. Thank you to the organisers and to everyone who was part of this experience. 🌈',
 'promo.past.btn1': 'See events',
 'promo.past.btn2': 'Contact',

 // Degrau a Degrau (solidarity activity)
 'degrau.eyebrow': 'Solidarity activity',
 'degrau.title': 'Degrau a<br>Degrau',
 'degrau.meta': 'Sat 28 Nov · 07:00',
 'degrau.loc': 'Escadas da Fortaleza · Donation collection',
 'degrau.desc': 'Free activity. Climb step by step with the tribe and bring your donation. Together we make a difference.',
 'degrau.btn1': 'Join · WhatsApp',
 'degrau.past.eyebrow': 'Past activity',
 'degrau.past.title': 'Degrau a<br>Degrau',
 'degrau.past.meta': 'Sat 28 Nov 2026 · Escadas da Fortaleza',
 'degrau.past.loc': 'Escadas da Fortaleza · Donation collection',
 'degrau.past.desc': 'The tribe climbed step by step and brought donations. Thank you to everyone who took part in this solidarity activity. Attitude continues to make a difference in community.',
 'degrau.past.btn1': 'See solidarity',

 // Pillars
 'pillars.label': 'The Five Pillars',
 'pillars.title': 'The club<br>is more than<br>running.',
 'pillar.1.title': 'Running',
 'pillar.1.desc': 'Weekly training for every level. Pace groups, long runs, night runs and technical sessions that make you better every week.',
 'pillar.2.title': 'Lifestyle',
 'pillar.2.desc': 'Post-run brunch, sunset runs, run + music, run + photography. Training is only the start of the experience.',
 'pillar.3.title': 'Fashion',
 'pillar.3.desc': 'Exclusive member drops, limited city editions, Night Run collections. Clothing is identity, not just fabric.',
 'pillar.4.title': 'Education',
 'pillar.4.desc': 'Technique, mobility, nutrition, mindset and race prep. Workshops and content to grow on and off the track.',
 'pillar.5.title': 'Belonging',
 'pillar.5.desc': 'The real value: feeling part of something bigger. That builds retention. That builds loyalty. That is the tribe.',

 // Stats
 'stat.pilares': 'Pillars',
 'stat.cidades': 'Cities',
 'stat.dias': 'Days to the event',
 'stat.impacto': 'People',

 // Gallery
 'gallery.label': 'The Tribe',
 'gallery.title': 'This isn\'t<br>just running.<br>It\'s family.',

 // Home CTA
 'cta.eyebrow': 'Join the Tribe',
 'cta.title1': 'The tribe is',
 'cta.title2': 'running.',
 'cta.sub': 'The greatest asset won\'t be the clothes. It will be the Attitude tribe. Clothes become a symbol. Training becomes ritual. Community becomes movement.',
 'cta.btn1': 'Join Now',
 'cta.btn2': 'Learn More',

 // Footer
 'footer.tagline': 'Move With Purpose · Run With Attitude',
 'footer.nav': 'Navigation',
 'footer.cidades': 'Cities',
 'footer.fase1': 'Phase 1 · Luanda',
 'footer.fase2': 'Phase 2 · Lisbon · Maputo',
 'footer.fase3': 'Phase 3 · Cape Town · Benguela · Porto',
 'footer.local': 'Location',
 'footer.contacto': 'Contact',
 'footer.rights': '© 2025 Attitude Run Club · Attitude Sportwear',

 // Runners
 'corredores.label': 'Runners',
 'corredores.title': 'Our<br>runners.',
 'corredores.sub': 'Those who run marathons, halfs and everything the asphalt allows. The face of the tribe.',
 'corredores.note': 'Photos and names will be updated soon.',
 'corredores.cta.label': 'Want to be here?',
 'corredores.cta.title': 'Run with<br>attitude.',
 'corredores.cta.btn': 'Join the Club',

 // Attitudes
 'atitudes.label': 'Attituders',
 'atitudes.title': 'The<br>Attituders.',
 'atitudes.sub': 'The people who promote, organise and push the tribe forward.',
 'atitudes.note': 'Photos and names will be updated soon.',
 'atitudes.cta.label': 'Be part of the movement',
 'atitudes.cta.title': 'Attitude<br>in action.',
 'atitudes.cta.btn': 'Join the Club',

 // Training programme
 'programa.label': 'Training Programme',
 'programa.title': 'Train with<br>purpose.',
 'programa.sub': 'Clear structure to progress — from the first kilometre to marathons.',
 'programa.1.title': 'Base & Consistency',
 'programa.1.desc': 'Volume building, running technique and habits. Ideal for beginners or those returning.',
 'programa.1.i1': '2–3 runs / week',
 'programa.1.i2': 'Focus on comfortable pace',
 'programa.1.i3': 'Mobility and injury prevention',
 'programa.2.title': 'Performance',
 'programa.2.desc': 'Intervals, long runs and speed work. For runners who want faster times.',
 'programa.2.i1': '4–5 sessions / week',
 'programa.2.i2': 'Intervals + tempo runs',
 'programa.2.i3': 'Prep for 10K / half',
 'programa.3.title': 'Marathon & Ultra',
 'programa.3.desc': 'Specific plans for 42K and beyond. Volume, recovery and race strategy.',
 'programa.3.i1': '12–16 week cycles',
 'programa.3.i2': 'Progressive long runs',
 'programa.3.i3': 'Close coaching',
 'programa.note': 'Full programme details coming soon. Talk to us to start now.',
 'programa.cta.label': 'Ready to train?',
 'programa.cta.title': 'Join the<br>programme.',
 'programa.cta.btn': 'Join the Club',
 'programa.cta.contact': 'Talk to us',

 // Nutrition
 'nutri.label': 'Nutrition',
 'nutri.title': 'Fuel your<br>performance.',
 'nutri.sub': 'What you eat shapes how you run. Practical guides for the tribe — from breakfast to race day.',
 'nutri.1.title': 'Hydration',
 'nutri.1.desc': 'The foundation. In Luanda the heat takes its toll — drink before you feel thirsty.',
 'nutri.1.i1': '2–3 L of water per day (more on long runs)',
 'nutri.1.i2': 'Start hydrating 2–3 h before running',
 'nutri.1.i3': 'On long sessions: electrolytes (sodium, potassium)',
 'nutri.1.i4': 'Clear urine = well hydrated',
 'nutri.2.title': 'Before running',
 'nutri.2.desc': 'Easy-to-digest fuel. The goal is available energy, not a full stomach.',
 'nutri.2.i1': '2–3 h before: a carb-focused meal',
 'nutri.2.i2': '30–60 min before: banana, bread, light oats',
 'nutri.2.i3': 'Avoid heavy fats and fibre pre-run',
 'nutri.2.i4': 'Test race-day food during the week',
 'nutri.3.title': 'During the run',
 'nutri.3.desc': 'Up to ~60 min, water is usually enough. For long runs, plan your fueling.',
 'nutri.3.i1': 'Up to 60 min: water as needed',
 'nutri.3.i2': 'Over 60–90 min: 30–60 g carbs / hour',
 'nutri.3.i3': 'Gel, banana or sports drink — whatever you tolerate',
 'nutri.3.i4': 'Practice race strategy on long runs',
 'nutri.4.title': 'After running',
 'nutri.4.desc': 'The recovery window matters. Refuel muscle and replace what you used.',
 'nutri.4.i1': 'Within 30–60 min: protein + carbs',
 'nutri.4.i2': 'E.g. yoghurt + fruit, eggs + bread, shake',
 'nutri.4.i3': 'Keep hydrating in the hours after',
 'nutri.4.i4': 'Full meal within 2–3 hours',
 'nutri.day.label': 'Day to day',
 'nutri.day.title': 'Habits that support progress',
 'nutri.day.desc': 'Performance is not built only in training. Daily food choices drive recovery, immunity and consistency.',
 'nutri.day.p1t': 'Protein at every meal',
 'nutri.day.p1d': 'Helps repair muscle and stay full. Eggs, fish, chicken, legumes, yoghurt.',
 'nutri.day.p2t': 'Carbs as fuel',
 'nutri.day.p2d': 'Rice, potato, pasta, fruit, oats. Match amounts to weekly training volume.',
 'nutri.day.p3t': 'Vegetables and colour on the plate',
 'nutri.day.p3d': 'Vitamins, minerals and fibre. More variety helps the immune system handle training.',
 'nutri.day.p4t': 'Sleep and consistency',
 'nutri.day.p4d': 'Nutrition without quality sleep delivers little. 7–9 h and regular hours make a difference.',
 'nutri.note': 'These are general principles. Every body responds differently — if you have specific goals or dietary restrictions, talk to us.',
 'nutri.cta.label': 'Want to go further?',
 'nutri.cta.title': 'Supplements<br>and guidance.',
 'nutri.cta.sub': 'Browse the supplements section or talk to us for more personalised guidance.',
 'nutri.cta.btn': 'View Supplements',
 'nutri.cta.contact': 'Talk to us',

 // Results
 'ext.label': 'Results',
 'ext.title': 'The tribe<br>also races outside.',
 'ext.sub': 'Ran a race outside the club? Log your name and result. Build the Attitude history.',
 'ext.form.title': 'Log a result',
 'ext.form.sub': 'Fill in and your time appears on the tribe board.',
 'ext.form.name': 'Name',
 'ext.form.event': 'Event / Race',
 'ext.form.distance': 'Distance',
 'ext.form.time': 'Time / Result',
 'ext.form.position': 'Position (optional)',
 'ext.form.date': 'Event date',
 'ext.form.notes': 'Note (optional)',
 'ext.form.image': 'Photo (optional)',
 'ext.form.imageHint': 'Medal, finish or bib · JPEG/PNG/WebP · max 5 MB',
 'ext.form.imageType': 'Use JPEG, PNG or WebP.',
 'ext.form.imageSize': 'Image too large (max 5 MB).',
 'ext.form.imageUploading': 'Uploading photo…',
 'ext.form.imageFail': 'Image upload failed.',
 'ext.form.imageConfig': 'Image upload is not configured.',
 'ext.form.btn': 'Publish result',
 'ext.form.note': 'Your result shows on the board below. Staff can remove improper entries.',
 'ext.form.success': 'Result published. Thank you!',
 'ext.form.error': 'Could not publish. Try again.',
 'ext.ph.name': 'E.g. Wilson',
 'ext.ph.event': 'Night Run Party 2026',
 'ext.ph.distance': 'E.g. 10K',
 'ext.ph.time': 'E.g. 00:48:32',
 'ext.ph.position': 'E.g. 12th overall',
 'ext.ph.notes': 'How did it go?',
 'ext.board.title': 'Tribe history',
 'ext.board.sub': 'Results logged by Attituders in external races.',
 'ext.board.refresh': 'Refresh',
 'ext.board.loading': 'Loading results…',
 'ext.board.empty': 'No results yet. Be the first to log one.',
 'ext.board.error': 'Could not load the board. Try refresh.',
 'ext.cta.label': 'Club events',
 'ext.cta.title': 'Also see<br>Attitude events.',
 'ext.cta.sub': 'Night runs, brunch runs and the next official club dates.',
 'ext.cta.btn': 'View Club Events',

 // Contact extras
 'contacto.local': 'Location',
 'contacto.redes': 'Social media',

 // Planos
 'planos.label': 'Memberships',
 'planos.title': 'Choose<br>your level.',
 'planos.sub': 'One-time 10,000 Kz registration + monthly fee. Every plan includes Regibox App access and the Attitude tribe.',
 'plan.entry': 'Entry',
 'plan.popular': 'Most Popular',
 'plan.elite': 'Elite',
 'plan.normal': 'Normal',
 'plan.plus': 'Plus',
 'plan.vip': 'VIP',
 'plan.period': 'per month + 10,000 Kz registration',
 'plan.btn': 'Join Now',
 'plan.n1': 'Participation in regular runs and walks',
 'plan.n2': 'Access to the exclusive community group',
 'plan.n3': '10% off Attitude Sportwear products',
 'plan.n4': 'Monthly challenges',
 'plan.n5': 'Partner discounts',
 'plan.n6': 'Priority registration for paid events',
 'plan.n7': 'Annual participation certificate',
 'plan.n8': 'Regibox App access',
 'plan.p1': 'Everything in Normal',
 'plan.p2': 'Free special activities (Yoga, Pilates, Mobility, Technique)',
 'plan.p3': 'Monthly training plan in the App',
 'plan.p4': 'Quarterly fitness assessment',
 'plan.p5': '20% off Attitude products',
 'plan.p6': 'Discounts on club events',
 'plan.p7': 'Official annual T-shirt',
 'plan.p8': 'Priority access and reserved spots',
 'plan.p9': 'Exclusive giveaways',
 'plan.p10': 'Recognition medal for annual goals',
 'plan.v1': 'Everything in previous plans',
 'plan.v2': 'Free entry to all club activities',
 'plan.v3': 'Full access to performance programs',
 'plan.v4': 'Monthly assessment and coaching',
 'plan.v5': 'Invites to exclusive VIP events',
 'plan.v6': '30% off Attitude products',
 'plan.v7': 'VIP welcome kit',
 'plan.v8': 'Highest priority on registrations',
 'plan.v9': 'VIP area at club events',
 'plan.v10': 'Free workshops and talks',
 'plan.v11': 'Name on the VIP members wall',
 'planos.cta.eyebrow': 'Ready to start?',
 'planos.cta.title': 'The tribe<br>is waiting for you.',
 'planos.cta.btn': 'Register Now',

 // How to become a member
 'how.label': 'How to become a member',
 'how.title': 'Four steps.<br>One tribe.',
 'how.intro': 'Membership of Attitude Run Club is exclusively through the Regibox App. Follow these steps and join the tribe.',
 'how.s1.title': 'Choose your plan',
 'how.s1.desc': 'Normal, Plus or VIP. Compare the benefits below and pick the level that fits you.',
 'how.s2.title': 'Register on Regibox',
 'how.s2.desc': 'Create your account on the Regibox App · the official platform where membership is managed.',
 'how.s3.title': 'Pay registration + monthly fee',
 'how.s3.desc': 'One-time 10,000 Kz registration + the monthly fee of the plan you chose.',
 'how.s4.title': 'Join the tribe',
 'how.s4.desc': 'App access, exclusive group, runs, challenges and every benefit of your plan.',
 'how.cta': 'Register on Regibox',
 'how.teaser.title': 'Three steps<br>to join.',
 'how.teaser.s1': 'Choose your plan',
 'how.teaser.s1d': 'Normal, Plus or VIP · see the benefits on the Plans page.',
 'how.teaser.s2': 'Register on Regibox',
 'how.teaser.s2d': 'Membership is exclusively through the Regibox App.',
 'how.teaser.s3': 'Run with the tribe',
 'how.teaser.s3d': 'App, group, runs and every benefit of your level.',
 'how.teaser.cta': 'See Plans &amp; Steps',

 // Eventos
 'eventos.label': 'Events',
 'eventos.title': 'History<br>& moments.',
 'eventos.sub': 'What we\'ve already lived and what\'s coming next. Every run leaves a mark · and the next one is already set.',
 'eventos.past.title': 'Past events',
 'eventos.upcoming.title': 'Upcoming events',
 'eventos.past.1.date': 'August 2025 · Luanda',
 'eventos.past.1.name': 'Night Run · Neon Edition',
 'eventos.past.1.meta': 'LED Run · DJ at the finish · Best outfit',
 'eventos.past.1.recap': 'A night full of energy. Dozens of Attituders in neon, lit course and tribe vibes from start to finish. Summary: community at 100%.',
 'eventos.past.2.date': 'July 2025 · Luanda',
 'eventos.past.2.name': 'Sunset Run + Networking',
 'eventos.past.2.meta': 'Social pace · Views · Music',
 'eventos.past.2.recap': 'The most beautiful sunset of the week. Easy run, strong conversations and new friendships in the club. Ideal for beginners.',
 'eventos.past.3.date': 'June 2025 · Luanda',
 'eventos.past.3.name': 'Run + Brunch',
 'eventos.past.3.meta': '5 km · Recovery · Coffee',
 'eventos.past.3.recap': 'Training + shared table. Smoothies, coffee and networking after the 5 km. A format the tribe asked to bring back.',
 'eventos.up.1.date': 'Friday · 30 October · 7pm',
 'eventos.up.1.name': 'Night Run Party',
 'eventos.up.1.meta': 'Attituders Let\'s Go · 7pm–12am · Tickets · ticket.ao',
 'eventos.up.1.recap': 'The next big tribe meet-up. Energy, running and attitude. Don\'t miss it.',
 'eventos.up.1.btn': 'Buy ticket',
 'eventos.formats.label': 'Experiences',
 'eventos.formats.title': 'Event<br>formats.',
 'event.tag.semanal': 'Weekly',
 'event.tag.especial': 'Special',
 'event.tag.quinzenal': 'Biweekly',
 'event.tag.cultural': 'Cultural',
 'event.tag.trimestral': 'Quarterly',
 'event.1.name': 'Night Run',
 'event.1.desc': 'Night run · Lights · Music · Tribe energy',
 'event.2.name': 'Fancy Run',
 'event.2.desc': 'Superheroes · Wakanda · Angola Heritage · White Party · Black & Gold',
 'event.3.name': 'Run + Brunch',
 'event.3.desc': '5km · Recovery · Smoothie bar · Coffee · Networking · Good vibes',
 'event.4.name': 'Story Run',
 'event.4.desc': 'Storytelling route · Art · Motivational lines · Cinematic photos',
 'event.5.name': 'Sunset Run',
 'event.5.desc': 'The most beautiful session of the week. Social pace, views, music and tribe.',
 'event.6.name': 'Internal Race',
 'event.6.desc': 'Official ranking · Medals · Milestone badges · 100km Club',
 'eventos.cta.eyebrow': 'Don\'t miss the next one',
 'eventos.cta.title': 'Join<br>the tribe.',
 'eventos.cta.btn': 'I Want In',

 // Roadmap
 'roadmap.label': 'Roadmap',
 'roadmap.title': '90 days to<br>change everything.',
 'roadmap.title.mid': 'days to',
 'roadmap.title.end': 'change everything.',
 'roadmap.sub': 'From zero to tribe. The three-month launch plan.',
 'roadmap.m1.label': 'Month One',
 'roadmap.m1.title': 'Foundation',
 'roadmap.m1.1': 'Club branding',
 'roadmap.m1.2': 'Pilot group · 30 people',
 'roadmap.m1.3': 'Founder kit',
 'roadmap.m1.4': 'First official training',
 'roadmap.m1.5': 'Teaser reels on social',
 'roadmap.m2.label': 'Month Two',
 'roadmap.m2.title': 'Growth',
 'roadmap.m2.1': 'Open paid membership',
 'roadmap.m2.2': 'First exclusive drop',
 'roadmap.m2.3': '2 social events',
 'roadmap.m2.4': 'Local café partnership',
 'roadmap.m2.5': 'First sponsors',
 'roadmap.m3.label': 'Month Three',
 'roadmap.m3.title': 'Expansion',
 'roadmap.m3.1': 'Inaugural Night Run',
 'roadmap.m3.2': 'Internal 5K race',
 'roadmap.m3.3': 'Official ranking published',
 'roadmap.m3.4': 'Referral program',
 'roadmap.m3.5': 'Launch in Lisbon',
 'roadmap.cta.eyebrow': 'Be part of it from day one',
 'roadmap.cta.title': 'The movement<br>starts now.',
 'roadmap.cta.btn': 'Join Me',

 // Contacto
 'contacto.label': 'Contact',
 'contacto.title': 'Talk<br>to us.',
 'contacto.sub': 'Questions, partnerships or just saying hi? We\'re here.',
 'contacto.talk': 'Let\'s talk',
 'contacto.email': 'Email',
 'contacto.whatsapp': 'WhatsApp',
 'contacto.instagram': 'Instagram',
 'contacto.inscricao': 'Registration',
 'contacto.regibox': 'Register on the Regibox App →',
 'contacto.form.name': 'Name',
 'contacto.form.email': 'Email',
 'contacto.form.phone': 'Phone / WhatsApp',
 'contacto.form.msg': 'Message',
 'contacto.form.btn': 'Send Message',
 'contacto.form.note': 'Your message is saved for the team. You can also use WhatsApp for a faster reply.',
 'contacto.form.ok': 'Message sent. The team will reply soon.',
 'contacto.form.err': 'Could not send. Try again or use WhatsApp.',
 'contacto.ph.name': 'Your name',
 'contacto.ph.phone': '+244 9XX XXX XXX',
 'contacto.ph.email': 'Your email',
 'contacto.ph.msg': 'Your message...',

 // Shop
 'loja.label': 'Attitude Sportwear',
 'loja.title': 'Run with<br>style.',
 'loja.sub': 'Official performance pieces. Order via WhatsApp · we confirm stock, size and payment with you.',
 'loja.size': 'Size',
 'loja.color': 'Colour',
 'loja.qty': 'Qty',
 'loja.add': 'Add',
 'loja.oneSize': 'One size',
 'loja.tank.desc': 'Lightweight singlet with gradient and Attitude logo. Built for training and race day.',
 'loja.socks.name': 'Attitude Socks',
 'loja.socks.desc': 'Performance socks with Attitude logo. Comfort and support on every run.',
 'loja.shortsBlack.name': 'Black Run Shorts',
 'loja.shortsBlack.desc': 'Light shorts with drawcord and Attitude logo. Free movement.',
 'loja.shortsWhite.name': 'White Run Shorts',
 'loja.shortsWhite.desc': 'White shorts with Attitude detail. Clean look for training and everyday.',
 'loja.visor.desc': 'Perforated visor with ATTITUDE embroidery. Protection and style on the run.',
 'loja.jacket.name': 'Attitude Wind Jacket',
 'loja.jacket.desc': 'Lightweight hooded jacket with zip. Protection from wind and light rain.',
 'loja.shorts2.name': '2-in-1 Shorts',
 'loja.shorts2.desc': 'Shorts with integrated orange compression. Performance and support.',
 'loja.cart.label': 'Your order',
 'loja.cart.title': 'Summary',
 'loja.cart.empty': 'No products added.',
 'loja.cart.subtotal': 'Subtotal',
 'loja.cart.shipping': 'Shipping',
 'loja.cart.shippingFee': 'Flat rate: 4,000 Kz',
 'loja.cart.shippingNone': '—',
 'loja.cart.total': 'Estimated total',
 'loja.cart.note': 'Indicative prices. We confirm stock and final amount on WhatsApp.',
 'loja.form.label': 'Checkout',
 'loja.form.title': 'Order via WhatsApp',
 'loja.form.name': 'Full name',
 'loja.form.phone': 'Phone / WhatsApp',
 'loja.form.email': 'Email',
 'loja.form.country': 'Country / Region',
 'loja.form.address': 'Address',
 'loja.form.address2': 'Address line 2 (optional)',
 'loja.form.city': 'City / Locality',
 'loja.form.province': 'Province / State',
 'loja.form.notes': 'Notes (optional)',
 'loja.form.btn': 'Send order on WhatsApp',
 'loja.form.hint': 'Opens WhatsApp with your order pre-filled. We reply to confirm.',
 'loja.form.addrRequired': 'Please fill in address, locality, province and country.',
 'loja.ph.name': 'Your name',
 'loja.ph.phone': '+244 9XX XXX XXX',
 'loja.ph.email': 'Your email',
 'loja.ph.country': 'Angola',
 'loja.ph.address': 'Street name and door number',
 'loja.ph.address2': 'Floor, apartment, landmark…',
 'loja.ph.city': 'e.g. Luanda, Talatona',
 'loja.ph.province': 'Luanda',
 'loja.ph.notes': 'Colour, delivery preference, etc.',
 'loja.pay.title': 'Payment',
 'loja.pay.bank': 'Bank transfer',
 'loja.pay.required': 'Select a payment method (bank transfer).',
 'loja.pay.bankIntro': 'Pay by bank transfer or direct deposit to our account:',
 'loja.pay.bankName': 'BANCO KEVE',
 'loja.pay.account': 'Account number',
 'loja.pay.proof': 'Send proof to WhatsApp: (+244) 932 826 818 or Email: info@attitudesportwear.com',
 'loja.pay.contact': 'For more information contact our sales team: (+244) 932 826 818',
 'loja.cta.eyebrow': 'Attitude members',
 'loja.cta.title': 'Exclusive discounts<br>on plans.',
 'loja.cta.sub': 'Normal 10% · Plus 20% · VIP 30% on Attitude Sportwear products.',
 'loja.cta.btn': 'View Plans',
 'loja.mobile.checkout': 'View order',
 'loja.mobile.items': 'items',
 'loja.mobile.item': 'item',
 'loja.mobile.cart': 'View cart',
 'loja.panel.title': 'Cart',
 'loja.panel.checkout': 'Go to checkout',
 'loja.panel.continue': 'Continue shopping',
 'loja.loading': 'Loading products…',
 'loja.search.ph': 'Search products…',
 'loja.sort.label': 'Sort',
 'loja.sort.order': 'Featured',
 'loja.sort.priceAsc': 'Price ↑',
 'loja.sort.priceDesc': 'Price ↓',
 'loja.sort.nameAsc': 'Name A-Z',
 'loja.sort.nameDesc': 'Name Z-A',
 'loja.clear': 'Clear filters',
 'loja.loadMore': 'Load more',
 'loja.quick': 'Quick view',
 'loja.empty.title': 'No products found',
 'loja.empty.sub': 'Try another search or clear the filters.',
 'loja.results': '{n} products',
 'loja.resultsOne': '1 product',
 'loja.resultsFiltered': '{shown} of {total}',
 'checkout.title': 'Complete<br>your order.',
 'checkout.sub': 'Review your products and send the order via WhatsApp. We confirm stock, size and payment with you.',
 'checkout.back': '← Back to shop',
 'supp.label': 'Supplements',
 'supp.title': 'Fuel<br>for the tribe.',
 'supp.sub': 'Coming soon: protein, creatine and more. Placeholder space · no prices or brands yet.',
 'supp.note': 'Catalogue in progress. The slots below are placeholders · real products and prices coming soon.',
 'supp.priceTbd': 'Price soon',
 'supp.cat.protein': 'Protein',
 'supp.cat.creatine': 'Creatine',
 'supp.cat.bcaa': 'Amino acids',
 'supp.cat.pre': 'Pre-workout',
 'supp.cat.electro': 'Hydration',
 'supp.cat.vitamin': 'Vitamins',
 'supp.p1.name': 'Whey Protein',
 'supp.p1.desc': 'Placeholder jar · coming soon',
 'supp.p2.name': 'Creatine Monohydrate',
 'supp.p2.desc': 'Placeholder jar · coming soon',
 'supp.p3.name': 'BCAA',
 'supp.p3.desc': 'Placeholder jar · coming soon',
 'supp.p4.name': 'Pre-workout',
 'supp.p4.desc': 'Placeholder jar · coming soon',
 'supp.p5.name': 'Electrolytes',
 'supp.p5.desc': 'Placeholder jar · coming soon',
 'supp.p6.name': 'Multivitamin',
 'supp.p6.desc': 'Placeholder jar · coming soon',
 'supp.cta.eyebrow': 'Coming soon',
 'supp.cta.title': 'Real products<br>on the way.',
 'supp.cta.sub': 'Want to be notified when the catalogue opens? Get in touch.',
 'supp.cta.btn': 'Contact',
  "eventos.past.4.date": "May 2025 · Luanda",
  "eventos.past.4.meta": "LED · Community · Energy",
  "eventos.past.4.name": "First Night Run",
  "eventos.past.4.recap": "Where it all started. The first night the tribe ran together under the city lights.",
  "eventos.past.5.date": "April 2025 · Luanda",
  "eventos.past.5.meta": "Social pace · Views · Music",
  "eventos.past.5.name": "Sunset Run",
  "eventos.past.5.recap": "Sunset runs that became the community's weekly ritual.",
  "footer.addr1": "Benfica, Rua Direita do BFA",
  "footer.addr2": "Opposite Ville Vermont Condominium",
  "footer.addr3": "Luanda, Angola",
  "footer.email": "attituderunclub@gmail.com",
  "footer.instagram": "Instagram",
  "footer.whatsapp": "WhatsApp: 932 826 818",
  "eventos.gallery.eyebrow": "30 October 2026",
  "eventos.gallery.sub": "Moments from the night the tribe ran together. Energy, lights and attitude on Rua do BFA.",
  "eventos.gallery.title": "Night Run Party · Gallery",
  "eventos.past.nrp.date": "30 October 2026 · Luanda",
  "eventos.past.nrp.meta": "Attituders Let's Go · 7pm–12am · Wakanda Training",
  "eventos.past.nrp.name": "Night Run Party",
  "eventos.past.nrp.recap": "The night the tribe filled Rua do BFA. Running, energy and attitude from start to finish. Thank you to everyone who showed up.",
  "eventos.past.bic.date": "Sat 21 Nov 2026 · Talatona",
  "eventos.past.bic.name": "BIC Color Festival",
  "eventos.past.bic.meta": "Color Run · Fair · Kids · Color Sunset",
  "eventos.past.bic.recap": "Attitude Run Club was present at the BIC Color Festival. Attitude Run Club took part in the BIC Color Festival, an event that brought together families, friends and lovers of physical activity in an atmosphere of fellowship, music and lots of colour. Taking part was a chance to take the club spirit beyond running: encouraging movement, sharing positive energy and celebrating a more active life in community. It was a day of good vibes and connection. Thank you to the organisers and to everyone who was part of this experience. 🌈",
  "eventos.past.photos": "See images",
  "eventos.gallery.bic.title": "BIC Color Festival · Gallery",
  "eventos.gallery.bic.sub": "Moments from the day the tribe painted Talatona with colour and attitude.",
  "eventos.gallery.bic.empty": "Photos coming soon. The team is uploading the gallery.",
  "eventos.gallery.nrp.empty": "Photos coming soon. The team is uploading the gallery.",
  "eventos.gallery.back": "← Back to Events"}
};

let currentLang = localStorage.getItem('arc-lang') || 'pt';

// Expose for catalog.js applyTexts / page scripts (const is not on window)
window.translations = translations;
window.currentLang = currentLang;

function setLanguage(lang) {
 if (!translations[lang]) return;
 currentLang = lang;
 window.currentLang = lang;
 localStorage.setItem('arc-lang', lang);
 document.documentElement.lang = lang;

 document.querySelectorAll('[data-i18n]').forEach(el => {
 const key = el.getAttribute('data-i18n');
 if (translations[lang][key] !== undefined) {
 el.innerHTML = translations[lang][key];
 }
 });

 document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
 const key = el.getAttribute('data-i18n-placeholder');
 if (translations[lang][key] !== undefined) {
 el.placeholder = translations[lang][key];
 }
 });

 document.querySelectorAll('.lang-toggle button').forEach(btn => {
 btn.classList.toggle('active', btn.dataset.lang === lang);
 });
}

document.querySelectorAll('.lang-toggle button').forEach(btn => {
 btn.addEventListener('click', () => {
 setLanguage(btn.dataset.lang);
 applyFeaturedPromo();
 applyDegrauPromo();
 });
});

setLanguage(currentLang);

/** BIC Color Festival ends end-of-day 21 Nov 2026 WAT → past mode from 22 Nov 00:00 +01 */
function isFeaturedEventPast() {
 return Date.now() >= new Date('2026-11-22T00:00:00+01:00').getTime();
}

function applyFeaturedPromo() {
 const past = isFeaturedEventPast();
 const lang = currentLang || 'pt';
 const t = translations[lang] || {};
 document.querySelectorAll('[data-featured-promo]').forEach(function (root) {
 root.setAttribute('data-mode', past ? 'past' : 'upcoming');
 root.querySelectorAll('[data-i18n]').forEach(function (el) {
 const key = el.getAttribute('data-i18n');
 if (!key || key.indexOf('promo.') !== 0) return;
 const pastKey = key.replace('promo.', 'promo.past.');
 const val = past && t[pastKey] !== undefined ? t[pastKey] : t[key];
 if (val !== undefined) el.innerHTML = val;
 });
 const primary = root.querySelector('[data-promo-primary]');
 const secondary = root.querySelector('[data-promo-secondary]');
 if (primary) {
 primary.href = past
 ? primary.getAttribute('data-href-past') || primary.href
 : primary.getAttribute('data-href-up') || primary.href;
 if (past) primary.removeAttribute('target');
 else primary.setAttribute('target', '_blank');
 }
 if (secondary) {
 secondary.href = past
 ? secondary.getAttribute('data-href-past') || secondary.href
 : secondary.getAttribute('data-href-up') || secondary.href;
 if (past) secondary.removeAttribute('target');
 else secondary.setAttribute('target', '_blank');
 }
 });
}
applyFeaturedPromo();
window.applyFeaturedPromo = applyFeaturedPromo;

/** Degrau a Degrau ends end-of-day 28 Nov 2026 WAT → past mode from 29 Nov 00:00 +01 */
function isDegrauPast() {
 return Date.now() >= new Date('2026-11-29T00:00:00+01:00').getTime();
}

function applyDegrauPromo() {
 const past = isDegrauPast();
 const lang = currentLang || 'pt';
 const t = translations[lang] || {};
 document.querySelectorAll('[data-degrau-promo]').forEach(function (root) {
 root.setAttribute('data-mode', past ? 'past' : 'upcoming');
 root.querySelectorAll('[data-i18n]').forEach(function (el) {
 const key = el.getAttribute('data-i18n');
 if (!key || key.indexOf('degrau.') !== 0) return;
 const pastKey = key.replace('degrau.', 'degrau.past.');
 const val = past && t[pastKey] !== undefined ? t[pastKey] : t[key];
 if (val !== undefined) el.innerHTML = val;
 });
 const primary = root.querySelector('[data-degrau-primary]');
 if (primary) {
 primary.href = past
 ? primary.getAttribute('data-href-past') || primary.href
 : primary.getAttribute('data-href-up') || primary.href;
 if (past) primary.removeAttribute('target');
 else primary.setAttribute('target', '_blank');
 }
 });
}
applyDegrauPromo();
window.applyDegrauPromo = applyDegrauPromo;

// Days until Attituders Let's Go (30 Oct 2026, 19:00 WAT)
(function updateDaysToEvent() {
 const eventDate = new Date('2026-10-30T19:00:00+01:00');
 const now = new Date();
 const msLeft = eventDate - now;
 const days = msLeft <= 0 ? 0 : Math.ceil(msLeft / (1000 * 60 * 60 * 24));
 const value = String(days);
 const homeEl = document.getElementById('daysToEvent');
 const roadmapEl = document.getElementById('roadmapDays');
 if (homeEl) homeEl.textContent = value;
 if (roadmapEl) roadmapEl.textContent = value;
 document.querySelectorAll('.js-days-to-event').forEach(el => {
 el.textContent = value;
 });
})();

// Hamburger / Mobile menu
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

function closeMobileMenu() {
 if (hamburger) hamburger.classList.remove('active');
 if (mobileMenu) mobileMenu.classList.remove('open');
 document.body.style.overflow = '';
}

if (hamburger && mobileMenu) {
 hamburger.addEventListener('click', () => {
 hamburger.classList.toggle('active');
 mobileMenu.classList.toggle('open');
 document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
 });

 mobileMenu.querySelectorAll('a').forEach(link => {
 link.addEventListener('click', closeMobileMenu);
 });

 const mobileClose = document.getElementById('mobileClose');
 if (mobileClose) {
 mobileClose.addEventListener('click', closeMobileMenu);
 }
}

// ─── PAST EVENTS CAROUSEL ───────────────────────────────────────────────────
(function () {
 const track = document.getElementById('pastTrack');
 const prevBtn = document.getElementById('pastPrev');
 const nextBtn = document.getElementById('pastNext');
 const dotsWrap = document.getElementById('pastDots');
 if (!track) return;

 const slides = track.querySelectorAll('.past-slide');
 const total = slides.length;
 let index = 0;
 let startX = 0;
 let isDragging = false;

 function slidesPerView() {
 if (window.innerWidth <= 600) return 1;
 if (window.innerWidth <= 900) return 1;
 if (window.innerWidth <= 1100) return 2;
 return 3;
 }

 function maxIndex() {
 return Math.max(0, total - slidesPerView());
 }

 function update() {
 const spv = slidesPerView();
 const slideWidth = slides[0].offsetWidth;
 const gap = 20;
 const offset = index * (slideWidth + gap);
 track.style.transform = `translateX(-${offset}px)`;

 // dots
 if (dotsWrap) {
 dotsWrap.innerHTML = '';
 const pages = maxIndex() + 1;
 for (let i = 0; i < pages; i++) {
 const dot = document.createElement('button');
 dot.className = 'carousel-dot' + (i === index ? ' active' : '');
 dot.setAttribute('aria-label', 'Slide ' + (i + 1));
 dot.addEventListener('click', () => {
 index = i;
 update();
 });
 dotsWrap.appendChild(dot);
 }
 }

 if (prevBtn) prevBtn.style.opacity = index === 0 ? '0.35' : '1';
 if (nextBtn) nextBtn.style.opacity = index >= maxIndex() ? '0.35' : '1';
 }

 if (prevBtn) {
 prevBtn.addEventListener('click', () => {
 index = Math.max(0, index - 1);
 update();
 });
 }
 if (nextBtn) {
 nextBtn.addEventListener('click', () => {
 index = Math.min(maxIndex(), index + 1);
 update();
 });
 }

 // Touch / swipe (horizontal only; lock axis after ~8px so vertical scroll still works)
 let startY = 0;
 let axisLocked = null; // 'h' | 'v' | null
 track.addEventListener('touchstart', (e) => {
 startX = e.touches[0].clientX;
 startY = e.touches[0].clientY;
 isDragging = true;
 axisLocked = null;
 }, { passive: true });

 track.addEventListener('touchmove', (e) => {
 if (!isDragging || !e.touches[0]) return;
 const dx = e.touches[0].clientX - startX;
 const dy = e.touches[0].clientY - startY;
 if (axisLocked === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
 axisLocked = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
 }
 if (axisLocked === 'h' && e.cancelable) {
 e.preventDefault();
 }
 }, { passive: false });

 track.addEventListener('touchend', (e) => {
 if (!isDragging) return;
 isDragging = false;
 if (axisLocked !== 'h') return;
 const diff = startX - e.changedTouches[0].clientX;
 if (Math.abs(diff) > 30) {
 if (diff > 0) index = Math.min(maxIndex(), index + 1);
 else index = Math.max(0, index - 1);
 update();
 }
 axisLocked = null;
 }, { passive: true });

 window.addEventListener('resize', () => {
 index = Math.min(index, maxIndex());
 update();
 });

 // Init after images/layout
 window.addEventListener('load', update);
 update();
})();

// ─── LOJA CART + PANEL + CHECKOUT (localStorage) ───────────────────────────
(function () {
 const CART_KEY = 'arc-cart';
 const WA_NUMBER = '244932826818';
 const MAX_QTY = 99; // max units per product line
 /** Flat shipping fee (Kz) when cart has at least one item */
 const SHIPPING_FEE = 4000;
 const PRODUCT_IMAGES = {
 tank: 'images/product-tank.jpg',
 socks: 'images/product-socks.jpg',
 'shorts-black': 'images/product-shorts-black.jpg',
 'shorts-white': 'images/product-shorts-white.jpg',
 visor: 'images/product-visor.jpg',
 jacket: 'images/product-jacket.jpg',
 'shorts-2in1': 'images/product-shorts-2in1.jpg'
 };
 const grid = document.getElementById('productsGrid');
 const isShop = !!grid;
 const isCheckout = !!document.getElementById('checkoutCartList');
 const CART_API = 'https://attitude-run-club-publish.workersdevao.workers.dev';

 // Contact form runs on contacto page (not shop/checkout) · bind before early return
 const contactFormEarly = document.getElementById('contactForm');
 if (contactFormEarly) {
 contactFormEarly.addEventListener('submit', async (e) => {
 e.preventDefault();
 const name = (document.getElementById('contactName') || {}).value || '';
 const email = (document.getElementById('contactEmail') || {}).value || '';
 const phone = (document.getElementById('contactPhone') || {}).value || '';
 const message = (document.getElementById('contactMsg') || {}).value || '';
 const statusEl = document.getElementById('contactStatus');
 const btn = document.getElementById('contactSubmit');
 const t = (key, fallback) =>
 (translations[currentLang] && translations[currentLang][key]) || fallback;

 if (!name.trim() || !message.trim()) {
 if (statusEl) {
 statusEl.style.color = '#e74c3c';
 statusEl.textContent = currentLang === 'en'
 ? 'Name and message are required.'
 : 'Nome e mensagem são obrigatórios.';
 }
 return;
 }

 if (btn) btn.disabled = true;
 if (statusEl) {
 statusEl.style.color = 'var(--muted, #9a9a9a)';
 statusEl.textContent = currentLang === 'en' ? 'Sending…' : 'A enviar…';
 }

 try {
 const res = await fetch(CART_API + '/submit', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 type: 'contact',
 source: 'contacto',
 name: name.trim(),
 email: email.trim(),
 phone: phone.trim(),
 message: message.trim(),
 }),
 });
 const data = await res.json().catch(() => ({}));
 if (!res.ok || !data.ok) throw new Error(data.error || 'fail');
 if (statusEl) {
 statusEl.style.color = '#2ecc71';
 statusEl.textContent = t(
 'contacto.form.ok',
 currentLang === 'en'
 ? 'Message sent. The team will reply soon.'
 : 'Mensagem enviada. A equipa responde em breve.'
 );
 }
 contactFormEarly.reset();
 } catch (_) {
 if (statusEl) {
 statusEl.style.color = '#e74c3c';
 statusEl.textContent = t(
 'contacto.form.err',
 currentLang === 'en'
 ? 'Could not send. Try again or use WhatsApp.'
 : 'Não foi possível enviar. Tenta de novo ou usa o WhatsApp.'
 );
 }
 }
 if (btn) btn.disabled = false;
 });
 }

 if (!isShop && !isCheckout) return;

 const mobileBar = document.getElementById('mobileCartBar');
 const mobileCount = document.getElementById('mobileCartCount');
 const mobileTotal = document.getElementById('mobileCartTotal');
 const panel = document.getElementById('cartPanel');
 const overlay = document.getElementById('cartOverlay');
 const panelList = document.getElementById('cartPanelList');
 const panelTotal = document.getElementById('cartPanelTotal');
 const checkoutList = document.getElementById('checkoutCartList');
 const checkoutTotal = document.getElementById('checkoutCartTotal');
 const waBtn = document.getElementById('checkoutWhatsApp');

 function loadCart() {
 try {
 const raw = localStorage.getItem(CART_KEY);
 const data = raw ? JSON.parse(raw) : [];
 if (!Array.isArray(data)) return [];
 // Backfill image for items saved before this feature
 return data.map(item => {
 if (!item.image && item.id && PRODUCT_IMAGES[item.id]) {
 item.image = PRODUCT_IMAGES[item.id];
 }
 return item;
 });
 } catch (e) {
 return [];
 }
 }

 function itemImage(item) {
 if (item.image) return item.image;
 if (item.id && PRODUCT_IMAGES[item.id]) return PRODUCT_IMAGES[item.id];
 return 'images/logo.jpg';
 }

 function saveCart(cart) {
 localStorage.setItem(CART_KEY, JSON.stringify(cart));
 }

 let cart = loadCart();

 function formatKz(n) {
 return n.toLocaleString('pt-AO') + ' Kz';
 }

 function t(key, fallback) {
 return (translations[currentLang] && translations[currentLang][key]) || fallback;
 }

 function cartQty() {
 return cart.reduce((s, i) => s + i.qty, 0);
 }

 function cartSum() {
 return cart.reduce((s, i) => s + i.price * i.qty, 0);
 }

 function shippingFee() {
 return cart.length > 0 ? SHIPPING_FEE : 0;
 }

 function orderTotal() {
 return cartSum() + shippingFee();
 }

 function productName(card) {
 const lang = currentLang || 'pt';
 return lang === 'en'
 ? (card.dataset.nameEn || card.dataset.namePt || '')
 : (card.dataset.namePt || card.dataset.nameEn || '');
 }

 function openPanel() {
 if (!panel) return;
 panel.classList.add('open');
 panel.setAttribute('aria-hidden', 'false');
 if (overlay) {
 overlay.hidden = false;
 overlay.classList.add('visible');
 }
 document.body.style.overflow = 'hidden';
 }

 function closePanel() {
 if (!panel) return;
 panel.classList.remove('open');
 panel.setAttribute('aria-hidden', 'true');
 if (overlay) {
 overlay.classList.remove('visible');
 overlay.hidden = true;
 }
 document.body.style.overflow = '';
 }

 function updateMobileBar() {
 const qty = cartQty();
 const total = cartSum();
 if (mobileBar) {
 if (qty > 0) {
 mobileBar.classList.add('visible');
 document.body.classList.add('has-mobile-cart');
 } else {
 mobileBar.classList.remove('visible');
 document.body.classList.remove('has-mobile-cart');
 }
 }
 if (mobileCount) {
 const unit = qty === 1 ? t('loja.mobile.item', 'item') : t('loja.mobile.items', 'itens');
 mobileCount.textContent = qty + ' ' + unit;
 }
 if (mobileTotal) mobileTotal.textContent = formatKz(total);
 }

 function updateCheckoutTotals() {
 const subEl = document.getElementById('checkoutCartSubtotal');
 const shipEl = document.getElementById('checkoutCartShipping');
 const sub = cartSum();
 const ship = shippingFee();
 if (subEl) subEl.textContent = formatKz(sub);
 if (shipEl) {
 shipEl.textContent =
 ship > 0
 ? t('loja.cart.shippingFee', 'Taxa fixa: 4.000 Kz')
 : t('loja.cart.shippingNone', '—');
 }
 if (checkoutTotal) checkoutTotal.textContent = formatKz(sub + ship);
 }

 function updateTotalsOnly() {
 if (panelTotal) panelTotal.textContent = formatKz(cartSum());
 updateCheckoutTotals();
 updateMobileBar();
 }

 /** Update qty + line price in existing DOM · keeps <img> in place (no reload). */
 function patchLineQty(idx) {
 const item = cart[idx];
 if (!item) return;
 const lineTotal = formatKz(item.price * item.qty);
 document.querySelectorAll('.cart-line').forEach(li => {
 const stepper = li.querySelector('.cart-qty-stepper');
 if (!stepper) return;
 if (parseInt(stepper.getAttribute('data-idx'), 10) !== idx) return;
 const val = stepper.querySelector('.qty-value');
 if (val) val.textContent = String(item.qty);
 const priceEl = li.querySelector('.cart-item-price');
 if (priceEl) priceEl.textContent = lineTotal;
 });
 updateTotalsOnly();
 }

 function bindListActions(listEl) {
 if (!listEl) return;

 listEl.querySelectorAll('.cart-item-remove').forEach(btn => {
 btn.addEventListener('click', () => {
 const i = parseInt(btn.getAttribute('data-idx'), 10);
 cart.splice(i, 1);
 saveCart(cart);
 renderAll(); // structure changed · full re-render
 });
 });

 listEl.querySelectorAll('.cart-qty-stepper').forEach(stepper => {
 const idx = parseInt(stepper.getAttribute('data-idx'), 10);
 const minus = stepper.querySelector('.qty-minus');
 const plus = stepper.querySelector('.qty-plus');
 if (minus) {
 minus.addEventListener('click', () => {
 if (!cart[idx]) return;
 if (cart[idx].qty > 1) {
 cart[idx].qty -= 1;
 saveCart(cart);
 patchLineQty(idx); // in-place · images stay
 } else {
 cart.splice(idx, 1);
 saveCart(cart);
 renderAll();
 }
 });
 }
 if (plus) {
 plus.addEventListener('click', () => {
 if (cart[idx] && cart[idx].qty < MAX_QTY) {
 cart[idx].qty += 1;
 saveCart(cart);
 patchLineQty(idx); // in-place · images stay
 }
 });
 }
 });
 }

 function renderList(listEl, totalEl, options) {
 if (!listEl) return;
 const opts = options || {};
 const emptyText = t('loja.cart.empty', 'Nenhum produto adicionado.');

 if (cart.length === 0) {
 listEl.innerHTML = '<li class="cart-empty">' + emptyText + '</li>';
 if (totalEl) totalEl.textContent = '0 Kz';
 return;
 }

 listEl.innerHTML = '';
 cart.forEach((item, idx) => {
 const li = document.createElement('li');
 li.className = 'cart-line';
 const lineTotal = formatKz(item.price * item.qty);
 const imgSrc = itemImage(item);
 const thumb =
 '<div class="cart-item-thumb">' +
 '<img src="' + imgSrc + '" alt="' + (item.name || '') + '" loading="lazy" decoding="async">' +
 '</div>';

 if (opts.editable) {
 li.innerHTML =
 thumb +
 '<div class="cart-item-body">' +
 '<div class="cart-item-top">' +
 '<div class="cart-item-info">' +
 '<span class="cart-item-name">' + item.name + '</span>' +
 '<span class="cart-item-meta">' + item.size + (item.color ? ' · ' + item.color : '') + '</span>' +
 '</div>' +
 '<span class="cart-item-price">' + lineTotal + '</span>' +
 '<button type="button" class="cart-item-remove" data-idx="' + idx + '" aria-label="Remover">×</button>' +
 '</div>' +
 '<div class="qty-stepper cart-qty-stepper" data-idx="' + idx + '">' +
 '<button type="button" class="qty-btn qty-minus" aria-label="Diminuir">−</button>' +
 '<span class="qty-value">' + item.qty + '</span>' +
 '<button type="button" class="qty-btn qty-plus" aria-label="Aumentar">+</button>' +
 '</div>' +
 '</div>';
 } else {
 li.innerHTML =
 thumb +
 '<div class="cart-item-body">' +
 '<div class="cart-item-top">' +
 '<div class="cart-item-info">' +
 '<span class="cart-item-name">' + item.name + '</span>' +
 '<span class="cart-item-meta">' + item.size + (item.color ? ' · ' + item.color : '') + ' · ×' + item.qty + '</span>' +
 '</div>' +
 '<span class="cart-item-price">' + lineTotal + '</span>' +
 '<button type="button" class="cart-item-remove" data-idx="' + idx + '" aria-label="Remover">×</button>' +
 '</div>' +
 '</div>';
 }
 listEl.appendChild(li);
 });

 if (totalEl) totalEl.textContent = formatKz(cartSum());
 bindListActions(listEl);
 }

 function renderAll() {
 renderList(panelList, panelTotal, { editable: true });
 renderList(checkoutList, null, { editable: true });
 updateCheckoutTotals();
 updateMobileBar();
 }

 // Bind quantity steppers + add-to-cart + colour swatches on product cards
 function bindShopCards() {
 if (!isShop || !grid) return;

 grid.querySelectorAll('.qty-stepper').forEach(stepper => {
 if (stepper.dataset.bound === '1') return;
 stepper.dataset.bound = '1';
 const input = stepper.querySelector('.product-qty');
 const minus = stepper.querySelector('.qty-minus');
 const plus = stepper.querySelector('.qty-plus');
 if (!input) return;

 function setQty(n) {
 n = Math.max(1, Math.min(MAX_QTY, n));
 input.value = String(n);
 }

 if (minus) minus.addEventListener('click', () => setQty(parseInt(input.value, 10) - 1));
 if (plus) plus.addEventListener('click', () => setQty(parseInt(input.value, 10) + 1));
 });

 // Colour swatches → hidden select
 grid.querySelectorAll('.color-swatches').forEach(wrap => {
 if (wrap.dataset.bound === '1') return;
 wrap.dataset.bound = '1';
 const card = wrap.closest('.product-card');
 const select = card ? card.querySelector('.product-color') : null;
 wrap.querySelectorAll('.color-swatch').forEach(btn => {
 btn.addEventListener('click', () => {
 wrap.querySelectorAll('.color-swatch').forEach(b => {
 b.classList.remove('is-active');
 b.setAttribute('aria-pressed', 'false');
 });
 btn.classList.add('is-active');
 btn.setAttribute('aria-pressed', 'true');
 if (select) select.value = btn.dataset.color || '';
 });
 });
 });

 // Quick view buttons
 grid.querySelectorAll('.product-quick-btn').forEach(btn => {
 if (btn.dataset.bound === '1') return;
 btn.dataset.bound = '1';
 btn.addEventListener('click', (e) => {
 e.preventDefault();
 e.stopPropagation();
 const id = btn.getAttribute('data-quick');
 if (window.ARCShop && typeof ARCShop.openQuickView === 'function') {
 ARCShop.openQuickView(id);
 }
 });
 });

 grid.querySelectorAll('.product-card').forEach(card => {
 const addBtn = card.querySelector('.product-add');
 if (!addBtn || addBtn.dataset.bound === '1') return;
 addBtn.dataset.bound = '1';
 addBtn.addEventListener('click', () => {
 const id = card.dataset.id;
 const price = parseInt(card.dataset.price, 10) || 0;
 const sizeEl = card.querySelector('.product-size');
 const colorEl = card.querySelector('.product-color');
 const qtyEl = card.querySelector('.product-qty');
 const size = sizeEl ? sizeEl.value : ' · ';
 const color = (colorEl && colorEl.value) ? colorEl.value : '';
 let qty = qtyEl ? parseInt(qtyEl.value, 10) : 1;
 if (isNaN(qty) || qty < 1) qty = 1;
 if (qty > MAX_QTY) qty = MAX_QTY;

 const name = productName(card);
 const imgEl = card.querySelector('.product-img-wrap img');
 let image = PRODUCT_IMAGES[id] || '';
 if (imgEl && imgEl.getAttribute('src')) {
 image = imgEl.getAttribute('src');
 }
 const existing = cart.find(c => c.id === id && c.size === size && (c.color || '') === color);
 if (existing) {
 existing.qty = Math.min(MAX_QTY, existing.qty + qty);
 if (!existing.image && image) existing.image = image;
 } else {
 cart.push({ id, name, size, color, qty, price, image });
 }
 saveCart(cart);

 addBtn.classList.add('added');
 const prev = addBtn.innerHTML;
 addBtn.innerHTML = currentLang === 'en' ? 'Added' : 'Adicionado';
 setTimeout(() => {
 addBtn.classList.remove('added');
 addBtn.innerHTML = prev;
 if (addBtn.hasAttribute('data-i18n') && translations[currentLang]) {
 const key = addBtn.getAttribute('data-i18n');
 if (translations[currentLang][key]) addBtn.innerHTML = translations[currentLang][key];
 }
 }, 1000);

 renderAll();
 openPanel();
 });
 });
 }

 // Expose add-to-cart helper for quick view
 window.ARCCartAdd = function (item) {
 if (!item || !item.id) return;
 cart = loadCart();
 const existing = cart.find(
 (c) => c.id === item.id && c.size === item.size && (c.color || '') === (item.color || '')
 );
 if (existing) {
 existing.qty = Math.min(MAX_QTY, existing.qty + (item.qty || 1));
 if (!existing.image && item.image) existing.image = item.image;
 } else {
 cart.push({
 id: item.id,
 name: item.name,
 size: item.size || ' · ',
 color: item.color || '',
 qty: Math.min(MAX_QTY, item.qty || 1),
 price: item.price || 0,
 image: item.image || '',
 });
 }
 saveCart(cart);
 renderAll();
 openPanel();
 };

 // Toolbar cart badge + open
 function updateShopBadge() {
 const badge = document.getElementById('shopCartBadge');
 const n = cartQty();
 if (badge) {
 if (n > 0) {
 badge.hidden = false;
 badge.textContent = String(n);
 } else {
 badge.hidden = true;
 }
 }
 }
 const _renderAll = renderAll;
 renderAll = function () {
 _renderAll();
 updateShopBadge();
 };
 const toolbarCart = document.getElementById('shopToolbarCart');
 if (toolbarCart) toolbarCart.addEventListener('click', openPanel);

 if (isShop) {
 bindShopCards();
 // Re-bind after catalog.js renders products dynamically
 grid.addEventListener('arc:products-rendered', bindShopCards);
 }

 // Panel open / close
 const openBtn = document.getElementById('openCartPanel');
 if (openBtn) openBtn.addEventListener('click', openPanel);
 const closeBtn = document.getElementById('cartPanelClose');
 if (closeBtn) closeBtn.addEventListener('click', closePanel);
 const continueBtn = document.getElementById('cartPanelContinue');
 if (continueBtn) continueBtn.addEventListener('click', closePanel);
 if (overlay) overlay.addEventListener('click', closePanel);
 document.addEventListener('keydown', (e) => {
 if (e.key === 'Escape') closePanel();
 });

 // WhatsApp checkout + save order to admin inbox
 if (waBtn) {
 // Status line under the button (create if missing)
 let checkoutStatus = document.getElementById('checkoutStatus');
 if (!checkoutStatus) {
 checkoutStatus = document.createElement('p');
 checkoutStatus.id = 'checkoutStatus';
 checkoutStatus.setAttribute('role', 'status');
 checkoutStatus.style.cssText = 'font-size:13px;margin-top:12px;min-height:1.2em;';
 waBtn.insertAdjacentElement('afterend', checkoutStatus);
 }

 waBtn.addEventListener('click', async () => {
 cart = loadCart();
 if (cart.length === 0) {
 checkoutStatus.style.color = '#e74c3c';
 checkoutStatus.textContent = currentLang === 'en'
 ? 'Add at least one product.'
 : 'Adiciona pelo menos um produto.';
 return;
 }
 const nameEl = document.getElementById('checkoutName');
 const phoneEl = document.getElementById('checkoutPhone');
 const emailEl = document.getElementById('checkoutEmail');
 const countryEl = document.getElementById('checkoutCountry');
 const addressEl = document.getElementById('checkoutAddress');
 const address2El = document.getElementById('checkoutAddress2');
 const cityEl = document.getElementById('checkoutCity');
 const provinceEl = document.getElementById('checkoutProvince');
 const notesEl = document.getElementById('checkoutNotes');
 const name = (nameEl || {}).value || '';
 const phone = (phoneEl || {}).value || '';
 const email = (emailEl || {}).value || '';
 const country = (countryEl || {}).value || '';
 const address = (addressEl || {}).value || '';
 const address2 = (address2El || {}).value || '';
 const city = (cityEl || {}).value || '';
 const province = (provinceEl || {}).value || '';
 const notes = (notesEl || {}).value || '';

 if (!name.trim() || !phone.trim()) {
 checkoutStatus.style.color = '#e74c3c';
 checkoutStatus.textContent = currentLang === 'en'
 ? 'Please fill in your name and phone number.'
 : 'Preenche o nome e o telefone.';
 return;
 }
 if (!country.trim() || !address.trim() || !city.trim() || !province.trim()) {
 checkoutStatus.style.color = '#e74c3c';
 checkoutStatus.textContent = t(
 'loja.form.addrRequired',
 currentLang === 'en'
 ? 'Please fill in address, locality, province and country.'
 : 'Preenche morada, localidade, província e país.'
 );
 return;
 }
 const payBank = document.getElementById('checkoutPayBank');
 if (!payBank || !payBank.checked) {
 checkoutStatus.style.color = '#e74c3c';
 checkoutStatus.textContent = t(
 'loja.pay.required',
 currentLang === 'en'
 ? 'Select a payment method (bank transfer).'
 : 'Selecciona o método de pagamento (transferência bancária).'
 );
 return;
 }

 const subtotal = cartSum();
 const shipping = shippingFee();
 const total = subtotal + shipping;
 const lines = cart.map((item) => {
 return (
 '• ' +
 item.name +
 ' | ' +
 item.size +
 (item.color ? ' | ' + item.color : '') +
 ' | x' +
 item.qty +
 ' | ' +
 formatKz(item.price * item.qty)
 );
 });

 const header =
 currentLang === 'en'
 ? 'Hello! I would like to order from Attitude Sportwear:'
 : 'Olá! Gostaria de encomendar na Attitude Sportwear:';
 const subLine =
 (currentLang === 'en' ? 'Subtotal: ' : 'Subtotal: ') + formatKz(subtotal);
 const shipLine =
 (currentLang === 'en' ? 'Shipping (flat): ' : 'Envio (taxa fixa): ') +
 formatKz(shipping);
 const totalLine =
 (currentLang === 'en' ? 'Estimated total: ' : 'Total estimado: ') +
 formatKz(total);
 const payLine =
 currentLang === 'en'
 ? 'Payment: Bank transfer (BANCO KEVE)'
 : 'Pagamento: Transferência bancária (BANCO KEVE)';
 const clientBlock =
 (currentLang === 'en' ? 'Name: ' : 'Nome: ') +
 name.trim() +
 '\n' +
 (currentLang === 'en' ? 'Phone: ' : 'Telefone: ') +
 phone.trim() +
 '\n' +
 (email.trim()
 ? (currentLang === 'en' ? 'Email: ' : 'Email: ') + email.trim() + '\n'
 : '') +
 (currentLang === 'en' ? 'Country: ' : 'País: ') +
 country.trim() +
 '\n' +
 (currentLang === 'en' ? 'Address: ' : 'Morada: ') +
 address.trim() +
 (address2.trim() ? ', ' + address2.trim() : '') +
 '\n' +
 (currentLang === 'en' ? 'Locality: ' : 'Localidade: ') +
 city.trim() +
 '\n' +
 (currentLang === 'en' ? 'Province: ' : 'Província: ') +
 province.trim() +
 '\n' +
 (notes.trim()
 ? (currentLang === 'en' ? 'Notes: ' : 'Notas: ') + notes.trim() + '\n'
 : '');

 const message =
 header +
 '\n\n' +
 lines.join('\n') +
 '\n\n' +
 subLine +
 '\n' +
 shipLine +
 '\n' +
 totalLine +
 '\n' +
 payLine +
 '\n\n' +
 clientBlock;

 waBtn.disabled = true;
 checkoutStatus.style.color = 'var(--muted, #9a9a9a)';
 checkoutStatus.textContent =
 currentLang === 'en' ? 'Sending order…' : 'A enviar pedido…';

 let saved = false;
 try {
 const res = await fetch(CART_API + '/submit', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 type: 'order',
 source: 'checkout',
 name: name.trim(),
 phone: phone.trim(),
 email: email.trim(),
 country: country.trim(),
 address: address.trim(),
 address2: address2.trim(),
 city: city.trim(),
 province: province.trim(),
 notes: notes.trim(),
 paymentMethod: 'bank_transfer',
 shipping: shipping,
 subtotal: subtotal,
 items: cart.map((item) => ({
 id: item.id || '',
 name: item.name,
 size: item.size,
 color: item.color || '',
 qty: item.qty,
 price: item.price,
 })),
 total,
 }),
 });
 const data = await res.json().catch(() => ({}));
 saved = res.ok && data.ok;
 } catch (_) {
 saved = false;
 }

 // Always open WhatsApp with the order
 const url =
 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(message);
 window.open(url, '_blank', 'noopener');

 if (saved) {
 checkoutStatus.style.color = '#2ecc71';
 checkoutStatus.textContent =
 currentLang === 'en'
 ? 'Order saved. WhatsApp opened · we will confirm with you.'
 : 'Pedido guardado. WhatsApp aberto · confirmamos contigo.';
 cart = [];
 saveCart(cart);
 if (nameEl) nameEl.value = '';
 if (phoneEl) phoneEl.value = '';
 if (emailEl) emailEl.value = '';
 if (countryEl) countryEl.value = '';
 if (addressEl) addressEl.value = '';
 if (address2El) address2El.value = '';
 if (cityEl) cityEl.value = '';
 if (provinceEl) provinceEl.value = '';
 if (notesEl) notesEl.value = '';
 renderAll();
 setTimeout(() => {
 checkoutStatus.textContent =
 currentLang === 'en'
 ? 'You can add more products from the shop anytime.'
 : 'Podes adicionar mais produtos na loja quando quiseres.';
 }, 4000);
 } else {
 checkoutStatus.style.color = '#f1c40f';
 checkoutStatus.textContent =
 currentLang === 'en'
 ? 'WhatsApp opened, but saving to the panel failed. Message us on WhatsApp.'
 : 'WhatsApp aberto, mas falhou gravar no painel. Fala no WhatsApp.';
 }

 waBtn.disabled = false;
 });
 }

 renderAll();
})();

// ─── SHOP: search, chips, sort, load more, quick view ───────────────────────
(function (global) {
 'use strict';

 const PAGE_SIZE = 12;
 let allProducts = [];
 let pathPrefix = '';
 let filtered = [];
 let visibleCount = PAGE_SIZE;
 let state = { q: '', cat: 'all', sort: 'order' };
 let qvProduct = null;

 function t(key, fallback) {
 const lang = global.currentLang || 'pt';
 const dict = global.translations && global.translations[lang];
 return (dict && dict[key]) || fallback || key;
 }

 function catLabel(key) {
 const meta = (global.ARCCatalog && ARCCatalog.CATEGORY_META) || {};
 const m = meta[key];
 if (!m) return key;
 return (global.currentLang === 'en' ? m.en : m.pt) || key;
 }

 function normalize(s) {
 return String(s || '')
 .toLowerCase()
 .normalize('NFD')
 .replace(/[\u0300-\u036f]/g, '');
 }

 function getFiltered() {
 let list = allProducts.slice();
 const q = normalize(state.q).trim();
 if (q) {
 list = list.filter((p) => {
 const blob = normalize(
 [p.name_pt, p.name_en, p.desc_pt, p.desc_en, p.id].filter(Boolean).join(' ')
 );
 return blob.includes(q);
 });
 }
 if (state.cat && state.cat !== 'all') {
 list = list.filter((p) => {
 const c = p.category || (ARCCatalog && ARCCatalog.inferCategory(p)) || 'outros';
 return c === state.cat;
 });
 }
 const lang = global.currentLang || 'pt';
 list.sort((a, b) => {
 switch (state.sort) {
 case 'price-asc':
 return (a.price || 0) - (b.price || 0);
 case 'price-desc':
 return (b.price || 0) - (a.price || 0);
 case 'name-asc': {
 const na = lang === 'en' ? a.name_en || a.name_pt : a.name_pt || a.name_en;
 const nb = lang === 'en' ? b.name_en || b.name_pt : b.name_pt || b.name_en;
 return String(na).localeCompare(String(nb), lang === 'en' ? 'en' : 'pt');
 }
 case 'name-desc': {
 const na = lang === 'en' ? a.name_en || a.name_pt : a.name_pt || a.name_en;
 const nb = lang === 'en' ? b.name_en || b.name_pt : b.name_pt || b.name_en;
 return String(nb).localeCompare(String(na), lang === 'en' ? 'en' : 'pt');
 }
 default:
 return (a.order || 0) - (b.order || 0);
 }
 });
 return list;
 }

 function buildChips() {
 const el = document.getElementById('shopChips');
 if (!el) return;
 const counts = {};
 allProducts.forEach((p) => {
 const c = p.category || (ARCCatalog && ARCCatalog.inferCategory(p)) || 'outros';
 counts[c] = (counts[c] || 0) + 1;
 });
 const order = ['all', 'shorts', 'conjuntos', 'tops', 'bottoms', 'outerwear', 'acessorios', 'kids', 'outros'];
 const keys = order.filter((k) => k === 'all' || counts[k]);
 el.innerHTML = keys
 .map((k) => {
 const n = k === 'all' ? allProducts.length : counts[k] || 0;
 const active = state.cat === k ? ' is-active' : '';
 return `<button type="button" class="shop-chip${active}" data-cat="${k}" role="tab" aria-selected="${state.cat === k}">${catLabel(k)} <span class="shop-chip-n">${n}</span></button>`;
 })
 .join('');
 el.querySelectorAll('.shop-chip').forEach((btn) => {
 btn.addEventListener('click', () => {
 state.cat = btn.getAttribute('data-cat') || 'all';
 visibleCount = PAGE_SIZE;
 render();
 });
 });
 }

 function updateMeta() {
 const results = document.getElementById('shopResults');
 const clearBtn = document.getElementById('shopClear');
 const empty = document.getElementById('shopEmpty');
 const loadWrap = document.getElementById('shopLoadMoreWrap');
 const total = filtered.length;
 const shown = Math.min(visibleCount, total);
 const hasFilter = !!(state.q.trim() || (state.cat && state.cat !== 'all'));

 if (results) {
 if (total === 0) {
 results.textContent = '';
 } else if (shown < total) {
 results.textContent = t('loja.resultsFiltered', '{shown} de {total}')
 .replace('{shown}', String(shown))
 .replace('{total}', String(total));
 } else if (total === 1) {
 results.textContent = t('loja.resultsOne', '1 produto');
 } else {
 results.textContent = t('loja.results', '{n} produtos').replace('{n}', String(total));
 }
 }
 if (clearBtn) clearBtn.hidden = !hasFilter;
 if (empty) empty.hidden = total > 0;
 if (loadWrap) loadWrap.hidden = shown >= total || total === 0;

 // search placeholder i18n
 const search = document.getElementById('shopSearch');
 if (search) search.placeholder = t('loja.search.ph', 'Pesquisar produtos…');
 }

 function render() {
 filtered = getFiltered();
 buildChips();
 const slice = filtered.slice(0, visibleCount);
 const grid = document.getElementById('productsGrid');
 if (grid && ARCCatalog) {
 if (slice.length === 0) {
 grid.innerHTML = '';
 } else {
 ARCCatalog.renderProductGrid(slice, pathPrefix);
 }
 }
 updateMeta();
 }

 function clearFilters() {
 state.q = '';
 state.cat = 'all';
 state.sort = 'order';
 visibleCount = PAGE_SIZE;
 const search = document.getElementById('shopSearch');
 const sort = document.getElementById('shopSort');
 if (search) search.value = '';
 if (sort) sort.value = 'order';
 render();
 }

 function openQuickView(id) {
 const p = allProducts.find((x) => x.id === id);
 if (!p) return;
 qvProduct = p;
 const lang = global.currentLang || 'pt';
 const name = lang === 'en' ? p.name_en || p.name_pt : p.name_pt || p.name_en;
 const desc = lang === 'en' ? p.desc_en || p.desc_pt : p.desc_pt || p.desc_en;
 const cat = p.category || (ARCCatalog && ARCCatalog.inferCategory(p)) || '';
 const modal = document.getElementById('qvModal');
 const overlay = document.getElementById('qvOverlay');
 const img = document.getElementById('qvImg');
 const nameEl = document.getElementById('qvName');
 const descEl = document.getElementById('qvDesc');
 const priceEl = document.getElementById('qvPrice');
 const catEl = document.getElementById('qvCat');
 const sizeEl = document.getElementById('qvSize');
 const colorEl = document.getElementById('qvColor');
 const swatchesEl = document.getElementById('qvSwatches');
 const qtyEl = document.getElementById('qvQty');

 if (img) {
 let src = (p.image || '').trim();
 if (!src) {
 src =
 'data:image/svg+xml,' +
 encodeURIComponent(
 '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect fill="%23111111" width="600" height="600"/></svg>'
 );
 } else if (!/^https?:\/\//i.test(src) && !src.startsWith(pathPrefix) && !src.startsWith('/')) {
 if (src.startsWith('images/')) src = pathPrefix + src;
 else src = pathPrefix + 'images/' + src.replace(/^.*\//, '');
 }
 img.src = src;
 img.alt = name || '';
 }
 if (nameEl) nameEl.textContent = name || '';
 if (descEl) descEl.textContent = desc || '';
 if (priceEl)
 priceEl.innerHTML =
 (Number(p.price) || 0).toLocaleString('pt-AO') + ' <span>Kz</span>';
 if (catEl) catEl.textContent = cat ? catLabel(cat) : '';

 const sizes = p.sizes && p.sizes.length ? p.sizes : ['Único'];
 if (sizeEl) {
 sizeEl.innerHTML = sizes
 .map((s, i) => `<option value="${s}"${i === 0 ? ' selected' : ''}>${s}</option>`)
 .join('');
 }
 const colors = p.colors && p.colors.length ? p.colors : [];
 if (colorEl) {
 colorEl.innerHTML = colors.length
 ? colors
 .map((c, i) => `<option value="${c}"${i === 0 ? ' selected' : ''}>${c}</option>`)
 .join('')
 : '<option value="">·</option>';
 }
 if (swatchesEl) {
 if (colors.length && ARCCatalog) {
 swatchesEl.innerHTML = colors
 .map((c, ci) => {
 const hex = ARCCatalog.colorHex(c);
 const light = ['#f2f2f2', '#e8e4dc', '#a8a8a8', '#c4b09a', '#c9a227'].includes(hex);
 return `<button type="button" class="color-swatch${ci === 0 ? ' is-active' : ''}${light ? ' is-light' : ''}" data-color="${c}" title="${c}" style="--swatch:${hex}" aria-pressed="${ci === 0}"></button>`;
 })
 .join('');
 swatchesEl.querySelectorAll('.color-swatch').forEach((btn) => {
 btn.addEventListener('click', () => {
 swatchesEl.querySelectorAll('.color-swatch').forEach((b) => {
 b.classList.remove('is-active');
 b.setAttribute('aria-pressed', 'false');
 });
 btn.classList.add('is-active');
 btn.setAttribute('aria-pressed', 'true');
 if (colorEl) colorEl.value = btn.dataset.color || '';
 });
 });
 } else {
 swatchesEl.innerHTML = '';
 }
 }
 if (qtyEl) qtyEl.value = '1';

 if (modal) {
 modal.hidden = false;
 modal.classList.add('open');
 }
 if (overlay) {
 overlay.hidden = false;
 overlay.classList.add('open');
 }
 document.body.classList.add('qv-open');
 }

 function closeQuickView() {
 const modal = document.getElementById('qvModal');
 const overlay = document.getElementById('qvOverlay');
 if (modal) {
 modal.classList.remove('open');
 modal.hidden = true;
 }
 if (overlay) {
 overlay.classList.remove('open');
 overlay.hidden = true;
 }
 document.body.classList.remove('qv-open');
 qvProduct = null;
 }

 function init(products, prefix) {
 allProducts = (products || []).map((p) => ({
 ...p,
 category: p.category || (ARCCatalog && ARCCatalog.inferCategory(p)) || 'outros',
 }));
 pathPrefix = prefix != null ? prefix : '';
 visibleCount = PAGE_SIZE;
 state = { q: '', cat: 'all', sort: 'order' };

 const search = document.getElementById('shopSearch');
 const sort = document.getElementById('shopSort');
 const clearBtn = document.getElementById('shopClear');
 const emptyClear = document.getElementById('shopEmptyClear');
 const loadMore = document.getElementById('shopLoadMore');

 if (search) {
 let timer;
 search.addEventListener('input', () => {
 clearTimeout(timer);
 timer = setTimeout(() => {
 state.q = search.value || '';
 visibleCount = PAGE_SIZE;
 render();
 }, 180);
 });
 }
 if (sort) {
 sort.addEventListener('change', () => {
 state.sort = sort.value || 'order';
 visibleCount = PAGE_SIZE;
 render();
 });
 }
 if (clearBtn) clearBtn.addEventListener('click', clearFilters);
 if (emptyClear) emptyClear.addEventListener('click', clearFilters);
 if (loadMore) {
 loadMore.addEventListener('click', () => {
 visibleCount += PAGE_SIZE;
 render();
 });
 }

 // Quick view controls
 const qvClose = document.getElementById('qvClose');
 const qvOverlay = document.getElementById('qvOverlay');
 const qvMinus = document.getElementById('qvMinus');
 const qvPlus = document.getElementById('qvPlus');
 const qvQty = document.getElementById('qvQty');
 const qvAdd = document.getElementById('qvAdd');
 if (qvClose) qvClose.addEventListener('click', closeQuickView);
 if (qvOverlay) qvOverlay.addEventListener('click', closeQuickView);
 if (qvMinus && qvQty) {
 qvMinus.addEventListener('click', () => {
 qvQty.value = String(Math.max(1, (parseInt(qvQty.value, 10) || 1) - 1));
 });
 }
 if (qvPlus && qvQty) {
 qvPlus.addEventListener('click', () => {
 qvQty.value = String(Math.min(99, (parseInt(qvQty.value, 10) || 1) + 1));
 });
 }
 if (qvAdd) {
 qvAdd.addEventListener('click', () => {
 if (!qvProduct) return;
 const lang = global.currentLang || 'pt';
 const name =
 lang === 'en'
 ? qvProduct.name_en || qvProduct.name_pt
 : qvProduct.name_pt || qvProduct.name_en;
 const sizeEl = document.getElementById('qvSize');
 const colorEl = document.getElementById('qvColor');
 const qtyEl = document.getElementById('qvQty');
 const imgEl = document.getElementById('qvImg');
 if (typeof global.ARCCartAdd === 'function') {
 global.ARCCartAdd({
 id: qvProduct.id,
 name: name,
 size: sizeEl ? sizeEl.value : ' · ',
 color: colorEl && colorEl.value ? colorEl.value : '',
 qty: qtyEl ? parseInt(qtyEl.value, 10) || 1 : 1,
 price: Number(qvProduct.price) || 0,
 image: imgEl ? imgEl.src : '',
 });
 }
 closeQuickView();
 });
 }
 document.addEventListener('keydown', (e) => {
 if (e.key === 'Escape') closeQuickView();
 });

 // Re-render product cards on language change (names/desc flip PT↔EN).
 // Guard against re-entry: renderProductGrid must never call full setLanguage.
 let shopLangRendering = false;
 const prevSet = global.setLanguage;
 if (typeof prevSet === 'function') {
 global.setLanguage = function (lang) {
 prevSet(lang);
 if (shopLangRendering || !allProducts.length) return;
 shopLangRendering = true;
 try {
 buildChips();
 updateMeta();
 const slice = getFiltered().slice(0, visibleCount);
 if (ARCCatalog) ARCCatalog.renderProductGrid(slice, pathPrefix);
 } finally {
 shopLangRendering = false;
 }
 };
 }

 render();
 }

 global.ARCShop = {
 init,
 openQuickView,
 closeQuickView,
 clearFilters,
 };
})(typeof window !== 'undefined' ? window : globalThis);

// ─── SOLIDARIEDADE NATAL — registration form on Home ───────────────────────
(function () {
  const API = 'https://attitude-run-club-publish.workersdevao.workers.dev';
  const openBtn = document.getElementById('solidarityOpenBtn');
  const closeBtn = document.getElementById('solidarityCloseBtn');
  const panel = document.getElementById('solidarityFormPanel');
  const form = document.getElementById('solidarityForm');
  if (!openBtn || !panel || !form) return;

  const statusEl = document.getElementById('solStatus');
  const submitBtn = document.getElementById('solSubmit');
  const amountGroup = document.getElementById('solAmountGroup');
  const goodsGroup = document.getElementById('solGoodsGroup');
  const otherGroup = document.getElementById('solOtherGroup');
  const comprasHint = document.getElementById('solComprasHint');

  function setOpen(open) {
    panel.hidden = !open;
    openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      const first = form.querySelector('input, textarea, select, button');
      if (first) first.focus({ preventScroll: true });
    } else if (statusEl) {
      statusEl.textContent = '';
      statusEl.style.color = '';
    }
  }

  openBtn.addEventListener('click', () => setOpen(panel.hidden));
  if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));

  function selectedTypes() {
    return Array.from(form.querySelectorAll('input[name="donationType"]:checked')).map(
      (el) => el.value
    );
  }

  function syncConditional() {
    const types = selectedTypes();
    if (amountGroup) amountGroup.hidden = !types.includes('dinheiro');
    if (goodsGroup) goodsGroup.hidden = !types.includes('bens');
    if (otherGroup) otherGroup.hidden = !types.includes('outro');
    if (comprasHint) comprasHint.hidden = !types.includes('compras');
  }

  form.querySelectorAll('input[name="donationType"]').forEach((el) => {
    el.addEventListener('change', syncConditional);
  });
  syncConditional();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = (document.getElementById('solName') || {}).value || '';
    const phone = (document.getElementById('solPhone') || {}).value || '';
    const email = (document.getElementById('solEmail') || {}).value || '';
    const address = (document.getElementById('solAddress') || {}).value || '';
    const types = selectedTypes();
    const amount = (document.getElementById('solAmount') || {}).value || '';
    const goods = (document.getElementById('solGoods') || {}).value || '';
    const other = (document.getElementById('solOther') || {}).value || '';

    if (!name.trim() || !phone.trim() || !email.trim() || !types.length) {
      if (statusEl) {
        statusEl.style.color = '#e74c3c';
        statusEl.textContent = 'Preenche nome, telefone, e-mail e pelo menos um tipo de doação.';
      }
      return;
    }

    const typeLabels = {
      dinheiro: 'Dinheiro',
      bens: 'Bens',
      compras: 'Compras no site',
      outro: 'Outro',
    };
    const labels = types.map((t) => typeLabels[t] || t);

    const lines = [
      'Campanha solidária Natal 2026',
      'Tipo: ' + labels.join(' + '),
    ];
    if (types.includes('dinheiro') && amount) lines.push('Quantia: ' + amount + ' Kz');
    if (types.includes('bens') && goods.trim()) lines.push('Bens: ' + goods.trim());
    if (types.includes('outro') && other.trim()) lines.push('Mensagem: ' + other.trim());
    if (types.includes('compras')) lines.push('Nota: compra em attitudesportwear.com (parte doada)');
    if (address.trim()) lines.push('Morada: ' + address.trim());

    if (submitBtn) submitBtn.disabled = true;
    if (statusEl) {
      statusEl.style.color = 'var(--muted, #9a9a9a)';
      statusEl.textContent = 'A enviar…';
    }

    try {
      const res = await fetch(API + '/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact',
          source: 'solidariedade',
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          city: address.trim(),
          message: lines.join('\n'),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'fail');

      if (statusEl) {
        statusEl.style.color = '#2ecc71';
        statusEl.textContent = types.includes('dinheiro')
          ? 'Obrigado! Registo recebido. Receberás o IBAN e os próximos passos por WhatsApp ou e-mail.'
          : 'Obrigado! Registo recebido.';
      }
      form.reset();
      syncConditional();
    } catch (_) {
      if (statusEl) {
        statusEl.style.color = '#e74c3c';
        statusEl.textContent =
          'Não foi possível enviar. Tenta de novo ou contacta-nos no WhatsApp.';
      }
    }
    if (submitBtn) submitBtn.disabled = false;
  });
})();
