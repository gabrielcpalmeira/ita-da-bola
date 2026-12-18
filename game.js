'use strict';
(() => {
const $ = id => document.getElementById(id);
// app Android: se este celular está sem progresso (instalação nova ou dados limpos), tenta o arquivo interno salvo pelo app
const NATIVO = window.ItaSave || null; let ITA_NOVO = false;
if (NATIVO) try { if (!Object.keys(localStorage).some(k => k.startsWith('ita'))) { const t = NATIVO.lerInterno(), o = t && JSON.parse(t); if (o && o.app === 'ItaFC27' && o.d) { for (const k in o.d) if (k.startsWith('ita')) localStorage.setItem(k, o.d[k]); } else ITA_NOVO = true; } } catch (e) {}
const TESTE = { k: 1 }; // velocidade do teste automático (1 = normal)
const rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ================= dados ================= */
const K = 1.6, W = 2160, H = 1376, GW = 180, GT = H / 2 - GW / 2, GB = H / 2 + GW / 2, GD = 34, PR = 15, BR = 8, OFF = PR + BR + 1, BAR = 66, TAP = .2;
// medidas do campo (proporcionais ao campo de verdade): grande área, pequena área, marca do pênalti, meia-lua, círculo central
const BXD = 340, BXW = 410, SBD = 115, SBW = 185, PSP = 230, ARC = 185, CCR = 185;
// id, nome, sigla, força, cor1, cor2, calção, cor do número, padrão (s liso, v listras, h faixas, v3 tricolor, d faixa diagonal, b faixa no peito)
const TEAMS = [
 ['fla', 'Flamengo', 'FLA', 88, '#c8102e', '#111111', '#ffffff', '#ffffff', 'h'],
 ['pal', 'Palmeiras', 'PAL', 87, '#006437', '#ffffff', '#ffffff', '#ffffff', 's'],
 ['bot', 'Botafogo', 'BOT', 84, '#111111', '#ffffff', '#111111', '#ffffff', 'v'],
 ['cru', 'Cruzeiro', 'CRU', 83, '#0a3fa8', '#ffffff', '#ffffff', '#ffffff', 's'],
 ['flu', 'Fluminense', 'FLU', 81, '#8a1538', '#00613c', '#ffffff', '#ffffff', 'v3'],
 ['cam', 'Atlético-MG', 'CAM', 81, '#111111', '#ffffff', '#111111', '#ffffff', 'v'],
 ['sao', 'São Paulo', 'SAO', 80, '#ffffff', '#d6001c', '#ffffff', '#111111', 'b'],
 ['int', 'Internacional', 'INT', 80, '#d0021b', '#ffffff', '#ffffff', '#ffffff', 's'],
 ['bah', 'Bahia', 'BAH', 80, '#ffffff', '#0050a0', '#0050a0', '#0050a0', 'b'],
 ['cor', 'Corinthians', 'COR', 79, '#ffffff', '#111111', '#111111', '#111111', 's'],
 ['gre', 'Grêmio', 'GRE', 79, '#0d80bf', '#111111', '#111111', '#ffffff', 'v'],
 ['vas', 'Vasco', 'VAS', 78, '#111111', '#ffffff', '#111111', '#ffffff', 'd'],
 ['rbb', 'Bragantino', 'RBB', 77, '#ffffff', '#d6001c', '#ffffff', '#d6001c', 's'],
 ['mir', 'Mirassol', 'MIR', 77, '#ffd200', '#00843d', '#00843d', '#00843d', 's'],
 ['san', 'Santos', 'SAN', 77, '#ffffff', '#111111', '#ffffff', '#111111', 's'],
 ['cap', 'Athletico-PR', 'CAP', 76, '#c8102e', '#111111', '#111111', '#ffffff', 'v'],
 ['vit', 'Vitória', 'VIT', 75, '#d6001c', '#111111', '#ffffff', '#ffffff', 'v'],
 ['cfc', 'Coritiba', 'CFC', 75, '#ffffff', '#00573f', '#111111', '#00573f', 'b'],
 ['cha', 'Chapecoense', 'CHA', 73, '#00843d', '#ffffff', '#ffffff', '#ffffff', 's'],
 ['rem', 'Remo', 'REM', 73, '#0b2a5b', '#ffffff', '#ffffff', '#ffffff', 's'],
].map(([id, n, a, r, c1, c2, sh, t, p]) => ({ id, n, a, r, c1, c2, sh, t, p, g: 'c' })).concat([
 // seleções (cores das camisas, escudos genéricos)
 ['bra', 'Brasil', 'BRA', 90, '#ffd200', '#00843d', '#0a3fa8', '#00843d', 's'],
 ['arg', 'Argentina', 'ARG', 90, '#75aadb', '#ffffff', '#111111', '#111111', 'v'],
 ['fra', 'França', 'FRA', 89, '#0a2a6b', '#ffffff', '#ffffff', '#ffffff', 's'],
 ['ing', 'Inglaterra', 'ING', 88, '#ffffff', '#0a2a6b', '#0a2a6b', '#0a2a6b', 's'],
 ['esp', 'Espanha', 'ESP', 88, '#c60b1e', '#ffd200', '#0a2a6b', '#ffd200', 's'],
 ['por', 'Portugal', 'POR', 87, '#a6192e', '#00613c', '#00613c', '#ffd200', 's'],
 ['ale', 'Alemanha', 'ALE', 87, '#ffffff', '#111111', '#111111', '#111111', 's'],
 ['hol', 'Holanda', 'HOL', 85, '#ff6a00', '#ffffff', '#ff6a00', '#ffffff', 's'],
 ['ita', 'Itália', 'ITA', 85, '#0a5bc4', '#ffffff', '#ffffff', '#ffffff', 's'],
 ['bel', 'Bélgica', 'BEL', 84, '#d6001c', '#ffd200', '#d6001c', '#ffd200', 's'],
 ['uru', 'Uruguai', 'URU', 83, '#6cace4', '#111111', '#111111', '#111111', 's'],
 ['cro', 'Croácia', 'CRO', 83, '#ffffff', '#d6001c', '#ffffff', '#0a2a6b', 'q'],
 ['mar', 'Marrocos', 'MAR', 81, '#c1272d', '#00613c', '#00613c', '#ffffff', 's'],
 ['col', 'Colômbia', 'COL', 81, '#ffd200', '#0a2a6b', '#0a2a6b', '#0a2a6b', 's'],
 ['mex', 'México', 'MEX', 80, '#00613c', '#ffffff', '#ffffff', '#ffffff', 's'],
 ['jap', 'Japão', 'JAP', 80, '#0a2a6b', '#ffffff', '#ffffff', '#ffffff', 's'],
 ['sen', 'Senegal', 'SEN', 79, '#ffffff', '#00853f', '#ffffff', '#00853f', 's'],
 ['eua', 'Estados Unidos', 'EUA', 79, '#ffffff', '#0a2a6b', '#0a2a6b', '#0a2a6b', 'h'],
 ['kor', 'Coreia do Sul', 'CDS', 78, '#d6001c', '#0a2a6b', '#111111', '#ffffff', 's'],
 ['chi', 'Chile', 'CHI', 77, '#d6001c', '#0a2a6b', '#0a2a6b', '#ffffff', 's'],
].map(([id, n, a, r, c1, c2, sh, t, p]) => ({ id, n, a, r, c1, c2, sh, t, p, g: 's' })))
 .concat(((window.ITA_DADOS || {}).times || []).map(([id, n, a, r, c1, c2, sh, t, p, g]) => ({ id, n, a, r, c1, c2, sh, t, p, g })))
 .concat([ // campeões de outros continentes para a Copa Intercontinental
  ['cza', 'Cruz Azul', 'CAZ', 80, '#1a3c8c', '#ffffff', '#1a3c8c', '#ffffff', 's', 'am'], ['mty', 'Monterrey', 'MTY', 79, '#0b2a5b', '#ffffff', '#0b2a5b', '#ffffff', 'v', 'am'],
  ['ahl', 'Al Ahly', 'AHL', 79, '#c8102e', '#ffffff', '#ffffff', '#ffffff', 's', 'aa'], ['hil', 'Al Hilal', 'HIL', 81, '#1d4ed8', '#ffffff', '#ffffff', '#ffffff', 's', 'aa'], ['ura', 'Urawa Reds', 'URA', 77, '#d7000f', '#111111', '#ffffff', '#ffffff', 's', 'aa'],
 ].map(([id, n, a, r, c1, c2, sh, t, p, cf]) => ({ id, n, a, r, c1, c2, sh, t, p, g: 'w', cf })));
const CATS = { c: 'Brasil', sa: 'América do Sul', eu: 'Europa', s: 'Seleções', m: 'Meus times' };
const grupo = id => TEAMS.filter(t => t.g === (TB[id] ? TB[id].g : 'c'));
TEAMS.sort((a, b) => a.n.localeCompare(b.n, 'pt')); // ordem alfabética na escolha de times
const TB = {}; TEAMS.forEach(t => TB[t.id] = t);
// "Meus times": times criados no jogo (escudo, cores, força). Os jogadores ficam no editor "Meu time".
let MEUS = (() => { try { return JSON.parse(localStorage.getItem('ita-meus')) || []; } catch (e) { return []; } })();
// uma vez só: o Tubarões FC (azul) ganha a camisa Tubarão desenhada pelo craque da casa
try { if (!localStorage.getItem('ita-mig-tub')) { let mud = false; for (const t of MEUS) { const c = /^#([0-9a-f]{6})$/i.exec(t.c1 || ''), n = c ? parseInt(c[1], 16) : 0, r = n >> 16, gg = (n >> 8) & 255, bb = n & 255; if (/tubar/i.test(t.n || '') && (t.p || 's') === 's' && bb > r + 60 && bb > gg) { t.p = 'tub'; t.c2 = '#22e3ff'; t.t = '#111111'; mud = true; } } if (mud) localStorage.setItem('ita-meus', JSON.stringify(MEUS)); localStorage.setItem('ita-mig-tub', '1'); } } catch (e) {}
function regMeus() {
 for (let i = TEAMS.length - 1; i >= 0; i--) if (TEAMS[i].g === 'm') { delete TB[TEAMS[i].id]; TEAMS.splice(i, 1); }
 for (const t of MEUS) { const o = Object.assign({}, t, { g: 'm' }); TEAMS.push(o); TB[o.id] = o; }
}
regMeus();
// fk: chance de o carrinho do seu time virar falta; sl: frequência de carrinhos do adversário
const DIFF = { f: { n: 'Fácil', ai: .7, st: .45, err: .22, gk: .4, my: 1.3, re: .55, as: 1, fk: .6, sl: .35 }, m: { n: 'Médio', ai: .86, st: .9, err: .12, gk: .8, my: 1, re: .32, as: 0, fk: .85, sl: .6 }, d: { n: 'Difícil', ai: 1, st: 1.5, err: .06, gk: 1.1, my: .9, re: .18, as: 0, fk: 1, sl: .75 } };
DIFF.a = Object.assign({}, DIFF.m, { n: 'Automática' });
// dificuldade automática: a "forma" vai de 0 (fácil) a 2 (difícil) conforme os últimos resultados
function btnSimples() { return opt.btn === 'simples'; } // só 3 botões apenas se escolhido nas Opções
function diffAtual() {
 if (opt.d !== 'a') return DIFF[opt.d] || DIFF.m;
 const f = cl(LS.get('ita-forma', .8), 0, 2), A = f < 1 ? DIFF.f : DIFF.m, B = f < 1 ? DIFF.m : DIFF.d, u = f < 1 ? f : f - 1, o = { n: 'Automática' };
 for (const k in DIFF.m) if (typeof DIFF.m[k] === 'number') o[k] = A[k] + (B[k] - A[k]) * u; return o;
}
function formaApos(a, c, pk) { const d = a - c + (pk ? (pk[0] > pk[1] ? .5 : -.5) : 0), df = d >= 3 ? .3 : d > 0 ? .15 : d === 0 ? 0 : d <= -3 ? -.3 : -.2; LS.set('ita-forma', cl(LS.get('ita-forma', .8) + df, 0, 2)); }
const DURS = [2, 4, 6];
const CONQ = [
 ['copaest', '🏆', 'Dono da casa', 'Ganhe a Copa do Estádio'], ['base', '⭐', 'Olheiro', 'Revele um jogador da base'], ['jornal', '📰', 'Capa do jornal', 'Leia o jornal depois de um jogo'], ['entrev', '🎤', 'Fala, craque!', 'Dê uma entrevista depois do jogo'], ['ventoVit', '💨', 'Contra o vento', 'Vença um jogo com vento forte'],
 // primeiros passos
 ['gol1', '⚽', 'Primeiro gol', 'Faça um gol'], ['vit1', '🏆', 'Primeira vitória', 'Vença uma partida'], ['treino1', '🎓', 'Hora do treino', 'Termine um treino de falta e pênalti'],
 ['criar', '🛡️', 'Dono do time', 'Crie o seu próprio time'], ['compra', '🛒', 'Contratação', 'Compre um jogador no Mercado'], ['diario', '🎁', 'Presente do dia', 'Pegue o prêmio do dia'],
 // gols
 ['gol10', '🥉', '10 gols', 'Faça 10 gols no total'], ['gol50', '🥈', '50 gols', 'Faça 50 gols no total'], ['gol100', '🥇', '100 gols', 'Faça 100 gols no total'], ['gol250', '🚀', 'Máquina de gols', 'Faça 250 gols no total'],
 ['hat', '🎩', 'Hat-trick', 'Um jogador seu faz 3 gols na partida'], ['poker', '🃏', 'Quatro de uma vez', 'Um jogador seu faz 4 gols na partida'], ['chuvaGol', '🌧️', 'Chuva de gols', 'Faça 6 gols numa partida'],
 ['garcom', '🤝', 'Garçom', 'Faça um gol com passe de um companheiro'], ['ultimo', '⏱️', 'No último minuto', 'Faça um gol nos minutos finais do jogo'],
 // bola parada e dribles
 ['falta', '🎯', 'Gol de falta', 'Faça um gol de falta passando a barreira'], ['falta3', '🏹', 'Especialista em falta', 'Faça 3 gols de falta'], ['penGol', '🥅', 'Gol de pênalti', 'Converta um pênalti durante o jogo'],
 ['cavadinha', '🪂', 'Gol de cavadinha', 'Faça um gol de cavadinha por cima do goleiro'], ['efeitoGol', '🌀', 'Gol com efeito', 'Faça um gol chutando com efeito'],
 ['chapeu', '🎩', 'Chapéu!', 'Dê um chapéu no marcador'], ['elastico', '🌪️', 'Elástico!', 'Faça um elástico'], ['dribles10', '🕺', 'Driblador', 'Faça 10 dribles (elástico ou chapéu)'],
 ['carrinho', '🦵', 'Carrinho limpo', 'Roube a bola com um carrinho sem fazer falta'],
 // defesa
 ['pegou', '🧤', 'Paredão', 'Defenda um pênalti'], ['zero', '🧱', 'Defesa de ferro', 'Vença sem levar gol'], ['zero5', '🏰', 'Muralha', 'Vença 5 jogos sem levar gol'],
 // vitórias
 ['goleada', '💥', 'Goleada', 'Vença por 3 gols de diferença'], ['massacre', '🖐️', 'Massacre', 'Vença por 5 gols de diferença'], ['virada', '🔄', 'Virada!', 'Vença um jogo em que estava perdendo'],
 ['penaltis', '🥅', 'Frieza nos pênaltis', 'Vença uma disputa de pênaltis'], ['prorrog', '⏰', 'Na prorrogação', 'Vença na prorrogação'], ['empate', '🤝', 'Jogo duro', 'Empate com 2 gols ou mais para cada lado'],
 ['seq3', '🔥', 'Embalado', 'Vença 3 jogos seguidos'], ['seq5', '☄️', 'Imparável', 'Vença 5 jogos seguidos'], ['seq10', '🌋', 'Lenda', 'Vença 10 jogos seguidos'],
 ['vit10', '🔟', '10 vitórias', 'Vença 10 partidas'], ['vit25', '🏅', '25 vitórias', 'Vença 25 partidas'], ['vit50', '🎖️', '50 vitórias', 'Vença 50 partidas'], ['vit100', '💯', '100 vitórias', 'Vença 100 partidas'],
 ['jogos25', '📅', 'Fominha', 'Jogue 25 partidas'], ['jogos50', '🗓️', 'Viciado em bola', 'Jogue 50 partidas'], ['jogos100', '🏟️', 'Veterano', 'Jogue 100 partidas'],
 // desafios
 ['dificil', '😤', 'Desafio difícil', 'Vença no nível Difícil'], ['chuvaVit', '☔', 'Jogo na chuva', 'Vença um jogo com chuva'], ['neveVit', '❄️', 'Jogo na neve', 'Vença um jogo com neve'],
 ['selecao', '🇧🇷', 'Canarinho', 'Vença jogando com a seleção brasileira'], ['europa', '🏰', 'Futebol europeu', 'Vença com um time da Europa'], ['sulam', '🌎', 'Garra sul-americana', 'Vença com um time da América do Sul'],
 ['mundial', '🗺️', 'Volta ao mundo', 'Vença com uma seleção de outro país'], ['treino', '🏅', 'Bom de bola parada', 'Faça 7 de 10 no treino'], ['treino10', '💯', 'Cobrador perfeito', 'Faça 10 de 10 no treino'],
 ['online', '🌐', 'Vitória online', 'Vença um amigo no online'], ['online5', '📡', 'Rei do online', 'Vença 5 jogos no online'],
 // títulos
 ['classif', '🎉', 'Classificado!', 'Passe de fase numa competição'], ['campeao', '👑', 'Campeão', 'Ganhe uma competição'], ['brasil', '🇧🇷', 'Campeão brasileiro', 'Ganhe o Brasileirão'],
 ['copabr', '🏆', 'Copa do Brasil', 'Ganhe a Copa do Brasil'], ['liberta', '🌎', 'Rei da América', 'Ganhe a Libertadores'], ['champions', '⭐', 'Campeão da Europa', 'Ganhe a Champions League'],
 ['mundo', '🌍', 'Campeão do mundo', 'Ganhe a Copa do Mundo'], ['carreira', '🌟', 'Carreira de campeão', 'Ganhe um título no modo Carreira'], ['tit3', '🏆', 'Colecionador de taças', 'Ganhe 3 competições'], ['rei', '👑', 'Rei dos campeonatos', 'Ganhe 3 campeonatos e receba a coroa'], ['rei2', '👑', 'Coroa de prata', 'Ganhe 6 campeonatos'], ['rei3', '👑', 'Coroa de ouro', 'Ganhe 9 campeonatos'],
 ['bolaOuro', '🌟', 'Bola de Ouro', 'Um jogador seu ganha a Bola de Ouro de uma competição'],
 ['cabecaGol', '🗣️', 'Gol de cabeça', 'Faça um gol de cabeça no escanteio'], ['des1', '⭐', 'Missão cumprida', 'Complete um desafio do dia'], ['des7', '🌠', 'Desafiante', 'Complete 7 desafios do dia'],
 ['amigos', '👫', 'Copa dos Amigos', 'Termine uma Copa dos Amigos'], ['fig10', '📒', 'Colecionador', 'Tenha 10 figurinhas'], ['fig50', '📚', 'Álbum cheio de craques', 'Tenha 50 figurinhas'],
 // moedas
 ['moe5k', '💰', 'Cofrinho', 'Junte 5.000 moedas'], ['moe20k', '💎', 'Milionário', 'Junte 20.000 moedas'],
 // estádio
 ['obra', '🏗️', 'Mestre de obras', 'Faça 10 melhorias no estádio'], ['estadiomax', '🏟️', 'Estádio dos sonhos', 'Compre tudo para o estádio']];
/* coroa: a cada 3 campeonatos o capitão (ou o craque da carreira) é coroado. 1 = bronze, 2 = prata, 3 = ouro */
const COROA_N = ['', 'de bronze', 'de prata', 'de ouro'], COROA_COR = ['', '#cd7f3a', '#dfe6ef', '#ffc93a'];
const coroaKey = (d, id) => d.nome ? d.nome : (id || d.t || '') + '#' + d.n;
function coroaDe(d, id) { return d ? LS.get('ita-coroas', {})[coroaKey(d, id)] || 0 : 0; }
function coroaGuarda(d, id, niv) { const c = LS.get('ita-coroas', {}), k = coroaKey(d, id); c[k] = Math.max(c[k] || 0, niv); LS.set('ita-coroas', c); }
const coroaTag = n => n ? `<span class="coroa c${n}" title="Coroa ${COROA_N[n]}">👑</span>` : '';
const CNT = (k, n) => { const c = LS.get('ita-cnt', {}); c[k] = (c[k] || 0) + (n == null ? 1 : n); LS.set('ita-cnt', c); return c[k]; };
let CQ = null; const cqLe = () => CQ || (CQ = LS.get('ita-conq', {}));
const DES = [['gol1', '⚽', 'Faça 1 gol'], ['vit1', '🏆', 'Vença uma partida'], ['falta', '🎯', 'Faça um gol de falta'], ['cavadinha', '🪂', 'Faça um gol de cavadinha'], ['efeitoGol', '🌀', 'Faça um gol com efeito'],
 ['chapeu', '🎩', 'Dê um chapéu no marcador'], ['elastico', '🌪️', 'Faça um elástico'], ['carrinho', '🦵', 'Roube a bola com um carrinho'], ['zero', '🧱', 'Vença sem levar gol'], ['goleada', '💥', 'Vença por 3 gols de diferença'],
 ['penGol', '🥅', 'Faça um gol de pênalti'], ['garcom', '🤝', 'Faça um gol com passe de um amigo'], ['cabecaGol', '🗣️', 'Faça um gol de cabeça no escanteio'], ['treino', '🏅', 'Faça 7 de 10 no treino'], ['virada', '🔄', 'Vença de virada']];
const desHoje = () => { const d = new Date(), dia = Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); return { dia, c: DES[(dia * 7) % DES.length] }; };
function desafioEv(id) { const { dia, c } = desHoje(), st = LS.get('ita-des', {}); if (c[0] !== id || (st.dia === dia && st.ok)) return; LS.set('ita-des', { dia, ok: 1 }); CL.m += 500; saveCL(); const n = CNT('des'); CQF.push(['', c[1], 'Desafio do dia!', '', '+500 🪙', 'MISSÃO CUMPRIDA!']); if (CQF.length === 1) cqMostra(); conquista('des1'); if (n >= 7) conquista('des7'); }
function renderDes() { const el = $('mDes'); if (!el) return; const { dia, c } = desHoje(), st = LS.get('ita-des', {}), ok = st.dia === dia && st.ok; el.classList.toggle('ok', !!ok); el.innerHTML = `<i>${ok ? '✅' : c[1]}</i><span><small>DESAFIO DO DIA · +500 🪙</small><b>${c[2]}</b></span>`; }
function conquista(id) {
 try { desafioEv(id); } catch (e) {}
 if (cqLe()[id]) return; const c = CONQ.find(x => x[0] === id); if (!c) return; CQ[id] = Date.now(); LS.set('ita-conq', CQ);
 try { CL.m += 100; saveCL(); } catch (e) {}
 CQF.push(c); if (CQF.length === 1) cqMostra();
}
const CQF = [];
function cqMostra() { const c = CQF[0]; if (!c) return; const el = document.createElement('div'); el.className = 'cqT'; el.innerHTML = `<i>${c[1]}</i><span><small>${c[5] || 'CONQUISTA!'}</small><b>${c[2]}</b><small>${c[4] || '+100 🪙'}</small></span>`; document.body.appendChild(el); setTimeout(() => { el.remove(); CQF.shift(); cqMostra(); }, 3000); }
function renderConq() { cqLe(); const n = CONQ.filter(c => CQ[c[0]]).length; $('cqN').textContent = `${n} de ${CONQ.length}`; $('cqG').innerHTML = CONQ.map((c, i) => `<div class="cq${CQ[c[0]] ? ' on' : ''}" data-i="${i}"><i>${c[1]}</i><b>${c[2]}</b><small>${c[3]}</small></div>`).join(''); }
const FIMT = [45, 90, 105, 120]; // minuto em que acaba cada tempo (3 e 4 = prorrogação)
/* posições no campo grande (meio-campo em x = 1080): zaga fora da área, meio espalhado, ataque perto do meio */
const FORM = [['gk', 40, H / 2, 1], ['def', 490, H / 2 - 450, 2], ['def', 445, H / 2 - 170, 3], ['def', 445, H / 2 + 170, 4], ['def', 490, H / 2 + 450, 6],
 ['mid', 720, H / 2, 5], ['mid', 830, H / 2 - 260, 8], ['mid', 850, H / 2 + 260, 10], ['fwd', 1000, H / 2 - 430, 7], ['fwd', 1010, H / 2 + 20, 9], ['fwd', 1000, H / 2 + 430, 11]];
const STG = ['Oitavas de final', 'Quartas de final', 'Semifinal', 'Final'];
const SKIN = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#a0612d'], HAIR = ['#1b1b1b', '#3b2416', '#6b4423', '#d9b26a', '#111'];

const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
function CTL0() { return { jm: 'livre', op: .6, sz: .9, cam: 'longe', gk: 'auto', pen: 'frontal' }; }
let opt = Object.assign({ p1: { nm: '', ph: '' }, p2: { nm: '', ph: '' }, d: 'f', m: 2, c: 'danca', ctl: CTL0() }, LS.get('ita-opt', {}));
if (opt.camV !== 2) { if (LS.get('ita-opt', null) && opt.ctl) opt.ctl.cam = 'tv'; opt.camV = 2; }
let rec = Object.assign({ w: 0, e: 0, l: 0, g: 0 }, LS.get('ita-rec', {}));
const saveOpt = () => { LS.set('ita-opt', opt); LS.set('ita-rec', rec); };

const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const cdist = (a, b) => { const x = rgb(a), y = rgb(b); return hyp(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const lum = h => { const [r, g, b] = rgb(h); return (r * .3 + g * .59 + b * .11) / 255; };
const kitMold = k => k.p === 'tub' || (k.esc && MOLD());
const kitOf = t => ({ c1: t.c1, c2: t.c2, sh: t.sh, t: t.t, p: t.p, gk: '#ff8a00' });
function awayKit(t, home) {
 const k = kitOf(t); k.gk = '#b6ff3d';
 if (cdist(k.c1, home.c1) > 150 && cdist(k.sh, home.sh) + cdist(k.c1, home.c1) > 200) return k;
 if (t.k2 && cdist(t.k2.c1, home.c1) > 130) return Object.assign({ gk: '#b6ff3d' }, t.k2); // uniforme reserva escolhido no Criar time
 const alt = [t.c2, '#ffffff', '#111111', '#ffcc00', '#1e66ff'].find(c => cdist(c, home.c1) > 170 && cdist(c, home.c2) > 90) || '#ffcc00';
 return { c1: alt, c2: t.c1, sh: alt, t: lum(alt) > .6 ? '#111111' : '#ffffff', p: 's', gk: '#b6ff3d' };
}
function bgOf(t) {
 const a = t.c1, b = t.c2;
 switch (t.p) {
  case 'v': return `repeating-linear-gradient(90deg,${a} 0 7px,${b} 7px 14px)`;
  case 'h': return `repeating-linear-gradient(180deg,${a} 0 7px,${b} 7px 14px)`;
  case 'v3': return `repeating-linear-gradient(90deg,${a} 0 6px,${b} 6px 12px,#fff 12px 15px)`;
  case 'd': return `linear-gradient(135deg,${a} 40%,${b} 40% 56%,${a} 56%)`;
  case 'b': return `linear-gradient(180deg,${a} 36%,${b} 36% 50%,${a} 50%)`;
  case 'q': return `repeating-conic-gradient(${a} 0 25%,${b} 0 50%) 0 0/12px 12px`;
  case 'tub': return `linear-gradient(90deg,${b} 0 16%,#fff 16% 26%,${a} 26% 74%,#fff 74% 84%,${b} 84%)`;
  default: return `linear-gradient(180deg,${a} 70%,${b} 70%)`;
 }
}
const shield = (t, sz) => `<span class="sh${sz ? ' ' + sz : ''}${t.fm && t.fm !== 'e' ? ' f-' + t.fm : ''}" style="background:${bgOf(t)}">${t.ic ? `<i>${t.ic}</i>` : ''}<b>${t.a}</b></span>`;
const stars = r => r >= 86 ? 5 : r >= 81 ? 4 : r >= 78 ? 3 : r >= 75 ? 2 : 1;

/* ================= telas ================= */
const SCR = ['menu', 'pick', 'hub', 'comp', 'pause', 'end', 'subs', 'ctls', 'eqp', 'onl', 'cria', 'mer', 'conq', 'amg', 'fig', 'trof', 'cj', 'evo'];
/* janela de confirmação para tudo que é decisivo (apagar, vender, restaurar, sair...) */
function pergunta(txt, sim, fn, nao) {
 audio(); let d = $('perg'); if (d) d.remove(); d = document.createElement('div'); d.id = 'perg';
 d.innerHTML = `<div class="pgc"><div class="pgi">⚠️</div><div class="pgt">${txt}</div><div class="pgb"><button class="pgn">${nao || 'Não'}</button><button class="pgs">${sim || 'Sim'}</button></div></div>`;
 document.body.appendChild(d); const fecha = () => d.remove();
 d.querySelector('.pgn').onclick = fecha; d.onclick = e => { if (e.target === d) fecha(); }; d.querySelector('.pgs').onclick = () => { fecha(); fn(); };
}
{ const st = document.createElement('style'); st.textContent = '#perg{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:#000a;padding:16px}#perg .pgc{max-width:420px;width:100%;background:linear-gradient(#16265a,#0b1330);border:2px solid #ffffff40;border-radius:22px;padding:18px 18px 16px;text-align:center;color:#fff;box-shadow:0 12px 40px #000c;font:800 17px Nunito,sans-serif}#perg .pgi{font-size:34px;line-height:1}#perg .pgt{margin:8px 0 16px;line-height:1.3}#perg .pgb{display:flex;gap:10px}#perg button{flex:1;min-height:50px;border-radius:16px;font:20px \'Lilita One\',Impact,sans-serif;cursor:pointer}#perg .pgn{background:transparent;border:2px solid #ffffff70;color:#fff}#perg .pgs{border:0;background:linear-gradient(#ff7a6a,#d83a2a);color:#fff;box-shadow:0 4px 0 #8a1f14}'; document.head.appendChild(st); }
const screen = id => { SCR.forEach(s => $(s).classList.toggle('hidden', s !== id)); TELA_T = 1e12; setTimeout(() => { TELA_T = performance.now(); }, 0); };
/* toques dados enquanto o jogo carregava não podem cair na tela nova (ex.: o 2º toque em "Começar" virava "Jogar!" na escalação) */
let TELA_T = 0;
for (const ev of ['pointerdown', 'pointerup', 'click']) addEventListener(ev, e => { if (e.timeStamp < TELA_T + 600 && e.target.closest && e.target.closest('.screen button, .screen .ec')) { e.stopPropagation(); e.preventDefault(); } }, true);
const show = (ids, on) => ids.forEach(i => $(i).classList.toggle('hidden', !on));

const CELS = [['danca', '🕺', 'Dancinha'], ['aviao', '✈️', 'Aviãozinho'], ['mortal', '🤸', 'Mortal'], ['joelho', '🧎', 'Joelhada'], ['robo', '🤖', 'Robô'], ['coracao', '❤️', 'Coração'], ['ninar', '👶', 'Nana neném'], ['arco', '🏹', 'Flechada'], ['soco', '👊', 'Soco no ar'], ['contin', '🫡', 'Continência'], ['surpresa', '🎲', 'Surpresa']];
const CELJ = () => CELS.filter(c => c[0] !== 'surpresa');
const celFav = () => { const f = opt.cf; return f && f !== 'surpresa' && CELS.some(c => c[0] === f) ? f : CELJ()[Math.floor(Math.random() * CELJ().length)][0]; };
function ctlOpt() { const d = CTL0(); opt.ctl = Object.assign(d, opt.ctl || {}); return opt.ctl; }
function renderMenu() {
 for (const k of ['p1', 'p2']) { $('n_' + k).value = opt[k].nm; $('f_' + k).innerHTML = `<img src="${rostoURL(opt[k].look || lookPadrao('menu:' + k))}" alt="">`; }
 if ($('celF')) $('celF').innerHTML = CELS.map(([k, e, n]) => `<button class="pill${k === (opt.cf || 'surpresa') ? ' sel' : ''}" data-k="${k}">${e} ${n}</button>`).join('');
 try { renderDes(); } catch (e) {}
 $('diff').innerHTML = Object.entries(DIFF).map(([k, v]) => `<button class="pill${k === opt.d ? ' sel' : ''}" data-k="${k}">${v.n}</button>`).join('');
 { const sel = opt.bola || 'classica'; BOLAS.img = BOLAS.img || {}; $('bolas').innerHTML = [...BOLAS, { id: 'sorteio', n: 'Sorteio' }].map(b => { const u = b.id === 'sorteio' ? '' : (BOLAS.img[b.id] = BOLAS.img[b.id] || bolaCanvas(b.id).toDataURL('image/png')); return `<button class="pill${b.id === sel ? ' sel' : ''}${u ? '' : ' sorte'}" data-b="${b.id}"><i${u ? ` style="background-image:url(${u})"` : ''}>${u ? '' : '🎲'}</i>${b.n}</button>`; }).join(''); }
 $('est').innerHTML = [...ESTADIOS, { id: 'sorteio', n: 'Sorteio', ic: '🎲' }].map(e => `<button class="pill${e.id === (opt.est || 'sorteio') ? ' sel' : ''}" data-e="${e.id}"><span class="ce">${e.ic}</span>${e.n}${e.p ? `<small>${e.p}</small>` : ''}</button>`).join('');
 $('prorr').innerHTML = [[false, '⏭️', 'Não, direto pros pênaltis'], [true, '⏱️', 'Sim, prorrogação']].map(([k, e, n]) => `<button class="pill${k === !!opt.prorr ? ' sel' : ''}" data-p="${k ? 1 : 0}"><span class="ce">${e}</span>${n}</button>`).join('');
 $('gfxE').innerHTML = [['auto', '🔄', 'Automático'], ['leve', '🪶', 'Leve'], ['normal', '⚽', 'Normal'], ['bonito', '✨', 'Bonito']].map(([k, e, n]) => `<button class="pill${k === (opt.gq || 'auto') ? ' sel' : ''}" data-g="${k}"><span class="ce">${e}</span>${n}</button>`).join('');
 $('btnE').innerHTML = [['todos', '🎮', 'Todos'], ['simples', '🧸', 'Só 3 botões']].map(([k, e, n]) => `<button class="pill${k === (opt.btn === 'simples' ? 'simples' : 'todos') ? ' sel' : ''}" data-b="${k}"><span class="ce">${e}</span>${n}</button>`).join('');
 $('lerE').innerHTML = [[1, '🔊', 'Sim'], [0, '🔇', 'Não']].map(([k, e, n]) => `<button class="pill${k === (opt.ler === 0 ? 0 : 1) ? ' sel' : ''}" data-l="${k}"><span class="ce">${e}</span>${n}</button>`).join('');
 if ($('molE')) $('molE').innerHTML = [['s', '🧸', 'Suave'], ['n', '⚽', 'Normal'], ['r', '🔥', 'Realista']].map(([k, e, n]) => `<button class="pill${k === (opt.mol || 'n') ? ' sel' : ''}" data-m="${k}"><span class="ce">${e}</span>${n}</button>`).join('');
 if ($('camE')) $('camE').innerHTML = [['m', '🖼️', 'Moldura com escudo'], ['cl', '👕', 'Clássicas (listras)']].map(([k, e, n]) => `<button class="pill${k === (opt.cam === 'cl' ? 'cl' : 'm') ? ' sel' : ''}" data-c="${k}"><span class="ce">${e}</span>${n}</button>`).join('');
 $('clima').innerHTML = CLIMAS.map(([k, e, n]) => `<button class="pill${k === (opt.clima || 'auto') ? ' sel' : ''}" data-c="${k}"><span class="ce">${e}</span>${n}</button>`).join('');
 $('dur').innerHTML = DURS.map(m => `<button class="pill${m === opt.m ? ' sel' : ''}" data-m="${m}">${m} min</button>`).join('');
 $('mCompS').textContent = TORS.length ? `${TORS.length} salva${TORS.length > 1 ? 's' : ''} · Brasileirão, Libertadores, Champions, Copa do Mundo...` : 'Carreira, Brasileirão, Copa do Brasil, Libertadores, Champions, Copa do Mundo';
 $('stats').textContent = `Vitórias ${rec.w} · Empates ${rec.e} · Derrotas ${rec.l} · Gols ${rec.g}`;
 { const v = String(window.ITA_VERSAO || ''), el = $('versao'); if (el) el.textContent = /^\d{12}/.test(v) ? `versão ${v.slice(6, 8)}/${v.slice(4, 6)}/${v.slice(0, 4)} ${v.slice(8, 10)}:${v.slice(10, 12)}` : v ? 'versão ' + v : ''; }
 if (typeof CL !== 'undefined') { $('mMoe').textContent = fmtM(CL.m) + ' 🪙'; $('mPresS').textContent = ciPode() ? `Hoje: ${premioTxt(PREMIOS[CL.ci.n % 7])} — toque para pegar!` : 'Já pegou hoje. Volte amanhã!'; $('mPres').classList.toggle('pisca', ciPode()); $('mMerS').textContent = `Compre craques com moedas · ${CL.cards.length} no seu clube`; }
}
function goMenu() { stopMatch(); renderMenu(); screen('menu'); }
$('celF').onclick = e => { const b = e.target.closest('button'); if (b) { opt.cf = b.dataset.k; saveOpt(); renderMenu(); } };
$('mDes').onclick = () => { const { c } = desHoje(), st = LS.get('ita-des', {}); speak('Desafio do dia: ' + c[2] + (st.dia === desHoje().dia && st.ok ? '. Você já conseguiu!' : '. Vale 500 moedas!')); };
$('diff').onclick = e => { const b = e.target.closest('button'); if (b) { opt.d = b.dataset.k; saveOpt(); renderMenu(); } };
$('bolas').onclick = e => { const b = e.target.closest('button'); if (b) { opt.bola = b.dataset.b; saveOpt(); renderMenu(); } };
$('est').onclick = e => { const b = e.target.closest('button'); if (b) { opt.est = b.dataset.e; saveOpt(); renderMenu(); } };
$('prorr').onclick = e => { const b = e.target.closest('button'); if (b) { opt.prorr = b.dataset.p === '1'; saveOpt(); renderMenu(); } };
$('gfxE').onclick = e => { const b = e.target.closest('button'); if (!b) return; opt.gq = b.dataset.g; LS.del('ita-gqa'); saveOpt(); renderMenu(); speak({ auto: 'Automático: o jogo se ajusta ao celular.', leve: 'Leve: mais rápido em celular simples.', normal: 'Normal.', bonito: 'Bonito: mais detalhes, gasta mais bateria.' }[opt.gq]); if (R) { R.setPixelRatio(gqPR(opt.gq === 'auto' ? 'normal' : opt.gq)); resize3D(); gqSombra(opt.gq !== 'leve'); } };
$('btnE').onclick = e => { const b = e.target.closest('button'); if (!b) return; opt.btn = b.dataset.b; saveOpt(); renderMenu(); speak({ simples: 'Só três botões: tocar, chutar e driblar.', todos: 'Todos os botões.' }[opt.btn]); };
$('lerE').onclick = e => { const b = e.target.closest('button'); if (!b) return; opt.ler = +b.dataset.l; saveOpt(); renderMenu(); if (opt.ler) speak('Vou ler os botões do menu.'); };
if ($('molE')) $('molE').onclick = e => { const b = e.target.closest('button'); if (b) { opt.mol = b.dataset.m; saveOpt(); renderMenu(); speak({ s: 'Suave: o jogador vira rápido e conduz fácil.', n: 'Normal.', r: 'Realista: o jogador tem mais peso, como na vida real.' }[b.dataset.m]); } };
if ($('camE')) $('camE').onclick = e => { const b = e.target.closest('button'); if (b) { opt.cam = b.dataset.c; saveOpt(); renderMenu(); } };
$('clima').onclick = e => { const b = e.target.closest('button'); if (b) { opt.clima = b.dataset.c; saveOpt(); renderMenu(); } };
$('dur').onclick = e => { const b = e.target.closest('button'); if (b) { opt.m = +b.dataset.m; saveOpt(); renderMenu(); } };
for (const k of ['p1', 'p2']) {
 $('n_' + k).oninput = e => { opt[k].nm = e.target.value.trim().slice(0, 22); saveOpt(); };
 $('f_' + k).onclick = () => abrirEditor(opt[k].look || lookPadrao('menu:' + k), k === 'p1' ? 'Seu craque (camisa 10)' : 'Parceiro (camisa 9)', L => { opt[k].look = L; delete opt[k].ph; saveOpt(); renderMenu(); });
}
$('mAmis').onclick = () => openPick('amis');
$('mPen').onclick = () => openPick('pen');
$('escAj').onclick = () => escAjuda();
$('menu').addEventListener('pointerdown', e => { const b = e.target.closest('.mode'); if (!b || opt.ler === 0) return; const t = b.querySelector('b'); if (t) speak(t.textContent); }, true);
const PROG_FORA = ['ita-album']; // replays dos golaços: grandes demais para caber no código
const b64 = u => { let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(t); }, unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function zipa(txt, dir) { const cs = dir ? new CompressionStream('gzip') : new DecompressionStream('gzip'), st = new Blob([txt]).stream().pipeThrough(cs); return new Uint8Array(await new Response(st).arrayBuffer()); }
async function progCodigo() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('ita') && !PROG_FORA.includes(k)) o[k] = localStorage.getItem(k); } const j = JSON.stringify(o);
 if (window.CompressionStream) try { return 'ITAFC27z:' + b64(await zipa(new TextEncoder().encode(j), 1)); } catch (e) {} return 'ITAFC27:' + b64(new TextEncoder().encode(j)); }
async function progLer(c) { c = (c || '').trim().replace(/\s+/g, ''); try { let j; if (c.startsWith('ITAFC27z:')) j = new TextDecoder().decode(await zipa(unb64(c.slice(9)), 0)); else if (c.startsWith('ITAFC27:')) j = new TextDecoder().decode(unb64(c.slice(8))); else return null; const o = JSON.parse(j); return o && typeof o === 'object' && Object.keys(o).some(k => k.startsWith('ita')) ? o : null; } catch (e) { return null; } }
// salva sozinho em arquivo (app Android) sempre que o progresso muda; confere a cada 20 s
function progJSON() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('ita') && !PROG_FORA.includes(k)) o[k] = localStorage.getItem(k); } return o; }
let progUlt = ''; function progAuto() { if (!NATIVO || ITA_NOVO) return; /* instalação nova: só salva depois de decidir se recupera o antigo */ try { const d = progJSON(), j = JSON.stringify(d); if (j === progUlt || j.length < 30) return; progUlt = j; NATIVO.salvar(JSON.stringify({ app: 'ItaFC27', t: Date.now(), d })); } catch (e) {} }
if (NATIVO) { setTimeout(progAuto, 4000); setInterval(progAuto, 20000); addEventListener('visibilitychange', () => { if (document.hidden) progAuto(); }); }
window.itaRecuperou = t => { let o = null; try { o = JSON.parse(t); } catch (e) {} if (!o || o.app !== 'ItaFC27' || !o.d) { $('prog').classList.remove('hidden'); $('prMsg').textContent = '❌ Esse arquivo não é um progresso do Ita FC27. Procure o arquivo ' + (NATIVO ? NATIVO.onde() : '') + '.'; return; }
 const dt = new Date(o.t || 0).toLocaleDateString('pt-BR'); const vai = () => { for (const k of Object.keys(localStorage)) if (k.startsWith('ita') && !PROG_FORA.includes(k)) localStorage.removeItem(k); for (const k in o.d) if (k.startsWith('ita')) localStorage.setItem(k, o.d[k]); progUlt = ''; location.reload(); };
 if (ITA_NOVO) vai(); else pergunta(`Trocar o progresso deste celular pelo do arquivo (salvo em ${dt})? O progresso de agora vai sumir.`, 'Trocar', vai); };
async function progAbrir(modo) {
 $('prog').classList.remove('hidden'); $('prT').textContent = modo === 's' ? '💾 Salvar meu progresso' : '📥 Recuperar progresso';
 $('prTx').value = modo === 's' ? 'Gerando…' : ''; $('prTx').readOnly = modo === 's'; $('prMsg').textContent = modo === 's' ? 'Copie este código e guarde (no WhatsApp, e-mail ou bloco de notas). Ele traz de volta moedas, times, figurinhas e troféus (os vídeos do álbum de golaços não vão junto).' : 'Cole aqui o código que você guardou. O progresso atual deste celular será trocado por ele.';
 $('prCop').classList.toggle('hidden', modo !== 's'); $('prArq').classList.toggle('hidden', modo === 's' || !NATIVO); $('prShr').classList.toggle('hidden', modo !== 's' || !navigator.share); $('prOk').classList.toggle('hidden', modo === 's');
 if (modo === 's') $('prTx').value = await progCodigo();
}
$('prArq').onclick = () => NATIVO && NATIVO.escolher();
if (ITA_NOVO) setTimeout(() => { if ($('menu').classList.contains('hidden')) return; progAbrir('r'); $('prog').classList.add('soArq'); $('prArq').innerHTML = '📂 Recuperar meu jogo'; $('prT').textContent = '👋 Já jogou antes?'; $('prMsg').textContent = 'Toque em Recuperar meu jogo e depois toque no arquivo progresso-ita-fc27. Se é a primeira vez que joga, é só fechar no ✕.'; }, 2500);
$('opSalv').onclick = () => progAbrir('s'); $('opRec').onclick = () => progAbrir('r'); $('prX').onclick = () => { $('prog').classList.add('hidden'); $('prog').classList.remove('soArq'); $('prArq').innerHTML = '📂 Escolher arquivo do celular'; if (ITA_NOVO) { ITA_NOVO = false; setTimeout(progAuto, 3000); } };
$('prCop').onclick = async () => { const t = $('prTx'); let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { t.select(); try { ok = document.execCommand('copy'); } catch (_) {} } $('prMsg').textContent = ok ? '✅ Código copiado! Agora cole no WhatsApp ou num bloco de notas para guardar.' : 'Segure o dedo no código e escolha Copiar.'; };
$('prShr').onclick = () => { try { navigator.share({ title: 'Progresso Ita FC27', text: $('prTx').value }); } catch (e) {} };
$('prOk').onclick = async () => { const o = await progLer($('prTx').value); if (!o) { $('prMsg').textContent = '❌ Esse código não é válido. Confira se copiou ele inteiro.'; return; } pergunta('Trocar o progresso deste celular pelo do código? O progresso de agora vai sumir.', 'Trocar', () => { for (const k of Object.keys(localStorage)) if (k.startsWith('ita') && !PROG_FORA.includes(k)) localStorage.removeItem(k); for (const k in o) if (k.startsWith('ita')) localStorage.setItem(k, o[k]); location.reload(); }); };
$('escA1').onclick = () => { $('escEsc').classList.add('hidden'); escIr(1); }; $('escA2').onclick = () => { $('escEsc').classList.add('hidden'); escIr(2); }; $('escX').onclick = () => $('escEsc').classList.add('hidden');
$('mEsc').onclick = () => { $('escA2s').textContent = LS.get('ita-esc2', 0) ? '✅ Já completou' : 'Elástico, chapéu, puxada e roubar a bola'; $('escA1s').textContent = LS.get('ita-esc1', 0) ? '✅ Já completou' : 'Conduzir, cortar, passar e chutar'; $('escEsc').classList.remove('hidden'); speak('Escolha a aula'); };
function escIr(aula) { const l = LS.get('ita-last', 'fla'), me = TB[l] ? l : TEAMS[0].id, op = TEAMS.filter(t => t.id !== me && t.g === TB[me].g).sort((a, c) => a.r - c.r)[0] || TEAMS.find(t => t.id !== me); startMatch(me, op.id, { mode: 'esc', clima: 'dia', aula }); }
$('mComp').onclick = () => openComp();
$('mCria').onclick = () => openCria(null);

/* --- criar time novo --- */
const ICS = ['⚽', '🦁', '🦅', '🐯', '🐺', '🦈', '🐉', '⭐', '🔥', '⚡', '👑', '🐊', '🦜', '🐂', '🌊', '🌵', '🐝', '🦊', '🚀', '🏰'];
const FORCA = [73, 76, 79, 83, 88];
let CR = null, crApArm = false, crAba = 'time', crEstT = 0;
const CR_ABAS = ['time', 'uni', 'masc', 'est'];
const MASCS = [['🦁', 'Leão', 'Leãozinho'], ['🐯', 'Tigre', 'Tigrão'], ['🐺', 'Lobo', 'Lobão'], ['🦅', 'Águia', 'Aguinha'], ['🐓', 'Galo', 'Galinho'], ['🐷', 'Porquinho', 'Porquinho'], ['🦊', 'Raposa', 'Raposinha'], ['🐶', 'Cachorro', 'Totó'], ['🐱', 'Gato', 'Gatinho'], ['🐵', 'Macaco', 'Macaquinho'], ['🐻', 'Urso', 'Ursão'], ['🐼', 'Panda', 'Pandinha'], ['🦈', 'Tubarão', 'Tubarãozinho'], ['🐉', 'Dragão', 'Dragãozinho'], ['🦄', 'Unicórnio', 'Unicórnio'], ['🐸', 'Sapo', 'Sapinho'], ['🐧', 'Pinguim', 'Pinguinzinho'], ['🦖', 'Dinossauro', 'Dino'], ['🐴', 'Cavalo', 'Cavalinho'], ['🐰', 'Coelho', 'Coelhinho']];
const gritoDe = t => (t && t.grito) || ('Vai, ' + (t ? t.n : 'time') + '!');
const temGrito = id => TB[id] && TB[id].g === 'm';
let CJ = LS.get('ita-cj', null), CJD = null;
const CJ_APOS = 36;
const cjIdade = () => CJ ? (CJ.idade || 16 + (CJ.temp || 1)) : 17;
// rosto do craque com a idade: barba aos 30, cabelo grisalho aos 33 (só na cópia; o rosto escolhido fica guardado)
function cjLook() { const L = Object.assign({}, CJ.look || {}), i = cjIdade(); if (i >= 30 && (!L.barba || L.barba === 'nada')) L.barba = i >= 33 ? 'cheia' : 'cavanhaque'; if (i >= 33 && L.cab !== 'careca') L.cc = '#a7a7a7'; return L; }
const CJEST = [['art', '⚽', 'Artilheiro', 'chu', 'chuta mais forte e certeiro'], ['vel', '⚡', 'Velocista', 'vel', 'corre muito'], ['dri', '🪄', 'Driblador', 'dri', 'dribla todo mundo'], ['gar', '🎯', 'Garçom', 'pas', 'passa muito bem'], ['xer', '🧱', 'Xerife', 'def', 'rouba muitas bolas']];
const CJATN = { vel: 'Velocidade', chu: 'Chute', pas: 'Passe', dri: 'Drible', def: 'Defesa' };
function cjAt(role, pos, o, est, bon) {
 const a = k => cl(Math.round(o + k), 40, 99), lat = pos === 'Lateral', vol = pos === 'Volante', pon = pos === 'Ponta';
 const at = role === 'def' ? { vel: a(lat ? 4 : -2), chu: a(-14), pas: a(lat ? 0 : -3), dri: a(lat ? -2 : -8), def: a(lat ? 4 : 8) }
  : role === 'mid' ? { vel: a(2), chu: a(vol ? -6 : 4), pas: a(6), dri: a(vol ? -2 : 6), def: a(vol ? 4 : -10) }
  : { vel: a(pon ? 8 : 4), chu: a(pon ? 2 : 8), pas: a(0), dri: a(pon ? 8 : 5), def: a(-18) };
 const e = CJEST.find(x => x[0] === est); if (e) for (const k in at) at[k] = cl(at[k] + (k === e[3] ? 8 : k === 'def' && e[3] !== 'def' ? 0 : -2), 40, 99);
 if (bon) for (const k in bon) if (at[k] != null) at[k] = cl(at[k] + bon[k], 40, 99);
 return at;
}
const cjRole = p => ['Zagueiro', 'Lateral'].includes(p) ? 'def' : ['Meia', 'Volante'].includes(p) ? 'mid' : 'fwd';
const CJPOS = [['Atacante', '⚽', 9], ['Ponta', '⚡', 7], ['Meia', '🎯', 10], ['Volante', '🛡️', 5], ['Zagueiro', '🧱', 3], ['Lateral', '🏃', 2]];
const cjSalva = () => LS.set('ita-cj', CJ);
function cjInjeta(r0) {
 if (!CJ || !CJ.time) return null; let i = r0.findIndex((d, k) => k < TIT && d.pos === CJ.pos); if (i < 0) i = r0.findIndex((d, k) => k < TIT && d.role !== 'gk'); if (i < 0) return null;
 const d = r0[i], o = CJ.ovr, at = cjAt(d.role, d.pos, o, CJ.estilo, cjBonus()), fol = CJ.fol == null ? 100 : CJ.fol; if (fol < 50) { const m = Math.round((50 - fol) / 6); for (const k in at) at[k] = cl(at[k] - (k === 'vel' ? m + 2 : m), 40, 99); } d.boot = CJ.chut || null;
 const dup = r0.find((x, k) => k !== i && x.n === CJ.n); if (dup) dup.n = d.n;
 Object.assign(d, { nome: CJ.nome, lbl: CJ.nome, n: CJ.n, at, look: cjLook(), skin: CJ.look.pele, hair: cjLook().cc, img: null, face: '', cj: true }); delete d.carta;
 return d.ri;
}
function cjNoticia(txt) { CJ.news = [{ txt, temp: CJ.temp, d: Date.now() }].concat(CJ.news || []).slice(0, 8); }
function cjManchete(me, op, a, c, pk, g, as, nota, ven, emp) {
 const N = CJ.nome, T = TB[me] ? TB[me].n : 'time', O = TB[op] ? TB[op].n : 'adversário', pl = `${a} x ${c}`, R = L => L[Math.random() * L.length | 0];
 if (g >= 3) return R([`HAT-TRICK! ${N} faz ${g} e o ${T} atropela o ${O} (${pl})`, `${N} imparável: ${g} gols contra o ${O}!`]);
 if (g === 2) return R([`${N} marca duas vezes e ${ven ? 'garante a vitória' : 'brilha'} contra o ${O} (${pl})`, `Doblete! ${N} faz 2 no ${O}`]);
 if (g === 1 && ven) return R([`Gol de ${N} ajuda o ${T} a vencer o ${O} por ${pl}`, `${N} decide e o ${T} vence o ${O}!`]);
 if (g === 1) return `${N} deixa o dele, mas o ${T} ${emp ? 'só empata' : 'perde'} com o ${O} (${pl})`;
 if (as >= 2) return `Garçom! ${N} dá ${as} assistências contra o ${O}`;
 if (as === 1) return `${N} dá o passe para gol ${ven ? 'na vitória' : 'no jogo'} contra o ${O} (${pl})`;
 if (pk) return ven ? `Nos pênaltis, o ${T} passa pelo ${O}` : `O ${T} cai nos pênaltis para o ${O}`;
 if (nota >= 7.5) return `Mesmo sem gol, ${N} é o melhor em campo contra o ${O}`;
 return ven ? `${T} vence o ${O} por ${pl}; ${N} ajudou o time` : emp ? `${T} e ${O} empatam: ${pl}` : `${T} perde para o ${O} (${pl}); ${N} promete reação`;
}
function cjFim(a, c, pk, X) {
 X = X || { ri: S.cjRi, gols: S.gols || [], ctx: (S && S.ctx) || {}, me: S.me, op: S.op, fotos: S.cjFotos || [], foto: S.foto || null };
 const fora = !!X.fora, ri = X.ri, gs = X.gols.filter(g => g.side === 0), g = fora || ri == null || ri < 0 ? 0 : gs.filter(x => x.i === ri).length, as = fora || ri == null || ri < 0 ? 0 : gs.filter(x => x.a === ri).length;
 const ven = a > c || (pk && pk[0] > pk[1]), emp = a === c && !ven, fol0 = CJ.fol == null ? 100 : CJ.fol;
 let txt = '';
 if (fora) { CJ.fol = Math.min(100, fol0 + 55); const les = CJ.les > 0; if (les) CJ.les--; txt = `${les ? '🩹' : '😴'} ${CJ.nome} ${les ? 'ficou fora, se recuperando da lesão' : 'descansou'}. Jogo: ${(TB[X.me] || {}).a || ''} ${a} x ${c} ${(TB[X.op] || {}).a || ''}${pk ? ` (pênaltis ${pk.join(' x ')})` : ''}. Fôlego ${CJ.fol}%.`; cjNoticia(`${TB[X.me] ? TB[X.me].n : ''} ${ven ? 'vence o' : emp ? 'empata com o' : 'perde para o'} ${TB[X.op] ? TB[X.op].n : ''} (${a} x ${c}) sem ${CJ.nome}`); }
 else {
 let nota = 6 + g * 1.3 + as * .9 + (ven ? .6 : emp ? 0 : -.5) + rnd(-.3, .4); nota = Math.round(cl(nota, 3, 10) * 2) / 2;
 const ganho = nota >= 8.5 ? 2 : nota >= 6.5 ? 1 : 0, ov0 = CJ.ovr; CJ.ovr = Math.min(96, CJ.ovr + ganho);
 Object.assign(CJ, { jogos: CJ.jogos + 1, gols: CJ.gols + g, ass: CJ.ass + as, jt: CJ.jt + 1, gt: CJ.gt + g, notas: (CJ.notas || []).concat(nota).slice(-30) });
 CJ.fol = Math.max(0, fol0 - 20); cjNoticia(cjManchete(X.me, X.op, a, c, pk, g, as, nota, ven, emp)); cjAlbum(X, g);
 const cx0 = X.ctx || {}, vSal = Math.round((cx0.sel ? 220 : CJ.sal || salDe(CJ.time)) * (ven ? 1.5 : 1)); CJ.din = (CJ.din || 0) + vSal;
 txt = `⭐ ${CJ.nome}: nota ${String(nota).replace('.', ',')}${g ? `, ${g} gol${g > 1 ? 's' : ''}` : ''}${as ? `, ${as} assistência${as > 1 ? 's' : ''}` : ''}. Força ${CJ.ovr}${CJ.ovr > ov0 ? ` (+${CJ.ovr - ov0})` : ''}.`;
 const meu = TB[CJ.time] ? TB[CJ.time].r : 70;
 if (nota >= 7 && (CJ.props || []).length < 3 && Math.random() < .5) {
  const cand = TEAMS.filter(t => (t.g === 'c' || (CJ.ovr >= 78 && t.g === 'sa') || (CJ.ovr >= 80 && (t.g === 'eu' || t.g === 'ee'))) && t.id !== CJ.time && t.r > meu && t.r <= CJ.ovr + 10 && !(CJ.props || []).includes(t.id) && ligaKey(t.id) && ligaDe(ligaKey(t.id)).ids.includes(t.id));
  if (cand.length) { const t = cand[Math.random() * cand.length | 0]; CJ.props = (CJ.props || []).concat(t.id); txt += ` 📩 O ${t.n} quer contratar você!`; cjNoticia(`Mercado: o ${t.n} quer contratar ${CJ.nome}!`); setTimeout(() => speak(`Notícia! O ${t.n} quer contratar ${CJ.nome}!`), 2500); }
 }
 txt += ` 💰 +${fmtM(vSal)} 🪙 de salário.`;
 txt += ` 🔋 Fôlego ${CJ.fol}%.`;
 if (fol0 < 35 && Math.random() < .35) { CJ.les = 1; txt += ` 🩹 ${CJ.nome} sentiu uma lesão por cansaço e vai ficar fora do próximo jogo.`; cjNoticia(`${CJ.nome} sente lesão e desfalca o ${TB[CJ.time].n} no próximo jogo`); setTimeout(() => speak(`Ih! ${CJ.nome} se machucou de cansaço. Precisa descansar um jogo.`), 4200); }
 else if (CJ.fol < 35) txt += ' Ele está cansado: descansar um jogo ajuda!';
 }
 const cx = X.ctx || {};
 CJ.ouro = null;
 if (cx.sel) { CJ.conv = null; if (fora) { cjSalva(); return ' ' + txt; } CJ.selJ = (CJ.selJ || 0) + 1; CJ.selG = (CJ.selG || 0) + g; txt += ` 🌍 Jogo pela Seleção${g ? ': GOL do craque!' : '!'}`; if (g >= 3) conquista('hat'); cjSalva(); return ' ' + txt; }
 if (cx.copa != null && CJ.copas && CJ.copas.L[cx.copa]) { const C = CJ.copas.L[cx.copa], fase = FASES[C.fase]; C.res.push([C.adv, a, c, pk ? pk.join('-') : '']);
  if (ven) { C.rest = C.rest.filter(x => x !== C.adv).map(x => [x, TB[x].r + rnd(0, 10)]).sort((x, y) => y[1] - x[1]).map(x => x[0]); C.rest = C.rest.slice(0, Math.floor(C.rest.length / 2)); C.fase++; C.adv = null;
   if (C.fase >= 4) { C.vivo = false; C.camp = true; CJ.tits = (CJ.tits || 0) + 1; CJ.campAgora = 1; txt += ` 🏆 CAMPEÃO DA ${C.nome.toUpperCase()}!`; cjNoticia(`É CAMPEÃO! ${TB[CJ.time].n} conquista a ${C.nome}${fora ? '' : ' com ' + CJ.nome}`); cjAlbumTitulo(X, `🏆 Campeão da ${C.nome}`); trofeuAdd(C.nome, CJ.time, null, a, c, pk, CJ.nome); setTimeout(() => speak(`${TB[CJ.time].n} é campeão da ${C.nome}!`), 3200); }
   else txt += ` ${C.ic} Passou na ${C.nome}! Próxima fase: ${FASES[C.fase]}.`; }
  else { C.vivo = false; txt += ` ${C.ic} Eliminado da ${C.nome} ${FASE_NA[C.fase]}.`; }
  if (g >= 3) conquista('hat'); cjSalva(); return ' ' + txt; }
 const LG = cjLiga(); if (LG) { for (const k in CJ.ligas) { const L = CJ.ligas[k]; ligaRodada(L, L === LG ? { id: CJ.time, a, c } : null); }
  { const R = cjRival(); if (R) { R.g += poisson(.5 + ((TB[R.time] || {}).r - 75) / 90); txt += ` 🥇 Artilharia: ${CJ.nome} ${CJ.gt} × ${R.g} ${R.nome}.`; } }
  { const n = LG.cal.length, ult = (CJ.notas || []).slice(-4), md = ult.reduce((x, y) => x + y, 0) / Math.max(1, ult.length), sel = CJ.sel || 'bra';
   if ([Math.round(n * .3), Math.round(n * .7)].includes(LG.rod) && md >= 7 && CJ.ovr >= 70 && TB[sel]) { const ops = TEAMS.filter(t => t.g === 's' && t.id !== sel); const ad = ops[(Math.random() * ops.length) | 0]; if (ad) { CJ.conv = { adv: ad.id, nova: true }; txt += ` 🌍 ${CJ.nome} foi CONVOCADO para a Seleção!`; cjNoticia(`Convocado! ${CJ.nome} vai defender a Seleção`); setTimeout(() => speak(`Atenção! ${CJ.nome} foi convocado para a seleção!`), 3600); } } }
  const ps = ligaPos(LG, CJ.time); if (ps && LG.rod < LG.cal.length) txt += ` 📊 ${ps.pos}º lugar ${naLiga(LG.nome)} (${ps.p} pontos), rodada ${LG.rod} de ${LG.cal.length}.`; }
 const fimT = LG ? LG.rod >= LG.cal.length : CJ.jt >= 10;
 if (fimT) { const RV = CJ.rival && CJ.rival.temp === CJ.temp ? CJ.rival : null, rival = RV ? RV.g : Math.max(4, Math.round((rnd(5, 9) + (CJ.ovr - 72) / 6) * (LG ? LG.cal.length / 10 : 1))), ganhou = RV ? CJ.gt > RV.g || (CJ.gt === RV.g && CJ.gt > 0) : CJ.gt >= rival, ps = LG ? ligaPos(LG, CJ.time) : null;
  CJ.qual = ps && ps.pos <= 4 ? CJ.time : null;
  if (ps) { txt += ` 🏁 ${LG.nome}: ${ps.pos}º lugar com ${ps.p} pontos.`; if (ps.pos === 1) { CJ.tits = (CJ.tits || 0) + 1; CJ.campAgora = 1; txt += ` 🏆 ${TB[CJ.time].n} é CAMPEÃO!`; cjNoticia(`${TB[CJ.time].n} é campeão ${naLiga(LG.nome)}!`); cjAlbumTitulo(X, `🏆 Campeão ${naLiga(LG.nome)}`); trofeuAdd(LG.nome, CJ.time, null, ps.p, 0, null, CJ.nome); setTimeout(() => speak(`${TB[CJ.time].n} é campeão ${/^Campeonato/.test(LG.nome) ? 'do' : 'da'} ${LG.nome}!`), 3200); } }
  CJ.hist = (CJ.hist || []).concat({ temp: CJ.temp, time: CJ.time, gols: CJ.gt, ouro: ganhou ? 1 : 0, pos: ps ? ps.pos : null, liga: LG ? LG.nome : '' }); CJ.ligas = {}; txt += ` 🎉 Fim da temporada ${CJ.temp}: ${CJ.gt} gols!`;
  if (ganhou) { CJ.bolas = (CJ.bolas || 0) + 1; CJ.ouro = { temp: CJ.temp, gols: CJ.gt }; cjNoticia(`${CJ.nome} ganha a Bola de Ouro com ${CJ.gt} gols!`); cjAlbumTitulo(X, `🌟 Bola de Ouro (${CJ.gt} gols)`); txt += ` 🌟 ${CJ.nome} é o ARTILHEIRO e ganhou a BOLA DE OURO!`; trofeuAdd('Bola de Ouro', CJ.time, null, CJ.gt, 0, null, CJ.nome); }
  else txt += RV ? ` ${RV.nome} foi o artilheiro com ${RV.g} gols. Faltou pouco para a Bola de Ouro!` : ` O artilheiro fez ${rival} gols. Faltou pouco para a Bola de Ouro!`;
  CJ.idade = cjIdade() + 1; CJ.temp++; CJ.jt = 0; CJ.gt = 0; CJ.fol = 100; CJ.les = 0;
  if (CJ.idade >= CJ_APOS) { CJ.fim = 1; txt += ` 👋 Aos ${CJ.idade} anos, ${CJ.nome} pendurou as chuteiras! Que carreira: ${CJ.gols || 0} gols em ${CJ.jogos || 0} jogos!`; cjNoticia(`Adeus, lenda! ${CJ.nome} se despede do futebol com ${CJ.gols || 0} gols`); cjAlbAdd(rostoURL(cjLook(), 120), `👋 Despedida aos ${CJ.idade} anos · ${CJ.gols || 0} gols`); trofeuAdd('Lenda do clube', CJ.time, null, CJ.gols || 0, 0, null, CJ.nome); setTimeout(() => { speak(`Obrigado, ${CJ.nome}! Depois de ${CJ.gols || 0} gols, o craque se despede do futebol. A torcida aplaude de pé!`); try { sCrowd && sCrowd(1); } catch (e) {} }, 3600); }
  else { cjNoticia(`Parabéns! ${CJ.nome} faz ${CJ.idade} anos e começa a temporada ${CJ.temp}`); txt += ` 🎂 ${CJ.nome} agora tem ${CJ.idade} anos!`; } }
 if (g >= 3) conquista('hat'); cjSalva(); return ' ' + txt;
}
/* álbum da carreira: fotos dos gols do craque e dos títulos (miniaturas, guardadas à parte) */
const cjAlbLe = () => (CJ && CJ.uid ? (LS.get('ita-cjalb', {})[CJ.uid] || []) : []);
function cjAlbAdd(u, leg) { if (!u || !CJ) return; CJ.uid = CJ.uid || cjUid(); const A = LS.get('ita-cjalb', {}), L = A[CJ.uid] || []; L.unshift({ u, leg, temp: CJ.temp, d: Date.now() }); A[CJ.uid] = L.slice(0, 12); const vivos = new Set([CJ.uid, ...cjsLe().map(x => x.uid)]); for (const k in A) if (!vivos.has(k)) delete A[k]; try { LS.set('ita-cjalb', A); } catch (e) {} }
function cjAlbum(X, g) { const F = (X.fotos || []).slice(0, 2); for (const f of F) cjAlbAdd(f, `⚽ Gol contra o ${TB[X.op] ? TB[X.op].n : 'adversário'} · temporada ${CJ.temp}`); }
function cjAlbumTitulo(X, leg) { if (X.foto) fotoMini(X.foto).then(m => cjAlbAdd(m || rostoURL(cjLook(), 120), leg)); else cjAlbAdd(rostoURL(cjLook(), 120), leg); }
function fotoMini(src) { return new Promise(r => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * i.height / i.width); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); try { r(c.toDataURL('image/jpeg', .6)); } catch (e) { r(null); } }; i.onerror = () => r(null); i.src = src; }); }
/* descansar (ou ficar fora por lesão): o time joga sem o craque e o resultado é simulado */
let CJMSG = '';
function cjDescansa() {
 const P = cjProx(); if (!P.adv || !TB[P.adv]) return; let sc = simMatch(P.me, P.adv); sc = [Math.max(0, sc[0] - (Math.random() < .35 ? 1 : 0)), sc[1]]; let pk = null;
 if (P.tipo === 'copa' && sc[0] === sc[1]) pk = Math.random() < .5 ? [5, 4] : [3, 4];
 if (P.tipo === 'liga') CJ.adv = null;
 let txt = cjFim(sc[0], sc[1], pk, { fora: true, ri: -1, gols: [], ctx: { mode: 'cj', copa: P.tipo === 'copa' ? P.ci : null, sel: P.tipo === 'sel' ? 1 : 0 }, me: P.me, op: P.adv, fotos: [], foto: null });
 if (CJ.campAgora && CJ.tits && CJ.tits % 3 === 0) { const cr = coroaPrep(P.me, null, CJ.tits); if (cr) txt += ` 👑 ${cr.nome} ganhou a coroa ${COROA_N[cr.niv]}! +${fmtM(cr.pr)} 🪙`; } /* descansando também ganha a coroa, sem cerimônia */
 CJ.campAgora = 0; CJ.ouro = null; cjSalva(); CJMSG = txt.trim(); CJTAB = 'tmp'; speak(CJMSG.replace(/[^\wÀ-ú ,.!%-]/g, ' ')); openCj();
}
function cjDec(P) { if (!P || P.tipo !== 'copa' || !CJ.copas) return ''; const C = CJ.copas.L[P.ci]; if (!C) return ''; return C.fase === 3 ? `Final da ${C.nome}` : C.fase === 2 ? `Semifinal da ${C.nome}` : ''; }
function cjAdv() { const LG = cjLiga(); if (LG && LG.rod < LG.cal.length) { const pr = LG.cal[LG.rod].find(x => x.includes(CJ.time)); if (pr) return pr[0] === CJ.time ? pr[1] : pr[0]; } const meu = TB[CJ.time] ? TB[CJ.time].r : 75, L = TEAMS.filter(t => t.g === TB[CJ.time].g && t.id !== CJ.time && Math.abs(t.r - meu) <= 7); const P = L.length ? L : TEAMS.filter(t => t.g === 'c' && t.id !== CJ.time); return P[Math.random() * P.length | 0].id; }
/* ---------- carreira: campeonato com classificação e várias carreiras ---------- */
const LIGA_NOME = { c: 'Campeonato Brasileiro', sa: 'Liga Sul-Americana', eu: 'Liga Europeia', esp: 'La Liga', ing: 'Premier League', fra: 'Ligue 1', ita: 'Série A Italiana', ale: 'Bundesliga' };
const PAIS = {"ath":"esp","rso":"esp","sev":"esp","vcf":"esp","cel":"esp","osa":"esp","gir":"esp","ray":"esp","mll":"esp","get":"esp","ecb":"esp","ala":"esp","elc":"esp","lev":"esp","ovi":"esp","che":"ing","tot":"ing","nwc":"ing","bha":"ing","whu":"ing","cry":"ing","ful":"ing","wol":"ing","bou":"ing","bre":"ing","eve":"ing","nfo":"ing","lee":"ing","bur":"ing","sun":"ing","oma":"fra","oly":"fra","asm":"fra","ogc":"fra","srf":"fra","rcs":"fra","fcn":"fra","tfc":"fra","sbr":"fra","aja":"fra","sco":"fra","hac":"fra","fcl":"fra","fcm":"fra","pfc":"fra","juv":"ita","mil":"ita","ata":"ita","laz":"ita","fio":"ita","bfc":"ita","tor":"ita","udi":"ita","gen":"ita","sas":"ita","cag":"ita","lec":"ita","prm":"ita","hve":"ita","cre":"ita","pis":"ita","b04":"ale","sge":"ale","scf":"ale","wob":"ale","m05":"ale","bmg":"ale","svw":"ale","tsg":"ale","fcu":"ale","fca":"ale","hsv":"ale","koe":"ale","fch":"ale","stp":"ale","rma":"esp","bar":"esp","atm":"esp","bet":"esp","vil":"esp","mci":"ing","liv":"ing","ars":"ing","avl":"ing","mun":"ing","psg":"fra","lil":"fra","len":"fra","ine":"ita","rom":"ita","nap":"ita","com":"ita","bay":"ale","bvb":"ale","rbl":"ale","stu":"ale"};
const naLiga = n => (/^Campeonato/.test(n || '') ? 'no ' : 'na ') + n;
function ligaKey(id) { const t = TB[id]; if (!t) return null; if (t.g === 'c' || t.g === 'sa') return t.g; return PAIS[id] || (t.g === 'eu' ? 'eu' : null); }
function ligaIdsDe(k) { const L = TEAMS.filter(t => k === 'c' || k === 'sa' ? t.g === k : k === 'eu' ? t.g === 'eu' && !PAIS[t.id] : PAIS[t.id] === k); return L.sort((a, b) => b.r - a.r).map(t => t.id).slice(0, 20); }
function ligaNova(g, incluir) {
 let ids = ligaIdsDe(g);
 for (const x of incluir || []) if (TB[x] && TB[x].g === g && !ids.includes(x)) ids[ids.length - 1] = x;
 const n = ids.length % 2 ? ids.concat('_') : ids.slice(), cal = [], arr = n.slice();
 for (let r = 0; r < n.length - 1; r++) { const pr = []; for (let i = 0; i < n.length / 2; i++) { const a = arr[i], b = arr[n.length - 1 - i]; if (a !== '_' && b !== '_') pr.push((r + i) % 2 ? [b, a] : [a, b]); } cal.push(pr); arr.splice(1, 0, arr.pop()); }
 const tab = {}; for (const id of ids) tab[id] = { id, p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 };
 return { g, nome: LIGA_NOME[g] || 'Liga', ids, cal, tab, rod: 0 };
}
function ligaRodada(L, meu) {
 const pr = L.cal[L.rod]; if (!pr) return;
 for (const [h, v] of pr) { if (meu && (h === meu.id || v === meu.id)) { if (h === meu.id) aplicaTab(L.tab, h, v, meu.a, meu.c); else aplicaTab(L.tab, h, v, meu.c, meu.a); continue; } const sc = simMatch(h, v); aplicaTab(L.tab, h, v, sc[0], sc[1]); }
 L.rod++;
}
function ligaDe(g, incluir) {
 if (!LIGA_NOME[g]) return null; CJ.ligas = CJ.ligas || {}; let L = CJ.ligas[g];
 if (L && (incluir || []).every(x => L.ids.includes(x))) return L;
 const outra = Object.values(CJ.ligas).find(x => x !== L), rod = L ? L.rod : outra ? outra.rod : Math.min(CJ.jt || 0, 18);
 L = ligaNova(g, incluir); for (let r = 0; r < rod && r < L.cal.length; r++) ligaRodada(L, null); CJ.ligas[g] = L; return L;
}
const cjLiga = () => CJ && CJ.time && TB[CJ.time] && ligaKey(CJ.time) ? ligaDe(ligaKey(CJ.time), [CJ.time]) : null;
function ligaPos(L, id) { const o = ordTab(L.tab), i = o.findIndex(x => x.id === id); return i < 0 ? null : { pos: i + 1, p: o[i].p }; }
const cjsLe = () => LS.get('ita-cjs', []);
const cjUid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
function cjGuarda() { if (!CJ || !CJ.time) return; CJ.uid = CJ.uid || cjUid(); const L = cjsLe().filter(x => x.uid !== CJ.uid); L.unshift(CJ); LS.set('ita-cjs', L.slice(0, 12)); }
function cjOutrasHTML() { const L = cjsLe().filter(x => x.time && TB[x.time]); if (!L.length) return '';
 return `<span class="l">👥 Minhas outras carreiras</span>` + L.map(x => `<div class="cjpr cjout"><img src="${rostoURL(x.look, 48)}" alt=""><span><b>${esc(x.nome)}</b><small>${shield(TB[x.time], 'sm')} ${esc(TB[x.time].n)} · força ${x.ovr} · temporada ${x.temp}</small></span><button class="opb" data-a="troca" data-u="${x.uid}">Jogar</button><button class="opb" data-a="apaga" data-u="${x.uid}">${CJAPAGA === x.uid ? 'Apagar?' : '🗑️'}</button></div>`).join(''); }
let CJAPAGA = null, CJTAB = 'tmp';

/* ---------- carreira: copas, seleção, salário, loja e rival ---------- */
const COPA_NAC = { c: 'Copa do Brasil', esp: 'Copa do Rei', ing: 'Copa da Inglaterra', fra: 'Copa da França', ita: 'Copa da Itália', ale: 'Copa da Alemanha' };
const FASES = ['Oitavas de final', 'Quartas de final', 'Semifinal', 'Final'], FASE_NA = ['nas oitavas de final', 'nas quartas de final', 'na semifinal', 'na final'];
const CJSEL = ['bra', 'arg', 'por', 'fra', 'esp', 'ing', 'ale', 'ita', 'uru'];
function cjCopas() {
 const LG = cjLiga(); if (!LG) return [];
 if (CJ.copas && CJ.copas.temp === CJ.temp && CJ.copas.time === CJ.time) return CJ.copas.L;
 const k = ligaKey(CJ.time), n = LG.cal.length, me = CJ.time, L = [], rods = fr => fr.map(x => Math.max(1, Math.round(x * n)));
 const pega = ids => [me].concat(ids.filter(x => x !== me && TB[x]).sort((x, y) => TB[y].r - TB[x].r).slice(0, 15));
 const rank = LG.ids.slice().sort((a, b) => TB[b].r - TB[a].r).indexOf(me), qual = CJ.qual === me || rank < 4;
 if (COPA_NAC[k]) L.push({ nome: COPA_NAC[k], ic: '🏆', ids: pega(LG.ids), rods: rods([.16, .37, .58, .79]) });
 if (qual && (k === 'c' || k === 'sa')) L.push({ nome: 'Libertadores', ic: '🌎', ids: pega(TEAMS.filter(t => t.g === 'c' || t.g === 'sa').map(t => t.id)), rods: rods([.26, .47, .68, .89]) });
 else if (qual && k) L.push({ nome: 'Champions League', ic: '⭐', ids: pega(TEAMS.filter(t => t.g === 'eu' || t.g === 'ee').map(t => t.id)), rods: rods([.26, .47, .68, .89]) });
 for (const C of L) Object.assign(C, { fase: 0, vivo: LG.rod <= C.rods[0], rest: C.ids.slice(1), adv: null, res: [] });
 CJ.copas = { temp: CJ.temp, time: CJ.time, L: L.filter(C => C.vivo) }; cjSalva(); return CJ.copas.L;
}
function copaSorteia(C) { const o = C.rest.filter(x => TB[x]).sort((a, b) => TB[a].r - TB[b].r); if (!o.length) return null; const i = C.fase >= 2 ? o.length - 1 - (Math.random() * Math.min(2, o.length) | 0) : Math.random() * o.length | 0; return o[Math.max(0, i)]; }
function cjProx() {
 const LG = cjLiga(), sel = CJ.sel || 'bra';
 if (CJ.conv && TB[CJ.conv.adv] && TB[sel]) return { tipo: 'sel', me: sel, adv: CJ.conv.adv, rot: `🌍 Seleção: ${TB[sel].n} x ${TB[CJ.conv.adv].n}` };
 if (LG) { const L = cjCopas(); for (let i = 0; i < L.length; i++) { const C = L[i]; if (C.vivo && C.fase < 4 && LG.rod >= C.rods[C.fase]) { if (!C.adv) { C.adv = copaSorteia(C); cjSalva(); } if (C.adv) return { tipo: 'copa', ci: i, me: CJ.time, adv: C.adv, rot: `${C.ic} ${C.nome} · ${FASES[C.fase]}` }; } } }
 return { tipo: 'liga', me: CJ.time, adv: CJ.adv, rot: LG ? `📊 ${LG.nome} · rodada ${Math.min(LG.rod + 1, LG.cal.length)} de ${LG.cal.length}` : '' };
}
const salDe = id => Math.round(((TB[id] || {}).r || 70) * 2.2 + (CJ ? CJ.ovr : 64));
const RIVAIS = ['Rafa Torres', 'Leo Monteiro', 'Davi Rocha', 'Enzo Prado', 'Theo Vargas', 'Lucas Ferraz', 'Bento Lima', 'Caio Duarte', 'Nico Salgado', 'Gael Fontes'];
function cjRival() {
 const LG = cjLiga(); if (!LG) return null;
 if (!CJ.rival || CJ.rival.temp !== CJ.temp || !TB[CJ.rival.time]) { const op = LG.ids.filter(x => x !== CJ.time).sort((a, b) => TB[b].r - TB[a].r).slice(0, 5); CJ.rival = { temp: CJ.temp, nome: RIVAIS[(Math.random() * RIVAIS.length) | 0], time: op[(Math.random() * op.length) | 0] || LG.ids[0], g: Math.min(CJ.gt || 0, Math.round(LG.rod * .5)) }; cjSalva(); }
 return CJ.rival;
}
// loja do craque: o salário compra itens que melhoram o jogador (e umas coisas divertidas)
const CJLOJA = [
 ['chv', '👟', 'Chuteira Relâmpago', '+4 Velocidade', 600, { vel: 4 }], ['chc', '👟', 'Chuteira Canhão', '+4 Chute', 600, { chu: 4 }], ['chd', '🥇', 'Chuteira de Ouro', '+2 em tudo', 2500, { vel: 2, chu: 2, pas: 2, dri: 2, def: 2 }],
 ['bol', '⚽', 'Bola de treino', '+4 Drible', 450, { dri: 4 }], ['col', '🎽', 'Colete de passe', '+4 Passe', 450, { pas: 4 }], ['can', '🦵', 'Caneleira de aço', '+4 Defesa', 400, { def: 4 }],
 ['per', '🏋️', 'Personal trainer', '+1 de força (até 3 vezes)', 900, null]];
const CJCORES = [['#111111', 'Preta', 0], ['#e53935', 'Vermelha', 150], ['#1e63ff', 'Azul', 150], ['#ff4fa3', 'Rosa', 150], ['#7dff3a', 'Verde-limão', 150], ['#f4f4f4', 'Branca', 150], ['#ffcc33', 'Dourada', 400]];
const CJCOISAS = [['fone', '🎧', 'Fone de ouvido', 300], ['cao', '🐶', 'Cachorrinho', 500], ['vid', '🎮', 'Videogame', 700], ['rel', '⌚', 'Relógio', 1200], ['car', '🏎️', 'Carro esportivo', 3000], ['pis', '🏊', 'Piscina', 5000], ['cas', '🏡', 'Mansão', 8000], ['jet', '🛩️', 'Jatinho', 20000]];
function cjBonus() { const B = {}; for (const it of CJLOJA) if ((CJ.itens || []).includes(it[0]) && it[5]) for (const k in it[5]) B[k] = (B[k] || 0) + it[5][k]; return B; }
function cjLojaHTML() {
 const din = CJ.din || 0, tem = k => (CJ.itens || []).includes(k), cores = CJ.cores || ['#111111'];
 const bt = (k, ic, n, d, pr, dono) => `<button class="cjit${dono ? ' tem' : ''}" data-a="compra" data-it="${k}"><i>${ic}</i><b>${n}</b><small>${d}</small><span>${dono ? '✓ Seu' : `${fmtM(pr)} 🪙`}</span></button>`;
 return `<span class="l">🛍️ Loja do craque · 💰 ${fmtM(din)} 🪙 <small class="hint">(o salário cai aqui a cada jogo)</small></span>
  <div class="cjloja">${CJLOJA.map(([k, ic, n, d, pr]) => bt(k, ic, n, k === 'per' ? `${d} · ${CJ.pt || 0}/3` : d, pr, k === 'per' ? (CJ.pt || 0) >= 3 : tem(k))).join('')}</div>
  <span class="l">👟 Cor da chuteira</span><div class="tabs cjcor">${CJCORES.map(([c, n, pr]) => `<button class="${(CJ.chut || '#111111') === c ? 'sel' : ''}" data-a="chut" data-c="${c}"><i style="background:${c}"></i>${n}${cores.includes(c) ? '' : ` · ${pr} 🪙`}</button>`).join('')}</div>
  <span class="l">🎁 Coisas do craque</span><div class="cjloja">${CJCOISAS.map(([k, ic, n, pr]) => bt(k, ic, n, '', pr, tem(k))).join('')}</div>`;
}
function cjCompra(k) {
 const din = CJ.din || 0, it = CJLOJA.find(x => x[0] === k) || CJCOISAS.find(x => x[0] === k); if (!it) return;
 const pr = it[4] != null && CJLOJA.includes(it) ? it[4] : it[3], per = k === 'per';
 if (per ? (CJ.pt || 0) >= 3 : (CJ.itens || []).includes(k)) return;
 if (din < pr) { speak(`Falta dinheiro! Precisa de ${pr} moedas.`); setMsgMenu(`Faltam ${fmtM(pr - din)} 🪙`); return; }
 CJ.din = din - pr; if (per) { CJ.pt = (CJ.pt || 0) + 1; CJ.ovr = Math.min(96, CJ.ovr + 1); } else CJ.itens = (CJ.itens || []).concat(k);
 cjSalva(); speak(`Comprou ${it[2]}!`); openCj();
}
function setMsgMenu(t) { const el = document.querySelector('#cjB .cjloja'); if (el) { const m = document.createElement('p'); m.className = 'hint cjaviso'; m.textContent = t; el.before(m); setTimeout(() => m.remove(), 2200); } }
/* ---------- contrato: o craque assina com o dedo ---------- */
let CTR = null;
function ctrAbre(id, fim) {
 const t = TB[id], sal = salDe(id); CTR = { fim, id, sal, tinta: 0, auto: false };
 $('ctrTx').innerHTML = `<div class="ctrC">${shield(t)}<b>${esc(t.n)}</b></div><p>O <b>${esc(t.n)}</b> contrata <b>${esc(CJ.nome)}</b>, ${esc(CJ.pos)}, camisa <b>${CJ.n}</b>.</p><p>💰 Salário: <b>${fmtM(sal)} 🪙 por jogo</b> (e +50% quando o time ganha)</p><p>📅 Contrato de 2 temporadas</p>`;
 const cv = $('ctrCv'), g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); ctrLinha();
 $('ctrOk').disabled = true; $('ctrSelo').classList.remove('on'); $('ctr').classList.remove('hidden'); speak(`Contrato com o ${t.n}! Assine com o dedo na linha.`);
}
function ctrLimpa() { const cv = $('ctrCv'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); ctrLinha(); if (CTR) { CTR.tinta = 0; CTR.feito = false; } $('ctrOk').disabled = true; }
function ctrLinha() { const g = $('ctrCv').getContext('2d'); g.strokeStyle = '#8a7a5a'; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(20, 84); g.lineTo(500, 84); g.stroke(); g.setLineDash([]); g.fillStyle = '#8a7a5a'; g.font = '700 13px Nunito,Arial'; g.fillText('✕ assinatura do jogador', 22, 99); }
{ const cv = $('ctrCv'), g = cv.getContext('2d'); let ult = null;
 const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
 cv.onpointerdown = e => { if (!CTR || CTR.auto) return; if (CTR.feito) ctrLimpa(); cv.setPointerCapture(e.pointerId); ult = pt(e); };
 cv.onpointermove = e => { if (!ult || !CTR) return; const q = pt(e); g.strokeStyle = '#1b2a8f'; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(ult[0], ult[1]); g.lineTo(q[0], q[1]); g.stroke(); CTR.tinta += hyp(q[0] - ult[0], q[1] - ult[1]); ult = q; if (CTR.tinta > 70) $('ctrOk').disabled = false; };
 cv.onpointerup = cv.onpointercancel = () => { ult = null; };
}
$('ctrApaga').onclick = () => { if (CTR && !CTR.auto) { audio(); ctrLimpa(); } };
$('ctrAuto').onclick = () => { if (!CTR || CTR.auto) return; audio(); ctrLimpa(); CTR.auto = true; const cv = $('ctrCv'), g = cv.getContext('2d'), nm = CJ.nome, t0 = performance.now();
 const passo = now => { if (!CTR) return; const u = Math.min(1, (now - t0) / 1500); g.clearRect(0, 0, cv.width, 82); g.save(); g.beginPath(); g.rect(0, 0, 30 + u * 480, 82); g.clip(); g.fillStyle = '#1b2a8f'; let fs = 48; g.font = `italic ${fs}px "Segoe Script","Brush Script MT",cursive`; while (g.measureText(nm).width > 460 && fs > 20) { fs -= 3; g.font = `italic ${fs}px "Segoe Script","Brush Script MT",cursive`; } g.fillText(nm, 30, 72); g.restore(); if (u < 1) requestAnimationFrame(passo); else { $('ctrOk').disabled = false; CTR.auto = false; CTR.feito = true; } };
 requestAnimationFrame(passo); };
$('ctrOk').onclick = () => { if (!CTR) return; audio(); const C = CTR; CJ.sal = C.sal; cjSalva(); $('ctrSelo').classList.add('on'); $('ctrOk').disabled = true; speak('Contrato assinado!'); try { tone && tone(880, .12); } catch (e) {} setTimeout(() => { CTR = null; $('ctr').classList.add('hidden'); C.fim(); }, 1500); };
function openCj() {
 audio(); if (CJ && CJ.time && !TB[CJ.time]) CJ.time = null;
 if (!CJ || !CJ.time) { if (!CJD) CJD = CJ ? Object.assign({}, CJ) : { nome: '', n: 9, pos: 'Atacante', look: lookSorteio() }; cjCriaRender(); screen('cj'); return; }
 CJD = null; if (!CJ.adv || !TB[CJ.adv] || cjLiga()) { const ad = cjAdv(); if (ad !== CJ.adv) { CJ.adv = ad; cjSalva(); } }
 if (CJ.conv && CJ.conv.nova && TB[CJ.sel || 'bra']) { CJ.conv.nova = false; cjSalva(); const sl = CJ.sel || 'bra'; cjApresenta(sl, `Convocado! ${CJ.nome} vai defender a seleção! ${TB[sl].n}!`, `convocado para a Seleção: ${TB[sl].n}`, '🌍 CONVOCADO! 🌍'); return; }
 const PX = cjProx(), RV = cjRival(), CP = cjCopas();
 const LGc = cjLiga(), t = TB[CJ.time], ns = CJ.notas || [], med = ns.length ? (ns.reduce((x, y) => x + y, 0) / ns.length).toFixed(1).replace('.', ',') : '–';
 const props = CJ.fim ? [] : (CJ.props || []).filter(id => TB[id]), ab = CJTAB, tabB = (k, ic, n, badge) => `<button class="${ab === k ? 'sel' : ''}" data-a="tab" data-t="${k}">${ic} ${n}${badge ? `<em>${badge}</em>` : ''}</button>`;
 const posLiga = LGc && PX.tipo === 'liga' ? (() => { const ps = ligaPos(LGc, CJ.time); return ps && LGc.rod ? `${ps.pos}º lugar` : ''; })() : '';
 let corpo = '';
 if (ab === 'tmp') corpo = `${CJMSG ? `<p class="cjmsg">${esc(CJMSG)}</p>` : ''}<div class="cjst"><div><b>${CJ.temp}</b><small>Temporada</small></div><div><b>${LGc ? LGc.rod + '/' + LGc.cal.length : CJ.jt + '/10'}</b><small>${LGc ? 'Rodada' : 'Jogos'}</small></div><div><b>${CJ.gt || 0}</b><small>⚽ Gols</small></div><div><b>${CJ.ass}</b><small>🎯 Assist.</small></div><div><b>${med}</b><small>⭐ Nota média</small></div></div>
  ${RV ? `<div class="cjart"><span>🥇 Artilharia</span><b>${esc(CJ.nome)} ${CJ.gt}</b><i><u style="width:${Math.round(100 * CJ.gt / Math.max(1, CJ.gt + RV.g))}%"></u></i><b>${RV.g} ${esc(RV.nome)}</b><small>${shield(TB[RV.time], 'sm')}</small></div>` : ''}
  ${CP.length ? `<span class="l">🏆 Copas</span><div class="cjcopas">${CP.map(C => `<div class="${C.camp ? 'camp' : !C.vivo ? 'fora' : ''}">${C.ic} <b>${esc(C.nome)}</b><small>${C.camp ? '🏆 Campeão!' : !C.vivo ? '❌ Eliminado' : FASES[C.fase] + (LGc ? ` · rodada ${C.rods[C.fase]}` : '')}</small></div>`).join('')}</div>` : ''}
  ${CJ.selJ ? `<div class="cjart"><span>🌍 Seleção ${esc((TB[CJ.sel || 'bra'] || {}).n || '')}</span><b>${CJ.selJ} jogo(s) · ${CJ.selG || 0} gol(s)</b></div>` : ''}
  ${(CJ.news || []).length ? `<span class="l">📰 Notícias</span><div class="cjnews">${CJ.news.slice(0, 4).map((n, i) => `<div class="${i ? '' : 'nova'}">${esc(n.txt)}</div>`).join('')}</div>` : ''}
  <span class="l">📩 Propostas${props.length ? ` (${props.length})` : ''}</span>${props.length ? props.map(id => `<div class="cjpr">${shield(TB[id])}<span><b>${esc(TB[id].n)}</b><small>Força do time ${TB[id].r} · salário ${fmtM(salDe(id))} 🪙${(() => { const L = ligaKey(id) && ligaDe(ligaKey(id), [id]), ps = L && ligaPos(L, id); return ps && L.rod ? ` · ${ps.pos}º ${esc(naLiga(L.nome))}` : L ? ` · joga ${/^Campeonato/.test(L.nome) ? 'o' : 'a'} ${esc(L.nome)}` : ''; })()}</small></span><button class="opb" data-a="aceita" data-id="${id}">✍️ Aceitar</button><button class="opb" data-a="recusa" data-id="${id}">Não</button></div>`).join('') : (CJ.fim ? '<p class="hint">👋 Aposentado: agora é só lembrar dos golaços na aba História!</p>' : '<p class="hint">Jogue bem (nota 7 ou mais) para os times maiores quererem você!</p>')}`;
 else if (ab === 'tab') corpo = LGc ? `${tabelaHTML({ my: CJ.time }, { tabs: { '': LGc.tab } }, '', (i, n) => i === 0 ? 'g4' : i < 4 ? 'g6' : i >= n - 4 ? 'z4' : '')}<p class="hint">Verde: campeão · Verde claro: os 4 primeiros · Vermelho: os 4 últimos</p>` : '<p class="hint">Este time ainda não joga uma liga com tabela.</p>';
 else if (ab === 'loja') corpo = `${cjLojaHTML()}${(CJ.itens || []).some(k => CJCOISAS.find(x => x[0] === k)) ? `<div class="cjcoisas">${CJCOISAS.filter(x => CJ.itens.includes(x[0])).map(x => `<span title="${x[2]}">${x[1]}</span>`).join('')}</div>` : ''}
  <span class="l">🎉 Comemoração de gol</span><div class="tabs cjpos">${CELJ().map(([k, ic, n]) => `<button class="${CJ.cel === k ? 'sel' : ''}" data-a="cel" data-c="${k}">${ic} ${n}</button>`).join('')}</div>`;
 else corpo = `${(CJ.hist || []).length ? `<span class="l">📜 Temporadas</span>${CJ.hist.slice().reverse().map(h => `<div class="ajg">Temporada ${h.temp}: ${TB[h.time] ? esc(TB[h.time].n) : '?'} · <b>${h.gols} gols</b>${h.pos ? ` · ${h.pos === 1 ? '🏆 campeão' : h.pos + 'º lugar'}${h.liga ? ' ' + esc(naLiga(h.liga)) : ''}` : ''}${h.ouro ? ' 🌟 Bola de Ouro' : ''}</div>`).join('')}` : '<p class="hint">Termine a primeira temporada para ver a história do craque aqui.</p>'}
  <div class="cjtot"><div><b>${CJ.jogos || 0}</b><small>Jogos na carreira</small></div><div><b>${CJ.gols || 0}</b><small>Gols na carreira</small></div><div><b>${(CJ.hist || []).filter(h => h.pos === 1).length}</b><small>Ligas ganhas</small></div><div><b>${(CJ.hist || []).filter(h => h.ouro).length}</b><small>Bolas de Ouro</small></div></div>
  ${(() => { const A = cjAlbLe(); return `<span class="l">📸 Álbum do craque</span>${A.length ? `<div class="cjalb">${A.map((f, i) => `<button class="cjft" data-a="foto" data-i="${i}"><img src="${f.u}" alt=""><small>${esc(f.leg)}</small></button>`).join('')}</div>` : '<p class="hint">Cada gol do craque e cada título viram uma foto aqui!</p>'}`; })()}
  ${cjOutrasHTML()}<button class="opb cjzera" data-a="zera">➕ Começar outra carreira</button>`;
 $('cjB').innerHTML = `<div class="cjl"><div class="cjc cjch" style="--c1:${t.c1};--c2:${t.c2}"><img src="${rostoURL(cjLook(), 120)}" alt=""><div class="cji"><div class="cjtop"><span class="cjo2">${CJ.ovr}</span><span class="cjp2">${esc(CJ.pos)}</span><span class="cjm2">${fmtM(CJ.din || 0)} 🪙</span></div><b>${coroaTag(coroaDe({ nome: CJ.nome }))}${esc(CJ.nome)} <em class="cjid">· ${cjIdade()} anos</em></b><small>${shield(t)} ${esc(t.n)} · ${CJ.n}</small>${(() => { const f = CJ.fol == null ? 100 : CJ.fol; return `<div class="cjfol${f < 35 || CJ.les > 0 ? ' baixo' : ''}"><span>${CJ.les > 0 ? '🩹 Lesão' : '🔋 Fôlego'}</span><i><u style="width:${f}%"></u></i><b>${f}%</b></div>`; })()}</div></div>
  ${CJ.fim ? `<div class="cjprox cjadeus"><span class="cjdec">👋 Lenda do clube</span><b>${esc(CJ.nome)} pendurou as chuteiras aos ${cjIdade()} anos</b><small>${CJ.jogos || 0} jogos · ${CJ.gols || 0} gols · ${(CJ.hist || []).length} temporadas</small><button class="go" data-a="zera">➕ Novo craque</button><button class="opb" data-a="tab" data-t="hist">📜 Ver a história</button></div>` : `<div class="cjprox"><small>Próximo jogo</small><div class="cjvs">${shield(TB[PX.me])}<b>x</b>${shield(TB[PX.adv])}</div><small class="cjrod">${esc(PX.rot)}${posLiga ? ' · você está em ' + posLiga : ''}</small>${cjDec(PX) ? `<span class="cjdec">🏆 ${esc(cjDec(PX))}</span>` : ''}${CJ.les > 0 ? `<button class="go cjles" data-a="desc">🩹 Recuperar da lesão (pula o jogo)</button>` : `<button class="go" data-a="jogar">▶ JOGAR</button><div class="cjbts"><button class="opb" data-a="treina"${CJ.trR === CJ.jogos ? ' disabled' : ''}>🏋️ ${CJ.trR === CJ.jogos ? 'Já treinou' : 'Treinar'}</button><button class="opb" data-a="desc">😴 Descansar</button></div>`}</div>`}</div>
  <div class="cjr"><div class="tabs cjtabs">${tabB('tmp', '🏠', 'Temporada', props.length)}${tabB('tab', '📊', 'Tabela')}${tabB('loja', '🛍️', 'Loja')}${tabB('hist', '📜', 'História')}</div>${corpo}</div>`;
 screen('cj');
}
function cjCriaRender() {
 const D = CJD, top = TEAMS.filter(t => t.g === 'c').sort((x, y) => x.r - y.r).slice(0, 4);
 $('cjB').innerHTML = `<div class="cjl"><div class="cjc" style="--c1:#1d4dff;--c2:#0b1f66"><span class="cjo">64</span><span class="cjp">${esc(D.pos)}${D.estilo ? ' · ' + esc(CJEST.find(x => x[0] === D.estilo)[2]) : ''}</span><img src="${rostoURL(D.look, 120)}" alt=""><b>${esc(D.nome || 'Seu craque')}</b><small>Camisa ${D.n}</small></div>
  <button class="opb" data-a="rosto">🎨 Montar o rosto</button></div>
  <div class="cjr"><label class="crl">Nome do jogador <input id="cjN" maxlength="22" placeholder="Ex.: Craque" value="${esc(D.nome)}"></label>
  <span class="l">Posição</span><div class="tabs cjpos">${CJPOS.map(([p, ic, n]) => `<button class="${p === D.pos ? 'sel' : ''}" data-a="pos" data-p="${p}" data-n="${n}">${ic} ${p}</button>`).join('')}</div>
  <span class="l">Estilo de jogo</span><div class="tabs cjpos cjest">${CJEST.map(([k, ic, n, , t]) => `<button class="${k === D.estilo ? 'sel' : ''}" data-a="est" data-e="${k}" title="${t}">${ic} ${n}</button>`).join('')}</div>
  <div class="cjats">${(() => { const at = cjAt(cjRole(D.pos), D.pos, 64, D.estilo), e = CJEST.find(x => x[0] === D.estilo); return Object.keys(CJATN).map(k => `<div class="${e && e[3] === k ? 'up' : ''}"><small>${CJATN[k]}</small><i><b style="width:${Math.round((at[k] - 40) / 59 * 100)}%"></b></i><span>${at[k]}</span></div>`).join(''); })()}</div>
  <span class="l">Sua seleção</span><div class="tabs cjpos cjsel">${CJSEL.filter(id => TB[id]).map(id => `<button class="${(D.sel || 'bra') === id ? 'sel' : ''}" data-a="sel" data-s="${id}">${esc(TB[id].n)}</button>`).join('')}</div>
  <span class="l">Comemoração de gol</span><div class="tabs cjpos">${CELJ().map(([k, ic, n]) => `<button class="${(D.cel || 'danca') === k ? 'sel' : ''}" data-a="cel" data-c="${k}">${ic} ${n}</button>`).join('')}</div>
  <span class="l">Número da camisa</span><div class="tabs cjnum"><button data-a="nmenos">−</button><button class="sel cjnbig">${D.n}</button><button data-a="nmais">+</button>${[1, 7, 9, 10, 11, 17, 19, 22, 30, 77, 99].map(n => `<button class="${n === D.n ? 'sel' : ''}" data-a="num" data-n="${n}">${n}</button>`).join('')}</div>
  <span class="l">Escolha o primeiro clube (todo craque começa pequeno!)</span><div class="cjtm">${top.map(t => `<button class="tb" data-a="clube" data-id="${t.id}">${shield(t)}<span>${esc(t.n)}</span></button>`).join('')}</div>${cjOutrasHTML()}</div>`;
}
$('cjB').onclick = e => {
 const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
 if (a === 'troca') { audio(); const L = cjsLe(), x = L.find(c => c.uid === b.dataset.u); if (!x) return; const rest = L.filter(c => c.uid !== x.uid); if (CJ && CJ.time) { CJ.uid = CJ.uid || cjUid(); rest.unshift(CJ); } LS.set('ita-cjs', rest); CJ = x; CJD = null; cjSalva(); speak(`Voltando para a carreira de ${CJ.nome}!`); openCj(); return; }
 if (a === 'apaga') { const u = b.dataset.u; pergunta('Apagar esta carreira? Ela vai sumir e não dá para desfazer.', 'Apagar', () => { LS.set('ita-cjs', cjsLe().filter(c => c.uid !== u)); CJAPAGA = null; if (CJD) cjCriaRender(); else openCj(); }); return; }
 if (CJD) { if (a === 'pos') { CJD.pos = b.dataset.p; CJD.n = +b.dataset.n; cjCriaRender(); }
  else if (a === 'num') { CJD.n = +b.dataset.n; cjCriaRender(); }
  else if (a === 'nmais' || a === 'nmenos') { CJD.n = (CJD.n + (a === 'nmais' ? 1 : 98)) % 99 || 99; cjCriaRender(); }
  else if (a === 'sel') { CJD.sel = b.dataset.s; cjCriaRender(); }
  else if (a === 'cel') { CJD.cel = b.dataset.c; cjCriaRender(); }
  else if (a === 'est') { CJD.estilo = CJD.estilo === b.dataset.e ? null : b.dataset.e; const e = CJEST.find(x => x[0] === CJD.estilo); if (e) speak(`${e[2]}: ${e[4]}!`); cjCriaRender(); }
  else if (a === 'rosto') abrirEditor(CJD.look, 'Rosto do seu craque', L => { CJD.look = L; cjCriaRender(); });
  else if (a === 'clube') { CJ = { nome: CJD.nome.trim() || 'Craque', n: CJD.n, pos: CJD.pos, estilo: CJD.estilo || null, sel: CJD.sel || 'bra', cel: CJD.cel || 'danca', din: 300, look: CJD.look, ovr: 64, idade: 17, time: b.dataset.id, jogos: 0, gols: 0, ass: 0, temp: 1, jt: 0, gt: 0, notas: [], props: [], hist: [] }; CJ.uid = cjUid(); CJD = null; cjSalva(); ctrAbre(CJ.time, () => cjApresenta(CJ.time, `Bem-vindo, ${CJ.nome}! Sua carreira começa no ${TB[CJ.time].n}!`, `o novo craque do ${TB[CJ.time].n}`)); }
  return; }
 if (a === 'tab') { audio(); CJTAB = b.dataset.t; CJMSG = ''; openCj(); $('cjB').scrollTop = 0; return; }
 if (CJ && CJ.fim && ['jogar', 'treina', 'desc', 'aceita', 'recusa'].includes(a)) return;
 if (a === 'jogar') { CJMSG = ''; const P = cjProx(); if (!P.adv || !TB[P.adv]) return; if (P.tipo === 'liga') { CJ.adv = null; cjSalva(); } const dec = cjDec(P); startMatch(P.me, P.adv, Object.assign({ mode: 'cj', copa: P.tipo === 'copa' ? P.ci : null, sel: P.tipo === 'sel' ? 1 : 0 }, dec ? { final: dec } : {})); }
 else if (a === 'desc') { audio(); cjDescansa(); }
 else if (a === 'treina') { audio(); if (CJ.trR === CJ.jogos) return; CJMSG = ''; const P = cjProx(); startMatch(CJ.time, TB[P.adv] ? P.adv : cjAdv(), { mode: 'treino', cj: 1 }); }
 else if (a === 'foto') { const f = cjAlbLe()[+b.dataset.i]; if (f) { const o = document.createElement('div'); o.className = 'cjfoto'; o.innerHTML = `<img src="${f.u}" alt=""><p>${esc(f.leg)}</p><small>toque para fechar</small>`; o.onclick = () => o.remove(); document.body.appendChild(o); speak(f.leg.replace(/[^\wÀ-ú ,.!()-]/g, ' ')); } }
 else if (a === 'compra') { audio(); cjCompra(b.dataset.it); }
 else if (a === 'chut') { audio(); const c = b.dataset.c, it = CJCORES.find(x => x[0] === c); CJ.cores = CJ.cores || ['#111111']; if (!CJ.cores.includes(c)) { if ((CJ.din || 0) < it[2]) { speak('Falta dinheiro para essa chuteira!'); return; } CJ.din -= it[2]; CJ.cores.push(c); speak(`Chuteira ${it[1]}!`); } CJ.chut = c; cjSalva(); openCj(); }
 else if (a === 'cel') { audio(); CJ.cel = b.dataset.c; cjSalva(); const c = CELS.find(x => x[0] === CJ.cel); if (c) speak(`Comemoração: ${c[2]}!`); openCj(); }
 else if (a === 'aceita') { const id = b.dataset.id; audio(); ctrAbre(id, () => { const lk0 = ligaKey(CJ.time); CJ.time = id; CJ.props = []; CJ.adv = null; CJ.copas = null; if (ligaKey(id) !== lk0) CJ.rival = null; cjLiga(); cjSalva(); cjApresenta(id, `Contratado! O ${TB[id].n} apresenta o seu novo craque: ${CJ.nome}!`, `contratado pelo ${TB[id].n}`); }); }
 else if (a === 'recusa') { CJ.props = CJ.props.filter(x => x !== b.dataset.id); cjSalva(); openCj(); }
 else if (a === 'zera') { cjGuarda(); CJ = null; LS.set('ita-cj', null); CJD = null; openCj(); speak('Vamos criar um novo craque! A outra carreira fica guardada.'); }
};
$('cjB').oninput = e => { if (e.target.id === 'cjN' && CJD) { CJD.nome = e.target.value.slice(0, 22); const bb = $('cjB').querySelector('.cjc b'); if (bb) bb.textContent = CJD.nome || 'Seu craque'; } };
$('cjBack').onclick = () => openComp(); $('cjTrof').onclick = () => openTrof('cj');
function recordes(a, c, me, op, ctx, pk) {
 if (NET.guest || ['pen', 'treino', 'duelo'].includes(ctx.mode) || !TB[me] || !TB[op]) return '';
 const R = LS.get('ita-recs', { gol: null, mais: null, seq: { cur: 0, best: 0 } }), novo = [], jg = { a, c, tn: TB[me].n, on: TB[op].n, d: Date.now() };
 const ven = a > c || (pk && pk[0] > pk[1]);
 if (ven && a - c > 0 && (!R.gol || a - c > R.gol.a - R.gol.c)) { R.gol = jg; if (a - c >= 2) novo.push('maior goleada'); }
 if (a > 0 && (!R.mais || a > R.mais.a)) { R.mais = jg; if (a >= 3) novo.push('mais gols numa partida'); }
 R.seq.cur = ven ? R.seq.cur + 1 : 0; if (R.seq.cur > R.seq.best) { R.seq.best = R.seq.cur; if (R.seq.cur >= 2) novo.push(`${R.seq.cur} vitórias seguidas`); }
 LS.set('ita-recs', R); if (!novo.length) return '';
 setTimeout(() => speak('Novo recorde! ' + novo.join(' e ') + '!'), 3200); return `📊 NOVO RECORDE: ${novo.join(' · ')}!`;
}
function recTexto() {
 const R = LS.get('ita-recs', null), L = [];
 if (!R) return [];
 if (R.gol) L.push(['🔥', 'Maior goleada', `${R.gol.a} x ${R.gol.c}`, `${R.gol.tn} contra ${R.gol.on}`, `Sua maior goleada foi ${R.gol.tn} ${R.gol.a} a ${R.gol.c} no ${R.gol.on}.`]);
 if (R.mais) L.push(['⚽', 'Mais gols num jogo', R.mais.a === 1 ? '1 gol' : `${R.mais.a} gols`, `${R.mais.tn} contra ${R.mais.on}`, `O máximo de gols que você fez numa partida foi ${R.mais.a}, com o ${R.mais.tn}.`]);
 if (R.seq && R.seq.best) L.push(['📈', 'Vitórias seguidas', `${R.seq.best}`, R.seq.cur ? `agora: ${R.seq.cur} seguida${R.seq.cur > 1 ? 's' : ''}` : 'comece uma nova sequência!', `Sua maior sequência foi de ${R.seq.best} vitória${R.seq.best > 1 ? 's' : ''} seguida${R.seq.best > 1 ? 's' : ''}.${R.seq.cur > 1 ? ` E agora você está com ${R.seq.cur} seguidas!` : ''}`]);
 return L;
}
/* ================= evolução do estádio: o clube investe, a torcida cresce, o cofre enche ================= */
const ARQ_HT = [200, 270, 340, 420, 500], ARQ_CAP = [4000, 10000, 22000, 40000, 65000];
const EVI = [
 { id: 'arq', ic: '🏟️', n: 'Arquibancada', lv: ['Pequena', 'Média', 'Grande', 'Enorme', 'Gigante'], c: [0, 800, 2200, 5000, 10000], d: l => `Cabem ${fmtM(ARQ_CAP[l])} torcedores` },
 { id: 'gra', ic: '🌱', n: 'Gramado', lv: ['Terrão', 'Listrado', 'Xadrez', 'Círculos'], c: [0, 300, 900, 1600], ap: [0, 1, 2, 3], d: () => 'Grama bonita atrai torcida' },
 { id: 'cad', ic: '💺', n: 'Cadeiras', lv: ['Cimento', 'Cor do time', 'Duas cores'], c: [0, 500, 1300], ap: [0, 1, 2], d: () => 'Cadeiras nas cores do clube' },
 { id: 'luz', ic: '💡', n: 'Refletores', lv: ['Sem refletor', 'Torres de luz', 'Luz de LED'], c: [0, 900, 2800], ap: [0, 2, 3], d: () => 'Jogos à noite com luz forte' },
 { id: 'cob', ic: '⛱️', n: 'Cobertura', lv: ['Sem cobertura', 'Telhado', 'Anel completo'], c: [0, 1500, 4500], ap: [0, 2, 4], d: () => 'A torcida não toma chuva' },
 { id: 'ban', ic: '🚩', n: 'Bandeiras', lv: ['Poucas', 'Muitas', 'Bandeirão'], c: [0, 400, 1200], ap: [0, 1, 2], d: () => 'Bandeiras e um bandeirão gigante' },
 { id: 'bat', ic: '🥁', n: 'Bateria da torcida', lv: ['Sem bateria', 'Bateria', 'Bateria completa'], c: [0, 700, 2000], ap: [0, 2, 3], d: () => 'Mais cantos, bumbo e caixa' },
 { id: 'pla', ic: '📢', n: 'Placas', lv: ['Simples', 'Placas de LED'], c: [0, 1100], ap: [0, 1], d: () => 'Placas que brilham e andam' },
 { id: 'lan', ic: '🌭', n: 'Lanchonetes', lv: ['Nenhuma', 'Carrinhos', 'Lanchonetes', 'Praça de alimentação'], c: [0, 600, 1600, 3500], ap: [0, 1, 1, 2], rd: [0, .15, .3, .5], d: () => 'Cada torcedor gasta mais' },
 { id: 'arv', ic: '🌴', n: 'Paisagem', lv: ['Nada', 'Árvores', 'Coqueiros e mar'], c: [0, 500, 1500], ap: [0, 1, 2], d: () => 'Em volta do estádio' },
 { id: 'est', ic: '🚗', n: 'Estacionamento', lv: ['Sem', 'Estacionamento'], c: [0, 1200], ap: [0, 2], d: () => 'Mais fácil chegar ao jogo' },
 { id: 'bil', ic: '🎟️', n: 'Bilheterias', lv: ['Sem', 'Bilheterias'], c: [0, 800], ap: [0, 1], rd: [0, .1], d: () => 'Vendem mais ingressos na entrada' },
 { id: 'let', ic: '🪧', n: 'Letreiro gigante', lv: ['Sem', 'Letreiro'], c: [0, 1500], ap: [0, 1], d: () => 'O nome do estádio na entrada' },
 { id: 'pra', ic: '⛲', n: 'Praça da entrada', lv: ['Sem', 'Praça'], c: [0, 2000], ap: [0, 2], d: () => 'Fonte, estátua do ídolo e postes' },
 { id: 'ram', ic: '🌀', n: 'Rampas de acesso', lv: ['Sem', 'Rampas'], c: [0, 3000], ap: [0, 2], d: () => 'Rampas em espiral nos cantos' },
 { id: 'fac', ic: '🏛️', n: 'Fachada com arcos', lv: ['Sem', 'Fachada'], c: [0, 4000], ap: [0, 3], d: () => 'Paredão branco com arcos' },
 { id: 'bas', ic: '⭐', n: 'Base de jovens', lv: ['Sem', 'Escolinha', 'Categoria de base', 'CT da base'], c: [0, 1500, 4000, 9000], ap: [0, 1, 1, 2], d: () => 'Revela jogadores novos para o time' },
 { id: 'our', ic: '🏆', n: 'Estátua de ouro', lv: ['Sem', 'Estátua de ouro'], c: [0, 3000], ap: [0, 3], req: 5, d: () => 'Prêmio especial: complete 5 desafios' },
 { id: 'cid', ic: '🏙️', n: 'Cidade em volta', lv: ['Campo aberto', 'Vila', 'Bairro', 'Cidade grande', 'Metrópole'], c: [0, 1000, 3000, 7000, 12000], ap: [0, 1, 2, 3, 4], d: () => 'Uma cidade cresce em volta' },
 { id: 'sin', ic: '🔥', n: 'Sinalizadores', lv: ['Sem', 'Fumaça colorida'], c: [0, 1400], ap: [0, 2], d: () => 'Fumaça no hino e no gol' },
 { id: 'fog', ic: '🎆', n: 'Fogos de artifício', lv: ['Sem', 'Fogos no gol'], c: [0, 1800], ap: [0, 2], d: () => 'Fogos no céu a cada gol' },
 { id: 'tel', ic: '📺', n: 'Telão', lv: ['Sem', 'Telão'], c: [0, 2400], ap: [0, 3], d: () => 'Placar e nome de quem fez o gol' },
 { id: 'neo', ic: '✨', n: 'Luz neon', lv: ['Sem', 'Neon'], c: [0, 2500], ap: [0, 2], d: () => 'Luzes coloridas em volta do campo' },
 { id: 'pil', ic: '🏛️', n: 'Pilares de concreto', lv: ['Sem', 'Pilares'], c: [0, 2500], ap: [0, 2], d: () => 'Colunas em volta do estádio' },
 { id: 'mos', ic: '🎨', n: 'Mosaico no hino', lv: ['Sem', 'Mosaico'], c: [0, 2600], ap: [0, 2], d: () => 'A torcida forma um desenho' },
 { id: 'loj', ic: '👕', n: 'Loja do clube', lv: ['Sem', 'Loja'], c: [0, 2800], ap: [0, 1], rd: [0, .25], d: () => 'Vende camisas: mais dinheiro' },
 { id: 'cxa', ic: '📦', n: 'Arquibancada caixão', lv: ['Sem', 'Caixão'], c: [0, 3500], ap: [0, 2], d: () => 'Paredão alto com camarotes' },
 { id: 'tor', ic: '🗼', n: 'Torres redondas', lv: ['Sem', 'Torres'], c: [0, 5000], ap: [0, 3], d: () => 'Quatro torres com vigas no teto' },
 { id: 'arc', ic: '🌈', n: 'Arco gigante', lv: ['Sem', 'Arco'], c: [0, 6000], ap: [0, 4], d: () => 'Um arco enorme por cima' }
];
const EVB = {}; EVI.forEach(x => EVB[x.id] = x);
const evNovo = () => ({ cofre: 1500, fama: 0, jogos: 0, lv: { arq: 0, gra: 0, cad: 0, luz: 0 } });
function evDe(t) {
 if (!t.ev) { const E = t.est || {}, h = E.ht || 360; t.ev = { cofre: 1500, fama: 0, jogos: 0, lv: { arq: h >= 460 ? 3 : h >= 360 ? 2 : 1, cob: E.f === 'anel' ? 2 : 1, cad: 2, gra: { terra: 0, listras: 1, xadrez: 2, circulos: 3 }[E.g || 'listras'] || 1, luz: 1, pil: E.f === 'pilares' ? 1 : 0, arc: E.f === 'arco' ? 1 : 0, cxa: E.f === 'caixa' ? 1 : 0 } }; }
 return t.ev;
}
const evAp = v => EVI.reduce((s, x) => s + (x.ap ? x.ap[v.lv[x.id] || 0] : 0), 0);
const evCap = v => ARQ_CAP[v.lv.arq || 0];
const evFans = v => Math.min(evCap(v), Math.round((1500 + evAp(v) * 1100 + (v.fama || 0) * 450) / 100) * 100);
const evRd = v => EVI.reduce((s, x) => s + (x.rd ? x.rd[v.lv[x.id] || 0] : 0), 0);
// depois de cada jogo do time criado: bilheteria vai para o cofre do clube
function evJogo(t, a, c, pk, ctx) {
 const v = evDe(t), vence = a > c || (pk && pk[0] > pk[1]), perde = a < c || (pk && pk[0] < pk[1]), st = evSt(v), copa = ctx && ctx.mode === 'copaest';
 v.fama = cl((v.fama || 0) + (vence ? 2 : perde ? -1 : 1) + (copa && vence ? 1 : 0), 0, 40); v.jogos = (v.jogos || 0) + 1;
 const fans = evFans(v), cheio = fans >= evCap(v) * .98, renda = Math.round(fans * .045 * (1 + evRd(v)) * (copa ? 1.5 : 1) / 10) * 10 + (vence ? 150 : 50), loja = lojaVenda(v, vence); v.cofre += renda + loja;
 if (cheio) st.lot++; if (vence) st.vc++; st.gc += a; let extra = '';
 if (loja) extra += ` · 🛍️ loja <b>+${fmtM(loja)} 💰</b>`;
 if (cheio) extra += ' · 🎉 <b>casa cheia!</b>';
 const lb = v.lv.bas || 0;
 for (const cd of CL.cards) if (cd.base === t.id && cd.ovr < cd.cap && Math.random() < .5) cd.ovr++;
 if (lb) { v.bj = (v.bj || 0) + 1; if (v.bj >= [0, 4, 3, 2][lb]) { v.bj = 0; const nv = baseRevela(t, lb); st.bas++; conquista('base'); extra += `<span class="evnov">⭐ A base revelou <b>${esc(nv.nome)}</b> (${nv.pos}, ${nv.ovr})! Escale ele em Meu time.</span>`; setTimeout(() => speak(`A base revelou um craque! ${nv.nome}!`), 2600); } }
 saveCL();
 const pr = evDesProntos(v); if (pr) extra += `<span class="evnov">🎯 ${pr} desafio${pr > 1 ? 's' : ''} completo${pr > 1 ? 's' : ''}! Pegue o prêmio no Meu Estádio.</span>`;
 const i = MEUS.findIndex(x => x.id === t.id); if (i >= 0) MEUS[i].ev = v; LS.set('ita-meus', MEUS); regEstMeus();
 return { fans, renda, html: `<div class="evfim">🏟️ <b>${fmtM(fans)}</b> torcedores · <b>+${fmtM(renda)} 💰</b> de ingressos${extra} <button id="eEvo">🏗️ Meu estádio</button></div>` };
}
/* ================= Meu Estádio: copa, desafios, loja e base ================= */
const evSt = v => (v.st = v.st || { lot: 0, vc: 0, gc: 0, bas: 0, copa: 0 });
const evCompras = v => Object.values(v.lv || {}).reduce((a, b) => a + (b || 0), 0);
const LOJ = [{ id: 'cam', ic: '👕', n: 'Camisa do time', c: 500, v: .6 }, { id: 'cop', ic: '🥤', n: 'Copo da torcida', c: 600, v: .3 }, { id: 'cac', ic: '🧣', n: 'Cachecol', c: 800, v: .4 }, { id: 'bon', ic: '🧢', n: 'Boné', c: 1200, v: .35 }, { id: 'bol', ic: '⚽', n: 'Bola oficial', c: 2000, v: .5 }, { id: 'pel', ic: '🧸', n: 'Pelúcia do mascote', c: 3000, v: .7 }, { id: 'agt', ic: '🎒', n: 'Mochila do clube', c: 4500, v: .6 }];
const evProd = v => LOJ.filter(x => (v.prod || {})[x.id]).length;
const EVDES = [['lot3', '🏟️', 'Encha o estádio 3 vezes', v => [evSt(v).lot, 3], 1500], ['vc3', '✅', 'Vença 3 jogos em casa', v => [evSt(v).vc, 3], 800], ['gc20', '⚽', 'Faça 20 gols no seu estádio', v => [evSt(v).gc, 20], 2000], ['cp5', '🏗️', 'Compre 5 melhorias', v => [evCompras(v), 5], 1000],
 ['f20', '👥', 'Chegue a 20.000 torcedores', v => [evFans(v), 20000], 2500], ['lj3', '🛍️', 'Tenha 3 produtos na loja', v => [evProd(v), 3], 1500], ['bs1', '⭐', 'Revele um jogador da base', v => [evSt(v).bas, 1], 1000], ['vc10', '🔥', 'Vença 10 jogos em casa', v => [evSt(v).vc, 10], 3000],
 ['cp15', '🏗️', 'Compre 15 melhorias', v => [evCompras(v), 15], 4000], ['copa', '🏆', 'Ganhe a Copa do Estádio', v => [evSt(v).copa, 1], 5000], ['f50', '🌟', 'Chegue a 50.000 torcedores', v => [evFans(v), 50000], 6000], ['lot10', '🎉', 'Encha o estádio 10 vezes', v => [evSt(v).lot, 10], 5000], ['copa3', '👑', 'Ganhe a Copa do Estádio 3 vezes', v => [evSt(v).copa, 3], 9000]];
const evDesFeitos = v => Object.keys(v.des || {}).length;
const evDesProntos = v => EVDES.filter(d => !(v.des || {})[d[0]] && d[3](v)[0] >= d[3](v)[1]).length;
const COPA_F = ['Quartas de final', 'Semifinal', 'Final'], COPA_P = [500, 1000, 4000];
function copaNova(t) {
 const L = TEAMS.filter(x => x.g !== 'm' && x.r), alvo = [t.r - 6, t.r - 1, t.r + 4], usados = new Set();
 return { f: 0, ops: alvo.map(r => { const c = L.filter(x => !usados.has(x.id)).sort((a, b) => Math.abs(a.r - r) - Math.abs(b.r - r)).slice(0, 6), o = c[Math.random() * c.length | 0]; usados.add(o.id); return o.id; }) };
}
const BASE_NOMES = ['Davi', 'Lucas', 'Pedro', 'Miguel', 'Arthur', 'Heitor', 'Bernardo', 'Théo', 'Gael', 'Rafael', 'Enzo', 'Kauã', 'Caio', 'Vitor', 'Igor', 'João', 'Bento', 'Nicolas', 'Lorenzo', 'Benício', 'Samuel', 'Otávio', 'Ravi', 'Murilo'], BASE_SOB = ['Silva', 'Souza', 'Costa', 'Lima', 'Rocha', 'Alves', 'Moura', 'Ramos', 'Nunes', 'Teixeira', 'Cardoso', 'Pires', 'Barros', 'Freitas', 'Campos', 'Duarte', 'Viana', 'Paiva'];
function baseRevela(t, lv) {
 const pick = a => a[Math.random() * a.length | 0], ri = Math.random() < .1 ? 0 : 1 + (Math.random() * 10 | 0), k = 'base:' + t.id + ':' + Date.now().toString(36);
 const c = { k, t: t.id, ri, nome: pick(BASE_NOMES) + ' ' + pick(BASE_SOB), n: 20 + (Math.random() * 79 | 0), ovr: [0, 55, 60, 65][lv] + (Math.random() * 5 | 0), cap: [0, 74, 81, 88][lv], look: lookPadrao(k), pos: POSAB[ri], base: t.id };
 CL.cards.push(c); saveCL(); return c;
}
function evTabHTML(t, v) {
 if (EVTAB === 'copa') { const C = v.copa, st = evSt(v);
  if (!C) return `<div class="evinfo"><b>🏆 Copa do Estádio</b><p>Um torneio no seu estádio contra 3 times, cada um mais forte. Cada vitória enche o cofre, e o campeão ganha troféu e ${fmtM(COPA_P[2])} 💰!</p><small>Copas ganhas: ${st.copa || 0}</small><button class="evbig" data-act="copa">▶ Começar a Copa</button></div>`;
  return `<div class="evinfo"><b>🏆 Copa do Estádio</b><div class="copl">${C.ops.map((o, i) => `<div class="copf${i < C.f ? ' ok' : i === C.f ? ' agora' : ''}"><small>${COPA_F[i]}</small>${shield(TB[o] || {})}<b>${esc((TB[o] || {}).n || '')}</b><i>${i < C.f ? '✅' : i === C.f ? '👉' : '🔒'} +${fmtM(COPA_P[i])} 💰</i></div>`).join('')}</div><button class="evbig" data-act="copa">▶ Jogar ${COPA_F[C.f]}</button><button class="evlink" data-act="copaX">Desistir da Copa</button></div>`; }
 if (EVTAB === 'des') return `<div class="evinfo"><b>🎯 Desafios do estádio</b><small>Complete desafios para ganhar moedas e fama. Com 5 desafios, libera a Estátua de ouro! (${evDesFeitos(v)} de ${EVDES.length})</small></div>` + EVDES.map(([id, ic, n, f, pr]) => { const [a, b] = f(v), ok = (v.des || {})[id], pr0 = Math.min(1, a / b);
   return `<div class="evi${ok ? ' tem' : ''}"><span class="eic">${ic}</span><div class="etx"><b>${n}</b><i class="evbar"><u style="width:${Math.round(pr0 * 100)}%"></u></i><small>${fmtM(Math.min(a, b))} de ${fmtM(b)}</small></div>${ok ? '<button class="ebuy max" disabled>✅<small>Feito</small></button>' : pr0 >= 1 ? `<button class="ebuy pega" data-des="${id}">🎁 ${fmtM(pr)}<small>Pegar</small></button>` : `<button class="ebuy pobre" disabled>${fmtM(pr)} 💰<small>Prêmio</small></button>`}</div>`; }).join('');
 if (EVTAB === 'loja') { if (!(v.lv.loj || 0)) return `<div class="evinfo"><b>🛍️ Loja do clube</b><p>Primeiro construa a <b>Loja do clube</b> nas obras. Depois escolha os produtos: cada um vende depois dos jogos e quanto mais torcida, mais vende!</p><button class="evbig" data-act="obras">🏗️ Ver obras</button></div>`;
  const vd = lojaVenda(v, false); return `<div class="evinfo"><b>🛍️ Loja do clube</b><small>Vendas por jogo agora: ≈ +${fmtM(vd)} 💰 (mais torcida, mais vendas)</small></div>` + LOJ.map(x => { const tem = (v.prod || {})[x.id], pode = v.cofre >= x.c;
   return `<div class="evi${tem ? ' tem' : ''}"><span class="eic">${x.ic}</span><div class="etx"><b>${x.n}</b><small>${tem ? 'À venda na loja' : 'Vende ≈ ' + fmtM(Math.round(evFans(v) / 1000 * x.v * 10)) + ' por jogo'}</small></div>${tem ? '<button class="ebuy max" disabled>✅<small>À venda</small></button>' : `<button class="ebuy${pode ? '' : ' pobre'}" data-prod="${x.id}">💰 ${fmtM(x.c)}<small>Fabricar</small></button>`}</div>`; }).join(''); }
 if (EVTAB === 'base') { const lv = v.lv.bas || 0, J = CL.cards.filter(c => c.base === t.id), falta = lv ? Math.max(1, [0, 4, 3, 2][lv] - (v.bj || 0)) : 0;
  if (!lv) return `<div class="evinfo"><b>⭐ Base de jovens</b><p>Construa a <b>Base de jovens</b> nas obras. De tempos em tempos aparece um garoto bom de bola, que cresce jogando e pode entrar no seu time!</p><button class="evbig" data-act="obras">🏗️ Ver obras</button></div>`;
  return `<div class="evinfo"><b>⭐ ${EVB.bas.lv[lv]}</b><small>Próxima revelação em ${falta} jogo${falta > 1 ? 's' : ''} em casa. Os jovens melhoram a cada jogo do time. Escale eles em Meu time → Escalação.</small></div>` + (J.length ? `<div class="basg">${J.map(c => `<div class="basc">${cardHTML(c)}<small>${c.ovr >= c.cap ? 'No auge!' : 'Pode chegar a ' + c.cap}</small></div>`).join('')}</div>` : '<p class="hint" style="text-align:center">Ainda nenhum jovem revelado. Jogue em casa!</p>'); }
 return null;
}
function lojaVenda(v, vence) { if (!(v.lv.loj || 0)) return 0; return Math.round(LOJ.reduce((s, x) => s + ((v.prod || {})[x.id] ? evFans(v) / 1000 * x.v * 10 : 0), 0) * (vence ? 1.3 : 1) / 10) * 10; }
let EVSEL = null, EVCAM = 0, EVTAB = 'obras';
const EVCAMS = [[-W * .78, 1.2, H * 1.55, 0, 40, -60, 1250], [W * .95, 1, H * 1.25, 0, 60, -40, 950], [0, 0, H * .35, 0, 0, -40, 2900], [-W * .32, 0, H * .3, -W * .1, 160, -H * .45, 330]];
function openEvo(id) {
 if (!MEUS.length) { speak('Primeiro crie o seu time! Depois você evolui o estádio dele.'); openCria(); return; }
 if (id) EVSEL = id; if (!MEUS.some(x => x.id === EVSEL)) EVSEL = (MEUS.find(x => x.id === LS.get('ita-last', '')) || MEUS[0]).id;
 screen('evo'); renderEvo(); setTimeout(evPrev, 60);
}
function renderEvo(novo) {
 const t = MEUS.find(x => x.id === EVSEL); if (!t) return; const v = evDe(t), fans = evFans(v), cap = evCap(v), ap = evAp(v);
 $('evTs').innerHTML = MEUS.length > 1 ? MEUS.map(m => `<button data-t="${m.id}" class="${m.id === EVSEL ? 'sel' : ''}">${shield(TB[m.id] || m)}</button>`).join('') : '';
 $('evNm').innerHTML = `${shield(TB[t.id] || t)}<span><b>${esc((t.est && t.est.n) || 'Arena ' + t.n)}</b><small>${esc(t.n)} · ${v.jogos || 0} jogo${v.jogos === 1 ? '' : 's'} em casa</small></span>`;
 $('evFans').textContent = fmtM(fans); $('evBar').style.width = Math.round(fans / cap * 100) + '%'; $('evCap').textContent = `de ${fmtM(cap)} lugares · fama ${'⭐'.repeat(Math.min(5, Math.ceil((v.fama || 0) / 8))) || '–'}`;
 $('evCofre').textContent = fmtM(v.cofre); $('evRen').textContent = `≈ +${fmtM(Math.round(fans * .045 * (1 + evRd(v)) / 10) * 10 + 150)} por vitória`;
 document.querySelectorAll('#evTab button').forEach(b => b.classList.toggle('sel', b.dataset.t === EVTAB)); { const pr = evDesProntos(v), bd = document.querySelector('#evTab [data-t="des"]'); if (bd) bd.dataset.n = pr || ''; }
 const tab = evTabHTML(t, v); if (tab != null) { $('evL').innerHTML = tab; return; }
 $('evL').innerHTML = EVI.map(x => { const l = v.lv[x.id] || 0, mx = x.lv.length - 1, c = x.c[l + 1], tranca = x.req && evDesFeitos(v) < x.req, pode = c != null && v.cofre >= c && !tranca;
  return `<div class="evi${novo === x.id ? ' novo' : ''}${l ? ' tem' : ''}"><span class="eic">${x.ic}</span><div class="etx"><b>${x.n}</b><small>${x.lv[l]}${x.id === 'arq' ? ' · ' + x.d(l) : x.id === 'cid' ? ' · ' + CID_ESTILOS[estiloDe(t.id)] : l ? '' : ' · ' + x.d(l)}</small><span class="elv">${x.lv.map((_, i) => i <= l ? '●' : '○').join('')}</span></div>`
   + (l >= mx ? `<button class="ebuy max" disabled>✅<small>Máximo</small></button>` : tranca ? `<button class="ebuy pobre" data-tranca="1">🔒 ${evDesFeitos(v)}/${x.req}<small>desafios</small></button>` : `<button class="ebuy${pode ? '' : ' pobre'}" data-id="${x.id}">💰 ${fmtM(c)}<small>${x.lv[l + 1]}</small></button>`) + '</div>'; }).join('');
}
function evPrev() {
 const t = MEUS.find(x => x.id === EVSEL), cv = $('evCv'); if (!t || !cv) return;
 try {
  if (!R) init3D(); const T = THREE, d = estDeTime(t), esc = [pRoot, ballM, ringM, coneM, tgtM, arrowG, FKM, CKM, ...MASCM].filter(Boolean), vis = esc.map(o => o.visible);
  esc.forEach(o => o.visible = false); buildStadium(d); setLight(d.luz === 'auto' ? 'dia' : d.luz); STANDS.s.visible = true; [...SG.userData.N, ...SG.userData.S].forEach(o => o.visible = true);
  SG.userData.dono = t.id; pintaTorcida({ c1: t.c1, c2: t.c2 }, { c1: t.c2, c2: t.c1 }); telaoDesenha();
  if (SG.userData.bandeirao) SG.userData.bandeirao.m.visible = true;
  const w = cv.width, h = cv.height, c3 = new T.PerspectiveCamera(44, w / h, 10, 9000 * K), C = EVCAMS[EVCAM % EVCAMS.length], alt = d.ht || 340;
  c3.position.set(C[0], C[6] + alt * C[1], C[2]); c3.lookAt(C[3], C[4], C[5]);
  const sz = new T.Vector2(); R.getSize(sz); const pr = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(w, h, false); R.render(scene, c3);
  cv.getContext('2d').drawImage(R.domElement, 0, 0, w, h, 0, 0, w, h); R.setPixelRatio(pr); R.setSize(sz.x, sz.y, false); esc.forEach((o, i) => o.visible = vis[i]); SDid = '';
 } catch (e) { console.warn('evPrev', e); }
}
function evCompra(id) {
 const t = MEUS.find(x => x.id === EVSEL); if (!t) return; const v = evDe(t), x = EVB[id], l = v.lv[id] || 0, c = x.c[l + 1]; if (c == null) return; if (x.req && evDesFeitos(v) < x.req) { speak(`Complete ${x.req} desafios para liberar a ${x.n}!`); return; }
 if (v.cofre < c) { audio(); speak(`Faltam ${fmtM(c - v.cofre)} moedas no cofre. Jogue com o ${t.n} para encher o cofre!`); $('evCofre').parentNode.classList.remove('pisca'); void $('evCofre').offsetWidth; $('evCofre').parentNode.classList.add('pisca'); return; }
 const antes = evFans(v); v.cofre -= c; v.lv[id] = l + 1; const depois = evFans(v); LS.set('ita-meus', MEUS); regEstMeus(); audio(); try { tone(1320, 1760, .12, .1); setTimeout(() => tone(1760, 2093, .2, .1), 110); } catch (e) {}
 const nl = x.lv[l + 1], mais = depois - antes; speak(`${x.n}: ${nl}!${mais > 0 ? ` Vieram mais ${fmtM(mais)} torcedores!` : ''}`);
 if (mais > 0) { const f = $('evMais'); f.textContent = `+${fmtM(mais)} 👥`; f.classList.remove('sobe'); void f.offsetWidth; f.classList.add('sobe'); }
 const tot = EVI.reduce((s, y) => s + (v.lv[y.id] || 0), 0); if (tot >= 10) conquista('obra'); if (EVI.every(y => (v.lv[y.id] || 0) >= y.lv.length - 1)) conquista('estadiomax');
 renderEvo(id); evPrev();
}
$('evL').onclick = e => {
 const b = e.target.closest('.ebuy, .evbig, .evlink'); if (!b) return; if (b.dataset.id) return evCompra(b.dataset.id); if (b.dataset.tranca) { audio(); speak('Complete 5 desafios do estádio para liberar a estátua de ouro!'); return; }
 const t = MEUS.find(x => x.id === EVSEL); if (!t) return; const v = evDe(t), salva = () => { const i = MEUS.findIndex(x => x.id === t.id); if (i >= 0) MEUS[i].ev = v; LS.set('ita-meus', MEUS); regEstMeus(); };
 const moeda = () => { try { tone(1320, 1760, .12, .1); setTimeout(() => tone(1760, 2093, .2, .1), 110); } catch (er) {} };
 if (b.dataset.des) { const d = EVDES.find(x => x[0] === b.dataset.des); if (!d || (v.des || {})[d[0]]) return; const [a0, b0] = d[3](v); if (a0 < b0) return; (v.des = v.des || {})[d[0]] = 1; v.cofre += d[4]; v.fama = cl((v.fama || 0) + 2, 0, 40); salva(); audio(); moeda(); speak(`Desafio completo! Mais ${fmtM(d[4])} moedas no cofre!`); if (evDesFeitos(v) === 5) setTimeout(() => speak('Você liberou a estátua de ouro! Veja nas obras.'), 2600); renderEvo(); return; }
 if (b.dataset.prod) { const x = LOJ.find(y => y.id === b.dataset.prod); if (!x) return; audio(); if (v.cofre < x.c) { speak(`Faltam ${fmtM(x.c - v.cofre)} moedas no cofre.`); return; } pergunta(`Comprar ${x.n} por ${fmtM(x.c)} moedas do cofre?`, 'Comprar', () => { v.cofre -= x.c; (v.prod = v.prod || {})[x.id] = 1; salva(); moeda(); speak(`${x.n} à venda na loja do clube!`); renderEvo(); }); return; }
 const act = b.dataset.act; audio();
 if (act === 'obras') { EVTAB = 'obras'; renderEvo(); return; }
 if (act === 'copaX') { pergunta('Desistir da Copa do Estádio? Os jogos que você já ganhou nela vão sumir.', 'Desistir', () => { v.copa = null; salva(); renderEvo(); }); return; }
 if (act === 'copa') { if (!v.copa) { v.copa = copaNova(t); salva(); renderEvo(); speak('A Copa do Estádio vai começar! Primeiro jogo: ' + COPA_F[0] + '!'); return; } const op = v.copa.ops[v.copa.f]; if (!TB[op]) { v.copa = null; salva(); renderEvo(); return; } LS.set('ita-last', t.id); startMatch(t.id, op, { mode: 'copaest', est: 'e_' + t.id, fase: v.copa.f, final: v.copa.f === 2 }); }
};
$('evTab').onclick = e => { const b = e.target.closest('button'); if (!b) return; audio(); EVTAB = b.dataset.t; renderEvo(); };
$('evTs').onclick = e => { const b = e.target.closest('button'); if (b) { EVSEL = b.dataset.t; renderEvo(); evPrev(); } };
$('evGira').onclick = () => { EVCAM++; evPrev(); };
$('evBack').onclick = goMenu;
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#eEvo')) { audio(); openEvo(EVSEL); } });
$('mEvo').onclick = () => { audio(); openEvo(); };
$('bCam').onclick = e => { e.stopPropagation(); if (!S) return; S.camCraque = !S.camCraque; $('bCam').classList.toggle('on', S.camCraque); setMsg(S.camCraque ? '🎥 Câmera do craque' : '📺 Câmera normal', 1.2, S.camCraque ? 'Seguindo ' + (CJ ? CJ.nome : 'o craque') : ''); };
/* ================= clássicos ================= */
const CLASSICOS = [['fla', 'flu', 'Fla-Flu'], ['fla', 'vas', 'Clássico dos Milhões'], ['flu', 'vas', 'Clássico dos Gigantes'], ['bot', 'flu', 'Clássico Vovô'], ['bot', 'vas', 'Clássico da Amizade'], ['bot', 'fla', 'Clássico da Rivalidade'], ['gre', 'int', 'Gre-Nal'], ['bah', 'vit', 'Ba-Vi'], ['cam', 'cru', 'Clássico Mineiro'], ['cor', 'pal', 'Derby Paulista'], ['pal', 'sao', 'Choque-Rei'], ['cor', 'sao', 'Majestoso'], ['san', 'sao', 'San-São'], ['pal', 'san', 'Clássico da Saudade'], ['cor', 'san', 'Clássico Alvinegro'], ['cap', 'cfc', 'Atletiba'], ['bra', 'arg', 'Superclássico das Américas'], ['arg', 'uru', 'Clássico do Rio da Prata'], ['esp', 'por', 'Clássico Ibérico'], ['rma', 'bar', 'El Clásico'], ['rma', 'atm', 'Dérbi de Madri'], ['mci', 'mun', 'Dérbi de Manchester'], ['liv', 'mun', 'Clássico da Inglaterra'], ['fen', 'gal', 'Dérbi de Istambul'], ['ale', 'hol', 'Clássico europeu']];
function classicoDe(a, b) { const c = CLASSICOS.find(([x, y]) => (x === a && y === b) || (x === b && y === a)); return c ? c[2] : ''; }
/* ================= paradinha no pênalti ================= */
function paradinha(p) {
 const gk = S.P.find(q => q.role === 'gk' && q.team !== p.team); if (!gk) return; audio(); S.parGk = 0;
 if (p.ru > 26) { S.cor = { p, alvo: 24, fim: () => { S.parGk = null; paradinha(p); } }; return; } p.jy = 7;
 if (Math.random() < .55 - gk.d.at.gk / 100 * .2) { const sd = Math.random() < .5 ? -1 : 1; S.parGk = sd; gk.y = cl(gk.y + sd * 34, GT, GB); setMsg('Paradinha! 😎', 1.6, 'O goleiro se mexeu! Chute no outro canto'); speak('Paradinha! O goleiro foi para o lado!'); }
 else { S.parGk = 0; S.parNao = true; setMsg('Paradinha...', 1.4, 'Esse goleiro não caiu! Escolha bem o canto'); speak('O goleiro não caiu na paradinha!'); }
}
/* ================= álbum de golaços ================= */
const r1 = v => typeof v === 'number' ? Math.round(v * 10) / 10 : Array.isArray(v) ? v.map(r1) : v;
function albumSalva(quem) {
 try {
  if (NET.on || !S || !S.rec || S.rec.length < 40 || S.lastGoal !== 0) return; const F = S.rec.slice(-RGOL);
  const f = F.map(fr => ({ b: r1(fr.b), r: r1(fr.r), p: fr.p.map(e => [S.P.indexOf(e[0])].concat(r1(e.slice(1)))) }));
  const A = LS.get('ita-album', []); A.unshift({ id: Date.now(), me: S.me, op: S.op, est: SDid, quem, sc: [S.score[0], S.score[1]], d: Date.now(), f }); while (A.length > 8) A.pop();
  try { localStorage.setItem('ita-album', JSON.stringify(A)); } catch (e) { A.length = Math.max(1, A.length - 3); try { localStorage.setItem('ita-album', JSON.stringify(A)); } catch (e2) {} }
 } catch (e) { console.warn('album', e); }
}
function albumToca(e) {
 if (!S) return; if (ESTB[e.est]) useStadium(e.est); S.score = [e.sc[0], e.sc[1]]; hud();
 const F = e.f.map(fr => ({ b: fr.b, r: fr.r, p: fr.p.map(q => [S.P[q[0]]].concat(q.slice(1))).filter(q => q[0]) }));
 startReplay({ f: F, sp: .3, gol: 1 }); setMsg('🎬 ' + (e.quem || 'Golaço'), 2.4, `${(TB[e.me] || {}).n || ''} x ${(TB[e.op] || {}).n || ''}`);
}
function albumHTML() {
 const A = LS.get('ita-album', []); if (!A.length) return '<span class="l">🎬 Álbum de golaços</span><p class="hint" style="text-align:center">Faça um golaço (de longe, de cabeça, de cavadinha ou de efeito) e ele fica guardado aqui para ver de novo!</p>';
 return '<span class="l">🎬 Álbum de golaços</span><div class="albw">' + A.map((g, i) => { const t0 = TB[g.me], t1 = TB[g.op]; if (!t0 || !t1) return ''; const dt = new Date(g.d); return `<button class="alb" data-i="${i}"><span class="albp">▶</span>${shield(t0)}<b>${esc(g.quem || t0.n)}</b><small>${esc(t0.a)} ${g.sc[0]} x ${g.sc[1]} ${esc(t1.a)} · ${dt.getDate()}/${dt.getMonth() + 1}</small></button>`; }).join('') + '</div>';
}
let TROF = null; const trLe = () => TROF || (TROF = LS.get('ita-trof', []));
function trofeuAdd(nome, me, op, a, c, pk, quem) {
 const L = trLe(), t = TB[me], o = op && TB[op]; if (!t) return;
 L.push({ nome, id: me, tn: t.n, op: o ? o.n : '', a, c, pk: pk || null, quem: quem || '', d: Date.now() }); LS.set('ita-trof', L);
}
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const trIc = n => /Bola de Ouro/.test(n) ? '🌟' : /Mundo|Intercontinental|Copa do Mundo/i.test(n) ? '🌍' : /Amigos/.test(n) ? '🏆' : /Libertadores/.test(n) ? '🏆' : /Brasil/.test(n) ? '🥇' : '🏆';
let TRDE = 'menu';
function openTrof(de) {
 audio(); TRDE = de || 'menu'; const L = trLe().slice().reverse();
 $('trN').textContent = L.length === 1 ? '1 taça' : `${L.length} taças`;
 const shelves = []; for (let i = 0; i < L.length; i += 4) shelves.push(L.slice(i, i + 4));
 $('trG').innerHTML = L.length ? shelves.map((sh, k) => `<div class="trs">${sh.map((t, j) => { const dt = new Date(t.d); return `<button class="trf" data-i="${L.length - 1 - (k * 4 + j)}"><span class="tri">${trIc(t.nome)}</span>${TB[t.id] ? shield(TB[t.id]) : ''}<b>${esc(t.nome)}</b><small>${esc(t.tn)}${t.quem ? ' · ' + esc(t.quem) : ''}</small><small>${dt.getDate()}/${dt.getMonth() + 1}/${dt.getFullYear()}</small></button>`; }).join('')}</div>`).join('')
  : '<p class="hint" style="text-align:center;margin-top:30px">Sua estante ainda está vazia! 🏆<br>Ganhe um campeonato em Competições ou a Copa dos Amigos para colocar a primeira taça aqui.</p>';
 $('trAlb').innerHTML = albumHTML(); const RC = recTexto(); $('trRec').innerHTML = RC.length ? `<span class="l">📊 Recordes</span><div class="trrw">${RC.map((r, i) => `<button class="trr" data-r="${i}"><span>${r[0]}</span><b>${r[2]}</b><small>${r[1]}</small><small>${esc(r[3])}</small></button>`).join('')}<button class="trr" data-r="todos"><span>🔊</span><b>Ouvir</b><small>todos os recordes</small></button></div>` : '';
 screen('trof'); setTimeout(() => speak(L.length ? `Sua estante tem ${L.length === 1 ? 'uma taça' : L.length + ' taças'}! Toque numa taça para ouvir a história.` : 'Sua estante ainda está vazia. Vamos ganhar a primeira taça!'), 300);
}
$('trG').onclick = e => { const b = e.target.closest('.trf'); if (!b) return; const t = trLe()[+b.dataset.i]; if (!t) return; const dt = new Date(t.d);
 const fin = t.op ? ` Na final, ${t.tn} ${t.a} a ${t.c} ${t.op}${t.pk ? `, e nos pênaltis ${t.pk[0]} a ${t.pk[1]}` : ''}.` : '';
 speak(`${t.nome}! ${t.quem ? t.quem + ' foi campeão' : 'Você foi campeão'} com o ${t.tn}, no dia ${dt.getDate()} de ${MESES[dt.getMonth()]}.${fin}`); };
$('trRec').onclick = e => { const b = e.target.closest('.trr'); if (!b) return; const RC = recTexto(); speak(b.dataset.r === 'todos' ? 'Seus recordes! ' + RC.map(r => r[4]).join(' ') : RC[+b.dataset.r][4]); };
$('trAlb').onclick = e => { const b = e.target.closest('.alb'); if (!b) return; const g = LS.get('ita-album', [])[+b.dataset.i]; if (g && TB[g.me] && TB[g.op]) { audio(); startMatch(g.me, g.op, { mode: 'album', alb: g }); } };
$('trBack').onclick = () => { if (TRDE === 'conq') $('mConq').click(); else if (TRDE === 'comp') openComp(); else if (TRDE === 'cj') openCj(); else goMenu(); };
// mascote genérico para times sem mascote próprio: bicho do escudo, se houver; senão um bicho sorteado pelo id
function mascAuto(t) { const e = MASCS.find(m => m[0] === t.ic); if (e) return { e: e[0], n: '', auto: 1 }; return { e: MASCS[Math.abs(hstr(String(t.id || t.n || "x"))) % MASCS.length][0], n: '', auto: 1 }; }
const mascNomeDe = (e, n) => n || (MASCS.find(m => m[0] === e) || MASCS[0])[2];
const MASC_C = {};
function mascCanvas(t, px) {
 const m = t.masc || { e: '🦁', n: '' }, k = [m.e, m.n, t.c1, t.c2, t.t, px].join('|'); if (MASC_C[k]) return MASC_C[k];
 const W2 = px, H2 = Math.round(px * 1.5), c = document.createElement('canvas'); c.width = W2; c.height = H2; const g = c.getContext('2d'), u = W2 / 100;
 g.lineJoin = 'round';
 // pernas e tênis
 g.fillStyle = t.sh || '#ffffff'; g.fillRect(34 * u, 104 * u, 12 * u, 26 * u); g.fillRect(54 * u, 104 * u, 12 * u, 26 * u);
 g.fillStyle = '#222'; g.beginPath(); g.ellipse(38 * u, 132 * u, 11 * u, 6 * u, 0, 0, 7); g.ellipse(62 * u, 132 * u, 11 * u, 6 * u, 0, 0, 7); g.fill();
 // braços
 g.strokeStyle = t.c1; g.lineWidth = 11 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(24 * u, 70 * u); g.lineTo(9 * u, 50 * u); g.moveTo(76 * u, 70 * u); g.lineTo(91 * u, 50 * u); g.stroke();
 g.font = `${16 * u}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🖐️', 8 * u, 46 * u); g.save(); g.scale(-1, 1); g.fillText('🖐️', -92 * u, 46 * u); g.restore();
 // corpo com a camisa do time
 g.fillStyle = t.c1; g.beginPath(); g.roundRect ? g.roundRect(20 * u, 60 * u, 60 * u, 50 * u, 16 * u) : g.rect(20 * u, 60 * u, 60 * u, 50 * u); g.fill();
 g.fillStyle = t.c2; g.fillRect(44 * u, 60 * u, 12 * u, 50 * u);
 g.lineWidth = 2.5 * u; g.strokeStyle = '#0006'; g.stroke();
 const nm = mascNomeDe(m.e, m.n).toUpperCase(); g.fillStyle = t.t || '#ffffff'; g.font = `900 ${Math.min(13, 90 / Math.max(4, nm.length)) * u}px Nunito, sans-serif`; g.lineWidth = 3 * u; g.strokeStyle = '#000a'; g.strokeText(nm, 50 * u, 88 * u); g.fillText(nm, 50 * u, 88 * u);
 // cabeça: o bicho
 g.font = `${58 * u}px sans-serif`; g.fillText(m.e, 50 * u, 34 * u);
 MASC_C[k] = c; return c;
}
const mascURL = (t, px) => { try { return mascCanvas(t, px).toDataURL(); } catch (e) { return ''; } };
const semAc = x => x.normalize('NFD').replace(/[̀-ͯ]/g, '');
const siglaDe = n => { const w = semAc(n).toUpperCase().replace(/[^A-Z0-9 ]/g, '').split(' ').filter(Boolean); return (w.length > 1 ? w.map(x => x[0]).join('') : (w[0] || 'NOV')).slice(0, 3).padEnd(3, 'X'); };
function openCria(id) {
 audio(); const t = id && MEUS.find(x => x.id === id);
 CR = t ? Object.assign({}, t) : { id: null, ev: evNovo(), n: '', a: '', r: 79, c1: '#1d4dff', c2: '#ffffff', sh: '#ffffff', t: '#ffffff', p: 's', ic: '⚽', fm: 'e' };
 CR.masc = Object.assign({ e: '🦁', n: '' }, CR.masc || {}); CR.grito = CR.grito || ''; CR.k2 = Object.assign({ c1: CR.c2 || '#ffffff', c2: CR.c1 || '#1d4dff', sh: CR.c2 || '#ffffff', t: CR.c1 || '#1d4dff', p: 's' }, CR.k2 || {}); CR.est = Object.assign({ n: '', f: 'anel', ht: 360, g: 'listras', luz: 'auto' }, CR.est || {});
 crApArm = false; crAba = 'time'; renderCria(); screen('cria');
}
function renderCria() {
 const c = CR, prev = Object.assign({}, c, { a: c.a || siglaDe(c.n || 'Novo') });
 $('crLista').innerHTML = MEUS.length ? MEUS.map(t => `<button class="tb${t.id === c.id ? ' sel' : ''}" data-id="${t.id}">${shield(t)}<span>${esc(t.n)}</span></button>`).join('') : '<p class="hint">Você ainda não criou nenhum time.</p>';
 $('crSh').innerHTML = shield(prev, 'big'); $('crShirt').style.background = bgOf(c); $('crShirt').style.color = c.t; $('crShorts').style.background = c.sh;
 if (document.activeElement !== $('crN')) $('crN').value = c.n; if (document.activeElement !== $('crA')) $('crA').value = c.a; $('crA').placeholder = siglaDe(c.n || 'Novo');
 $('crFm').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.f === c.fm));
 $('crIc').innerHTML = ICS.map(e => `<button class="${e === c.ic ? 'sel' : ''}" data-e="${e}">${e}</button>`).join('');
 $('crR').querySelectorAll('button').forEach((b, i) => b.classList.toggle('sel', FORCA[i] === c.r));
 for (const [k, el] of [['c1', 'crC1'], ['c2', 'crC2'], ['sh', 'crSht'], ['t', 'crTx']]) $(el).value = c[k];
 for (const [k, el] of [['c1', 'crK1'], ['c2', 'crK2'], ['sh', 'crKs'], ['t', 'crKt']]) $(el).value = c.k2[k];
 $('crShirt2').style.background = bgOf(c.k2); $('crShirt2').style.color = c.k2.t; $('crShorts2').style.background = c.k2.sh; $('crP2').textContent = (PATS.find(p => p[0] === c.k2.p) || PATS[0])[1];
 $('crP').textContent = (PATS.find(p => p[0] === c.p) || PATS[0])[1];
 $('crMa').innerHTML = MASCS.map(([e, n]) => `<button class="${e === c.masc.e ? 'sel' : ''}" data-e="${e}" title="${n}">${e}</button>`).join('');
 if (document.activeElement !== $('crMn')) $('crMn').value = c.masc.n; $('crMn').placeholder = mascNomeDe(c.masc.e, '');
 $('crMp').src = mascURL(c, 160);
 if (document.activeElement !== $('crGr')) $('crGr').value = c.grito || ''; $('crGr').placeholder = 'Vai, ' + (c.n.trim() || 'Meu Time') + '!';
 if (document.activeElement !== $('crEn')) $('crEn').value = c.est.n; $('crEn').placeholder = 'Arena ' + (c.n || 'do time');
 crEvoInfo(c); for (const [id, k] of [['crEl', 'luz']]) $(id).querySelectorAll('button').forEach(b => b.classList.toggle('sel', String(c.est[k]) === b.dataset.v));
 $('crTab').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.t === crAba));
 document.querySelectorAll('#cria .crpg').forEach(d => d.classList.toggle('on', d.dataset.p === crAba));
 const vM = crAba === 'masc', vE = crAba === 'est';
 $('crVTime').classList.toggle('hidden', vM || vE); $('crMp').classList.toggle('hidden', !vM); $('crEp').classList.toggle('hidden', !vE);
 $('crVn').textContent = vM ? mascNomeDe(c.masc.e, c.masc.n) : vE ? (c.est.n.trim() || 'Arena ' + (c.n.trim() || 'do time')) : (c.n.trim() || 'Meu time');
 const ia = CR_ABAS.indexOf(crAba); $('crProx').classList.toggle('hidden', ia < 0 || ia === CR_ABAS.length - 1); $('crMeus').classList.toggle('sel', crAba === 'meus');
 if (vE) crEstPrev();
 $('crT').textContent = c.id ? 'Editar time' : 'Criar time novo'; $('crApaga').classList.toggle('hidden', !c.id); $('crApaga').textContent = 'Apagar este time';
}
$('crN').oninput = e => { CR.n = e.target.value.slice(0, 16); renderCria(); };
$('crA').oninput = e => { CR.a = semAc(e.target.value).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3); e.target.value = CR.a; renderCria(); };
for (const [k, el] of [['c1', 'crC1'], ['c2', 'crC2'], ['sh', 'crSht'], ['t', 'crTx']]) $(el).oninput = e => { CR[k] = e.target.value; renderCria(); };
for (const [k, el] of [['c1', 'crK1'], ['c2', 'crK2'], ['sh', 'crKs'], ['t', 'crKt']]) $(el).oninput = e => { CR.k2[k] = e.target.value; renderCria(); };
$('crP2').onclick = () => { const i = PATS.findIndex(p => p[0] === CR.k2.p); CR.k2.p = PATS[(i + 1) % PATS.length][0]; renderCria(); };
$('crP').onclick = () => { const i = PATS.findIndex(p => p[0] === CR.p); CR.p = PATS[(i + 1) % PATS.length][0]; renderCria(); };
$('crFm').onclick = e => { const b = e.target.closest('button'); if (b) { CR.fm = b.dataset.f; renderCria(); } };
$('crIc').onclick = e => { const b = e.target.closest('button'); if (b) { CR.ic = b.dataset.e; renderCria(); } };
$('crR').onclick = e => { const b = e.target.closest('button'); if (b) { CR.r = FORCA[+b.dataset.r]; renderCria(); } };
$('crMa').onclick = e => { const b = e.target.closest('button'); if (b) { CR.masc.e = b.dataset.e; renderCria(); speak(mascNomeDe(b.dataset.e, CR.masc.n)); } };
$('crMn').oninput = e => { CR.masc.n = e.target.value.slice(0, 14); renderCria(); };
$('crGr').oninput = e => { CR.grito = e.target.value.slice(0, 40); };
$('crGrT').onclick = () => speak(gritoDe(Object.assign({}, CR, { n: CR.n.trim() || 'Meu Time' })) + ' ' + gritoDe(Object.assign({}, CR, { n: CR.n.trim() || 'Meu Time' })));
$('crEn').oninput = e => { CR.est.n = e.target.value.slice(0, 22); renderCria(); };
for (const [id, k] of [['crEl', 'luz']]) $(id).onclick = e => { const b = e.target.closest('button'); if (b) { CR.est[k] = k === 'ht' ? +b.dataset.v : b.dataset.v; renderCria(); } };
$('crLista').onclick = e => { const b = e.target.closest('button'); if (b) openCria(b.dataset.id); };
$('crNovo').onclick = () => openCria(null);
$('crTab').onclick = e => { const b = e.target.closest('button'); if (b) { crAba = b.dataset.t; renderCria(); $('cria').querySelector('.crf').scrollTop = 0; } };
$('crProx').onclick = () => { const i = CR_ABAS.indexOf(crAba); if (i >= 0 && i < CR_ABAS.length - 1) { crAba = CR_ABAS[i + 1]; renderCria(); $('cria').querySelector('.crf').scrollTop = 0; } };
$('crMeus').onclick = () => { crAba = crAba === 'meus' ? 'time' : 'meus'; renderCria(); };
// prévia do estádio: monta o estádio de verdade com o motor do jogo e tira uma "foto" de cima
function crEvoInfo(c) {
 const v = evDe(c), salvo = c.id && MEUS.some(x => x.id === c.id);
 $('crEvo').innerHTML = `<div class="crevt"><span>🏟️ ${EVB.arq.lv[v.lv.arq || 0]} · ${fmtM(evCap(v))} lugares</span><span>👥 ${fmtM(evFans(v))} torcedores · 💰 ${fmtM(v.cofre)}</span></div>` + (salvo ? '<button class="go" id="crEvoB">🏗️ Evoluir estádio</button>' : '<p class="hint">O estádio começa pequeno! Salve o time, jogue e use o cofre do clube para evoluir o estádio.</p>');
}
$('crEvo').onclick = e => { if (e.target.closest('#crEvoB')) openEvo(CR.id); };
function crEstPrev() {
 const t = Object.assign({}, CR, { id: CR.id || 'novo', n: CR.n.trim() || 'Meu Time' }), d = estDeTime(t), key = JSON.stringify([d.seat, d.feat, d.extras, d.ht, d.grama, d.luz, d.ic, d.board, d.gente]);
 if ($('crEp').dataset.k === key) return; $('crEw').classList.remove('hidden'); clearTimeout(crEstT);
 crEstT = setTimeout(() => {
  try {
   if (!R) init3D(); const T = THREE, esc = [pRoot, ballM, ringM, coneM, tgtM, arrowG, FKM, CKM, ...MASCM].filter(Boolean), vis = esc.map(o => o.visible);
   esc.forEach(o => o.visible = false); buildStadium(d); setLight(d.luz === 'auto' ? 'dia' : d.luz); STANDS.s.visible = true; [...SG.userData.N, ...SG.userData.S].forEach(o => o.visible = true); SG.userData.dono = t.id; pintaTorcida({ c1: t.c1, c2: t.c2 }, { c1: t.c2, c2: t.c1 }); // na prévia o estádio aparece completo
   const cv = $('crEp'), w = cv.width, h = cv.height, c3 = new T.PerspectiveCamera(42, w / h, 10, 6000 * K), alt = d.ht || 360;
   c3.position.set(-W * .78, 1250 + alt * 1.2, H * 1.55); c3.lookAt(0, 40, -60);
   const sz = new T.Vector2(); R.getSize(sz); const pr = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(w, h, false); R.render(scene, c3);
   cv.getContext('2d').drawImage(R.domElement, 0, 0, w, h, 0, 0, w, h);
   R.setPixelRatio(pr); R.setSize(sz.x, sz.y, false); esc.forEach((o, i) => o.visible = vis[i]); SDid = '';
   cv.dataset.k = key;
  } catch (e) { console.warn('prévia do estádio', e); }
  $('crEw').classList.add('hidden');
 }, 220);
}
$('crBack').onclick = goMenu;
$('crSalva').onclick = () => {
 const c = CR; if (!c.n.trim()) c.n = 'Meu Time'; c.n = c.n.trim(); c.a = c.a || siglaDe(c.n); if (!c.id) c.id = 'm' + Date.now().toString(36);
 const o = { id: c.id, n: c.n, a: c.a, r: c.r, c1: c.c1, c2: c.c2, sh: c.sh, t: c.t, p: c.p, ic: c.ic, fm: c.fm, masc: Object.assign({}, c.masc, { n: (c.masc.n || '').trim() }), grito: (c.grito || '').trim(), ev: (MEUS.find(x => x.id === c.id) || {}).ev || c.ev || evNovo(), k2: Object.assign({}, c.k2), est: Object.assign({}, c.est, { n: (c.est.n || '').trim() }) };
 const i = MEUS.findIndex(x => x.id === o.id); if (i >= 0) MEUS[i] = o; else MEUS.push(o);
 LS.set('ita-meus', MEUS); regMeus(); regEstMeus(); conquista('criar');
 if (ELEN[o.id] && ELEN[o.id].pk) { ELEN[o.id].pk = { c1: o.c1, c2: o.c2, sh: o.sh, t: o.t, p: o.p }; saveElen(); }
 LS.set('ita-last', o.id); openEqp(); // agora monta os jogadores: nomes, números, visual e capitão
};
$('crApaga').onclick = () => {
 const id = CR.id; pergunta('Apagar este time? Ele vai sumir e não dá para desfazer.', 'Apagar', () => { MEUS = MEUS.filter(x => x.id !== id); LS.set('ita-meus', MEUS); delete ELEN[id]; saveElen(); regMeus(); regEstMeus();
 if (LS.get('ita-last', '') === id) LS.set('ita-last', 'fla'); openCria(null); });
};

/* --- escolha de times --- */
let PK = null;
function openPick(mode, comp) { opcResumo();
 audio(); const l = LS.get('ita-last', 'fla'), cats = (comp ? COMP[comp].cats : Object.keys(CATS)).filter(c => TEAMS.some(t => t.g === c) && !(mode === 'online' && c === 'm'));
 const sel = TB[l] && cats.includes(TB[l].g) ? l : TEAMS.find(t => cats.includes(t.g)).id;
 PK = { mode, comp, cats, step: 'me', me: null, sel }; PK.cat = TB[PK.sel].g; renderPick(); screen('pick');
}
function renderPick() {
 $('pkT').textContent = PK.step === 'me' ? 'Escolha seu time' : 'Escolha o adversário';
 $('pkCat').classList.toggle('hidden', PK.cats.length < 2); $('pkCat').innerHTML = PK.cats.map(c => `<button data-c="${c}" class="${PK.cat === c ? 'sel' : ''}">${CATS[c]}</button>`).join('');
 $('pkG').innerHTML = TEAMS.filter(t => t.g === PK.cat).map(t => t.id === PK.me ? '' : `<button class="tb${t.id === PK.sel ? ' sel' : ''}" data-id="${t.id}">${shield(t)}<span>${t.n}</span><small>${'★'.repeat(stars(t.r))}</small></button>`).join('');
 $('pkGo').textContent = PK.step === 'me' && (PK.mode === 'amis' || PK.mode === 'pen' || PK.mode === 'amg') ? 'Avançar' : 'Começar!';
 if (PK.mode === 'amg') $('pkT').textContent = PK.step === 'me' ? '👤 Jogador 1: escolha seu time' : '👤 Jogador 2: escolha seu time';
 $('pkT').textContent = PK.mode === 'tor' ? `${COMP[PK.comp].ic} ${COMP[PK.comp].n}: escolha seu time` : $('pkT').textContent;
}
const setCat = c => { PK.cat = c; if (TB[PK.sel].g !== c || PK.sel === PK.me) PK.sel = TEAMS.find(t => t.g === c && t.id !== PK.me).id; renderPick(); };
$('pkCat').onclick = e => { const b = e.target.closest('button'); if (b) setCat(b.dataset.c); };
$('pkG').onclick = e => { const b = e.target.closest('button'); if (b) { PK.sel = b.dataset.id; renderPick(); } };
$('pkBack').onclick = () => { if (PK.mode === 'online') { openOnl(); return; } if (PK.mode === 'amg' && PK.step === 'me') { openComp(); return; } if (PK.mode === 'tor' && PK.step === 'me') { openComp(); return; } if (PK.step === 'opp') { PK.step = 'me'; PK.sel = PK.me; PK.me = null; renderPick(); } else goMenu(); };
$('pkGo').onclick = () => {
 if (PK.mode === 'online') { PKO.me = PK.sel; LS.set('ita-last', PK.sel); openOnl(); return; }
 if (PK.mode === 'amg') { if (PK.step === 'me') { PK.me = PK.sel; PK.step = 'opp'; PK.sel = (TEAMS.find(t => t.g === PK.cat && t.id !== PK.me) || TEAMS.find(t => t.id !== PK.me)).id; renderPick(); } else if (PK.sel !== PK.me) amgNova(PK.me, PK.sel); return; }
 if (PK.step === 'me') {
  PK.me = PK.sel; LS.set('ita-last', PK.me);
  if (PK.mode === 'amis' || PK.mode === 'pen') { PK.step = 'opp'; const gs = grupo(PK.me).filter(t => t.id !== PK.me); PK.sel = shuffle(gs.length ? gs : TEAMS.filter(t => t.g === 'c'))[0].id; PK.cat = TB[PK.sel].g; renderPick(); return; }
  if (PK.mode === 'tor') { const T = novoTorneio(PK.comp, PK.me); openHub(T.id); return; }
 }
 startMatch(PK.me, PK.sel, { mode: PK.mode });
};

/* --- campeonato e copa --- */
function poisson(l) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; }
function simMatch(a, b) { const ra = TB[a].r, rb = TB[b].r; return [poisson(1.4 * Math.pow(ra / rb, 3)), poisson(1.2 * Math.pow(rb / ra, 3))]; }
function pens() { let a = 0, b = 0; for (let i = 0; i < 5; i++) { a += Math.random() < .75; b += Math.random() < .75; } while (a === b) { a += Math.random() < .75; b += Math.random() < .75; } return [a, b]; }

/* ================= competições (várias salvas ao mesmo tempo) ================= */
const COMP = {
 car: { n: 'Carreira', ic: '🌟', d: 'Brasileirão → Libertadores → Copa Intercontinental, temporada após temporada', cats: ['c', 'm'] },
 bra: { n: 'Brasileirão', ic: '🇧🇷', d: '20 clubes, 38 rodadas (turno e returno)', cats: ['c', 'm'] },
 cdb: { n: 'Copa do Brasil', ic: '🏆', d: 'Mata-mata com jogos de ida e volta', cats: ['c', 'm'] },
 lib: { n: 'Libertadores', ic: '🌎', d: '32 clubes: grupos e mata-mata, final em jogo único', cats: ['c', 'sa', 'm'] },
 ucl: { n: 'Champions League', ic: '⭐', d: '36 clubes: fase de liga, playoff e mata-mata', cats: ['eu', 'm'] },
 wc: { n: 'Copa do Mundo', ic: '🌍', d: '48 seleções: 12 grupos, mata-mata até a final', cats: ['s'] },
};
let TORS = LS.get('ita-tors', []);
const saveTors = () => LS.set('ita-tors', TORS);
const torDe = id => TORS.find(t => t.id === id);
const linha = id => ({ id, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, p: 0 });
// tabela de jogos de todos contra todos (método do círculo); duplo = turno e returno
function todosContra(ids, duplo) {
 const a = ids.length % 2 ? [...ids, null] : ids.slice(), n = a.length, R = [];
 for (let r = 0; r < n - 1; r++) { const ms = []; for (let i = 0; i < n / 2; i++) { let h = a[i], v = a[n - 1 - i]; if ((r + i) % 2) [h, v] = [v, h]; if (h && v) ms.push([h, v]); } R.push(ms); a.splice(1, 0, a.pop()); }
 return duplo ? [...R, ...R.map(ms => ms.map(([h, v]) => [v, h]))] : R;
}
// fase de pontos corridos (um ou vários grupos jogando ao mesmo tempo)
function faseLiga(nome, grupos, duplo, voltas) {
 const tabs = {}, dias = [];
 grupos.forEach((ids, gi) => { const g = grupos.length > 1 ? String.fromCharCode(65 + gi) : ''; tabs[g] = {}; ids.forEach(id => tabs[g][id] = linha(id)); todosContra(shuffle(ids), duplo).slice(0, voltas || 99).forEach((ms, r) => { (dias[r] = dias[r] || []).push(...ms.map(([h, v]) => ({ h, v, g, s: null, p: null }))); }); });
 return { tipo: 'liga', nome, tabs, dias, d: 0 };
}
// fase de mata-mata: pernas 1 (jogo único) ou 2 (ida e volta); et = prorrogação no jogo decisivo
function faseMata(nome, pares, pernas, et, nomes) {
 const ties = pares.map(([a, b], k) => ({ a, b, w: null, n: nomes ? nomes[k] : '' })), dias = [ties.map((t, k) => ({ h: t.a, v: t.b, k, leg: 1, s: null, p: null }))];
 if (pernas === 2) dias.push(ties.map((t, k) => ({ h: t.b, v: t.a, k, leg: 2, s: null, p: null })));
 return { tipo: 'mata', nome, ties, pernas, et, dias, d: 0 };
}
const ordTab = tab => Object.values(tab).sort((x, y) => y.p - x.p || y.v - x.v || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || TB[y.id].r - TB[x.id].r);
function aplicaTab(tab, h, v, gh, gv) {
 const A = tab[h], B = tab[v]; if (!A || !B) return; A.j++; B.j++; A.gp += gh; A.gc += gv; B.gp += gv; B.gc += gh;
 if (gh > gv) { A.v++; A.p += 3; B.d++; } else if (gh < gv) { B.v++; B.p += 3; A.d++; } else { A.e++; B.e++; A.p++; B.p++; }
}
// o jogo decide o confronto? devolve o placar acumulado do jogo anterior (do ponto de vista do mandante)
function infoDecisao(f, m) {
 if (f.tipo !== 'mata') return null;
 if (f.pernas === 2 && m.leg === 1) return null;
 if (f.pernas === 1) return { agg: [0, 0], et: f.et };
 const ida = f.dias[0][m.k]; return { agg: [ida.s[1], ida.s[0]], et: f.et }; // na volta o mandante é quem foi visitante na ida
}
function simJogo(T, f, m) {
 const s = simMatch(m.h, m.v); m.s = s; const dec = infoDecisao(f, m);
 if (dec) { let a = s[0] + dec.agg[0], b = s[1] + dec.agg[1];
  if (a === b && dec.et) { const x = poisson(.35 * Math.pow(TB[m.h].r / TB[m.v].r, 2)), y = poisson(.3 * Math.pow(TB[m.v].r / TB[m.h].r, 2)); s[0] += x; s[1] += y; a += x; b += y; m.pr = true; }
  if (a === b) m.p = pens(); }
 golsSimulados(T, m.h, s[0]); golsSimulados(T, m.v, s[1]);
}
// artilharia e assistências dos jogos simulados
const PESO_GOL = { fwd: 6, mid: 3, def: 1, gk: 0 }, PESO_ASS = { fwd: 3, mid: 5, def: 1.5, gk: .1 };
function sorteiaJog(peso, menos) { let tot = 0; const w = ROSTER.map((r, i) => i === menos ? 0 : peso[r[2]] * (i < TIT ? 1 : .2)); for (const x of w) tot += x; let r = Math.random() * tot; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i; } return 9; }
function marcaEst(T, id, i, k) { const key = id + ':' + i, e = T.est[key] || (T.est[key] = [0, 0]); e[k]++; }
function golsSimulados(T, id, n) { for (let g = 0; g < n; g++) { const i = sorteiaJog(PESO_GOL); marcaEst(T, id, i, 0); if (Math.random() < .7) marcaEst(T, id, sorteiaJog(PESO_ASS, i), 1); } }
function resolveTie(f, k) {
 const t = f.ties[k], ms = f.dias.map(d => d[k]); let a = 0, b = 0;
 for (const m of ms) { if (m.h === t.a) { a += m.s[0]; b += m.s[1]; } else { a += m.s[1]; b += m.s[0]; } }
 const ult = ms[ms.length - 1]; if (a === b && ult.p) { const pa = ult.h === t.a ? ult.p[0] : ult.p[1], pb = ult.h === t.a ? ult.p[1] : ult.p[0]; t.w = pa > pb ? t.a : t.b; } else t.w = a > b ? t.a : t.b;
 t.ag = [a, b];
}
// fecha o dia: simula o que falta, atualiza tabelas e confrontos, e passa para a próxima fase se acabou
function fechaDia(T) {
 const f = T.fases[T.fi], dia = f.dias[f.d]; T.ult = [];
 for (const m of dia) { if (!m.s) simJogo(T, f, m); if (f.tipo === 'liga') aplicaTab(f.tabs[m.g], m.h, m.v, m.s[0], m.s[1]); T.ult.push(m); }
 if (f.tipo === 'mata' && f.d === f.dias.length - 1) f.ties.forEach((t, k) => resolveTie(f, k));
 f.d++;
 if (f.d >= f.dias.length) { const nx = PROX[T.tipo](T, f); if (nx) { T.fases.push(nx); T.fi++; } else { T.done = true; T.champ = campeao(T); } }
}
const fase = T => T.fases[T.fi];
const meuJogo = T => { if (T.done) return null; const f = fase(T); return f.dias[f.d].find(m => m.h === T.my || m.v === T.my) || null; };
const classif = (f, g) => ordTab(f.tabs[g]).map(x => x.id);
// sorteio com potes por força
function potes(ids, n) { const s = ids.slice().sort((a, b) => TB[b].r - TB[a].r), G = Array.from({ length: n }, () => []); for (let p = 0; p < s.length / n; p++) shuffle(s.slice(p * n, p * n + n)).forEach((id, i) => G[i].push(id)); return G; }
const parear = ids => { const o = []; for (let i = 0; i < ids.length; i += 2) o.push([ids[i], ids[i + 1]]); return o; };
const vencedores = f => f.ties.map(t => t.w);
const NOMES_MATA = { 32: '16 avos de final', 16: 'Oitavas de final', 8: 'Quartas de final', 4: 'Semifinal', 2: 'Final' };
function proxMata(f, pernas, et, pernasFinal, etFinal) {
 const w = vencedores(f); if (w.length < 2) return null; const n = w.length;
 return faseMata(NOMES_MATA[n] || 'Mata-mata', parear(w), n === 2 ? pernasFinal : pernas, n === 2 ? etFinal : et);
}
// regras de cada competição
// os 20 do Brasileirão (um time criado entra no lugar do mais fraco)
function clubesBR(my) { const ids = TEAMS.filter(t => t.g === 'c').map(t => t.id); if (!ids.includes(my)) { ids.sort((a, b) => TB[a].r - TB[b].r); ids[0] = my; } return ids; }
const NOVO = {
 bra(my) { return [faseLiga('Brasileirão', [clubesBR(my)], true)]; },
 car(my) { return [faseLiga('Brasileirão', [clubesBR(my)], true)]; },
 cdb(my) { const out = shuffle(TEAMS.filter(t => t.g === 'c' && t.id !== my).map(t => t.id)).slice(0, 15); return [faseMata('Oitavas de final', parear(shuffle([my, ...out])), 2, false)]; },
 lib(my) {
  const br = [my, ...TEAMS.filter(t => t.g === 'c' && t.id !== my).sort((a, b) => b.r - a.r).map(t => t.id)].filter(id => id === my || TB[id].g === 'c').slice(0, 6), sa = TEAMS.filter(t => t.g === 'sa').map(t => t.id);
  let ids = [...new Set([...(TB[my].g === 'sa' ? [my] : []), ...br, ...sa])].slice(0, 32); if (!ids.includes(my)) ids[31] = my;
  return [faseLiga('Fase de grupos', potes(ids, 8), true)];
 },
 ucl(my) { let ids = TEAMS.filter(t => t.g === 'eu').map(t => t.id).slice(0, 36); if (!ids.includes(my)) ids[35] = my; return [faseLiga('Fase de liga', [ids], false, 8)]; },
 wc(my) {
  const D = window.ITA_DADOS || {}, G0 = D.copa2026 && Object.values(D.copa2026).every(g => g.every(id => TB[id])) ? Object.values(D.copa2026).map(g => g.slice()) : null;
  let G = G0 || potes(TEAMS.filter(t => t.g === 's').map(t => t.id).slice(0, 48), Math.min(12, Math.floor(TEAMS.filter(t => t.g === 's').length / 4)));
  if (!G.some(g => g.includes(my))) { let gi = 0, pi = 0, r = 1e9; G.forEach((g, i) => g.forEach((id, j) => { if (TB[id].r < r) { r = TB[id].r; gi = i; pi = j; } })); G[gi][pi] = my; }
  return [faseLiga('Fase de grupos', G, false)];
 },
};
const perdedor = t => t.w === t.a ? t.b : t.a;
function campeaoEuropa() { const ids = TEAMS.filter(t => t.g === 'eu').map(t => t.id); if (!ids.length) return null; const U = { tipo: 'ucl', my: '-', fases: NOVO.ucl(ids[0]), fi: 0, done: false, champ: null, est: {}, ult: [] }; let n = 0; while (!U.done && n++ < 300) fechaDia(U); return U.champ || ids[0]; }
const PROX = {
 car(T, f) {
  const my = T.my;
  if (T.etapa === 'bra') {
   const o = classif(f, ''), pos = o.indexOf(my) + 1; T.hist.push(`🇧🇷 Brasileirão: ${pos}º lugar`); if (pos === 1) T.tit.push(`🏆 Brasileirão (temporada ${T.temp})`);
   if (pos > 6) { T.hist.push('Ficou fora do G-6: sem Libertadores nesta temporada'); return null; }
   T.etapa = 'lib'; const ids = [...o.slice(0, 6), ...TEAMS.filter(t => t.g === 'sa').map(t => t.id)].slice(0, 32);
   return faseLiga('Libertadores: grupos', potes(ids, 8), true);
  }
  if (T.etapa === 'lib') {
   const nx = PROX.lib(T, f); if (nx) { nx.nome = 'Libertadores: ' + nx.nome; return nx; }
   const fin = f.ties[0], w = fin.w;
   if (w !== my) { T.hist.push(fin.a === my || fin.b === my ? '🌎 Libertadores: vice-campeão' : `🌎 Libertadores: eliminado (campeão: ${TB[w].n})`); return null; }
   T.hist.push('🌎 Libertadores: CAMPEÃO!'); T.tit.push(`🏆 Libertadores (temporada ${T.temp})`);
   T.etapa = 'int'; T.uclW = campeaoEuropa(); T.hist.push(`⭐ Campeão da Champions: ${TB[T.uclW] ? TB[T.uclW].n : '?'}`);
   const am = shuffle(TEAMS.filter(t => t.cf === 'am'))[0];
   return faseMata('Intercontinental: Dérbi das Américas', [[my, am.id]], 1, true, ['Dérbi das Américas']);
  }
  if (T.etapa === 'int') {
   const w = f.ties[0].w;
   if (f.nome.includes('Dérbi')) { if (w !== my) T.hist.push('🌍 Intercontinental: eliminado no Dérbi das Américas'); const aa = shuffle(TEAMS.filter(t => t.cf === 'aa'))[0]; return faseMata('Intercontinental: Desafio', [[w, aa.id]], 1, true, ['Desafio Intercontinental']); }
   if (f.nome.includes('Desafio')) { if (w !== my && (f.ties[0].a === my || f.ties[0].b === my)) T.hist.push('🌍 Intercontinental: eliminado no Desafio'); return faseMata('Intercontinental: Final', [[w, T.uclW]], 1, true, ['Final Intercontinental']); }
   if (w === my) { T.hist.push('🌍 Copa Intercontinental: CAMPEÃO DO MUNDO!'); T.tit.push(`🌍 Mundial (temporada ${T.temp})`); }
   else T.hist.push(`🌍 Copa Intercontinental: campeão ${TB[w].n}`);
   return null;
  }
  return null;
 },
 bra: () => null,
 cdb: (T, f) => proxMata(f, 2, false, 2, false),
 lib(T, f) {
  if (f.tipo === 'liga') { const gs = Object.keys(f.tabs), p1 = shuffle(gs.map(g => classif(f, g)[0])), p2 = shuffle(gs.map(g => classif(f, g)[1])); return faseMata('Oitavas de final', p1.map((a, i) => [a, p2[i]]), 2, false); }
  return proxMata(f, 2, false, 1, true);
 },
 ucl(T, f) {
  if (f.tipo === 'liga') { const o = classif(f, ''); T.diretos = o.slice(0, 8); return faseMata('Playoff', o.slice(8, 16).map((a, i) => [a, o[23 - i]]), 2, true); }
  if (f.nome === 'Playoff') { const w = shuffle(vencedores(f)); return faseMata('Oitavas de final', shuffle(T.diretos).map((a, i) => [a, w[i]]), 2, true); }
  return proxMata(f, 2, true, 1, true);
 },
 wc(T, f) {
  if (f.tipo === 'liga') {
   const gs = Object.keys(f.tabs), prim = gs.map(g => classif(f, g)[0]), seg = gs.map(g => classif(f, g)[1]);
   const ter = gs.map(g => f.tabs[g][classif(f, g)[2]]).sort((x, y) => y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp).slice(0, 8).map(x => x.id);
   const A = shuffle(prim), B = shuffle([...seg, ...ter]); return faseMata('16 avos de final', A.map((a, i) => [a, B[i]]).concat(parear(B.slice(12))), 1, true);
  }
  if (f.nome === 'Finais') return null;
  if (f.ties.length === 2) { // semifinal -> disputa de 3º lugar e final
   const per = f.ties.map(t => t.w === t.a ? t.b : t.a); T.semis = per; return faseMata('Finais', [per, vencedores(f)], 1, true, ['Disputa de 3º lugar', 'Final']);
  }
  return proxMata(f, 1, true, 1, true);
 },
};
function campeao(T) { const f = T.fases[T.fases.length - 1]; if (f.tipo === 'liga') return classif(f, '')[0]; return f.ties[f.ties.length - 1].w; }
function podio(T) {
 const f = T.fases[T.fases.length - 1];
 if (f.tipo === 'liga') return classif(f, '').slice(0, 3);
 const fin = f.ties[f.ties.length - 1], vice = fin.w === fin.a ? fin.b : fin.a;
 if (f.nome === 'Finais') return [fin.w, vice, f.ties[0].w];
 return podioMata(f, T.fases[T.fases.length - 2]);
}
function podioMata(f, sf) {
 const fin = f.ties[f.ties.length - 1], vice = fin.w === fin.a ? fin.b : fin.a; let ter = null; if (sf && sf.tipo === 'mata') { const l = sf.ties.map(t => ({ l: t.w === t.a ? t.b : t.a, d: t.ag ? Math.abs(t.ag[0] - t.ag[1]) : 0 })).sort((x, y) => x.d - y.d || TB[y.l].r - TB[x.l].r); ter = l[0] && l[0].l; }
 return [fin.w, vice, ter].filter(Boolean);
}
function novoTorneio(tipo, my) {
 const T = { id: 't' + Date.now(), tipo, my, nome: COMP[tipo].n, fases: NOVO[tipo](my), fi: 0, done: false, champ: null, est: {}, ult: [], criado: Date.now() };
 if (tipo === 'car') Object.assign(T, { etapa: 'bra', temp: 1, hist: [], tit: [], anos: [] });
 TORS.unshift(T); saveTors(); return T;
}
// registra o meu jogo (gols de verdade com artilheiro e assistência) e fecha a rodada
function registraMeu(T, a, c, pk, gols) {
 const m = meuJogo(T); if (!m) return; const casa = m.h === T.my; m.s = casa ? [a, c] : [c, a]; if (pk) m.p = casa ? pk : [pk[1], pk[0]];
 if (S && S.prDisp) m.pr = true;
 for (const g of gols || []) { if (g.i != null) marcaEst(T, g.t, g.i, 0); if (g.a != null) marcaEst(T, g.t, g.a, 1); }
 fechaDia(T);
}
// carreira: o que aconteceu quando uma etapa terminou (mensagem e cerimônia do título)
function carEvento(T, et0) {
 const my = T.my;
 if (et0 === 'bra' && (T.etapa !== 'bra' || T.done)) {
  const o = classif(T.fases[0], ''), pos = o.indexOf(my) + 1;
  return { msg: `Fim do Brasileirão: ${pos}º lugar. ` + (T.etapa === 'lib' ? 'Vaga na Libertadores!' : 'Ficou fora da Libertadores.'), title: pos === 1 ? 'CAMPEÃO BRASILEIRO!' : T.etapa === 'lib' ? 'VAGA NA LIBERTADORES!' : null, emo: pos === 1 ? '🏆' : '🎉', cer: pos === 1 ? { top: o.slice(0, 3), nome: 'Brasileirão' } : null };
 }
 if (et0 === 'lib' && (T.etapa !== 'lib' || T.done)) {
  const ls = T.fases.filter(f => f.nome.startsWith('Libertadores')), top = podioMata(ls[ls.length - 1], ls[ls.length - 2]), won = top[0] === my;
  return { msg: won ? 'CAMPEÃO DA LIBERTADORES! Agora vem a Copa Intercontinental!' : `Campeão da Libertadores: ${TB[top[0]].n}.`, title: won ? 'CAMPEÃO DA LIBERTADORES!' : null, emo: '🏆', cer: won ? { top, nome: 'Libertadores' } : null };
 }
 if (et0 === 'int' && T.done) {
  const is = T.fases.filter(f => f.nome.startsWith('Intercontinental')), fin = is[is.length - 1].ties[0], won = fin.w === my, top = [fin.w, perdedor(fin), perdedor(is[is.length - 2].ties[0])];
  return { msg: won ? 'CAMPEÃO DO MUNDO! Seu time ganhou a Copa Intercontinental!' : `Campeão do mundo: ${TB[fin.w].n}.`, title: won ? 'CAMPEÃO DO MUNDO!' : null, emo: '🌍', cer: won ? { top, nome: 'Copa Intercontinental' } : null };
 }
 return null;
}
// eliminado: simula até o fim
function simulaResto(T) { let n = 0; while (!T.done && n++ < 400) { const m = meuJogo(T); if (m && eliminado(T) === false) break; fechaDia(T); } }
function eliminado(T) {
 if (T.done) return true; const f = fase(T);
 if (f.nome === 'Playoff' && (T.diretos || []).includes(T.my)) return false; // folga: já está nas oitavas
 if (f.tipo === 'liga') return !Object.values(f.tabs).some(tb => tb[T.my]);
 return !f.ties.some(t => t.a === T.my || t.b === T.my);
}
// nomes para a artilharia
function jogNome(id, i) { const t = TB[id]; if (!t) return ['?', 0]; const e = ELEN[id], el = (window.ITA_DADOS && ITA_DADOS.elencos[id]) || []; return [(e && e.nm && e.nm[i]) || (el[i] && el[i][0]) || ROSTER[i][0], (e && e.num && e.num[i]) || (el[i] && el[i][1]) || ROSTER[i][1]]; }

let HUB = null, quitArm = false, HUBV = null;
function openHub(id) { audio(); HUB = id; quitArm = false; HUBV = null; renderHub(); screen('hub'); }
function nextOpp() { const T = torDe(HUB), m = meuJogo(T), f = fase(T), dec = infoDecisao(f, m); const casa = m.h === T.my; return { me: T.my, op: casa ? m.v : m.h, home: casa, dec: dec ? { agg: casa ? dec.agg : [dec.agg[1], dec.agg[0]], et: dec.et } : null }; }
const placar = m => m.s ? `${m.s[0]} x ${m.s[1]}${m.pr ? ' (pr.)' : ''}${m.p ? ` <small>pên. ${m.p[0]}x${m.p[1]}</small>` : ''}` : 'x';
function tabelaHTML(T, f, g, zonas) {
 const tab = ordTab(f.tabs[g]);
 return `<table class="tbl"><thead><tr><th>#</th><th>${g ? 'Grupo ' + g : 'Time'}</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th></tr></thead><tbody>` +
  tab.map((x, i) => `<tr class="${x.id === T.my ? 'me' : ''} ${zonas ? zonas(i, tab.length) : ''}"><td>${i + 1}</td><td><span>${shield(TB[x.id], 'sm')}${esc(TB[x.id].n)}</span></td><td><b>${x.p}</b></td><td>${x.j}</td><td>${x.v}</td><td>${x.e}</td><td>${x.d}</td><td>${x.gp - x.gc}</td></tr>`).join('') + '</tbody></table>';
}
const ZONAS = {
 bra: [(i, n) => i < 4 ? 'g4' : i < 6 ? 'g6' : i >= n - 4 ? 'z4' : '', 'Verde: Libertadores · Verde claro: pré-Libertadores · Vermelho: rebaixamento'],
 lib: [i => i < 2 ? 'g4' : '', 'Os 2 primeiros de cada grupo vão para as oitavas'],
 carb: [(i, n) => i < 6 ? 'g4' : i >= n - 4 ? 'z4' : '', 'Verde: vaga na Libertadores (até o 6º) · Vermelho: rebaixamento'],
 wc: [i => i < 2 ? 'g4' : i === 2 ? 'g6' : '', 'Os 2 primeiros e os 8 melhores terceiros vão para o mata-mata'],
 ucl: [i => i < 8 ? 'g4' : i < 24 ? 'g6' : 'z4', 'Verde: oitavas direto · Verde claro: playoff · Vermelho: eliminado'],
};
function mataHTML(T, f) {
 return `<div class="mtl">` + f.ties.map((t, k) => {
  const ms = f.dias.map(d => d[k]), row = id => `<div class="${t.w === id ? 'w' : ''}">${shield(TB[id], 'sm')}<span>${esc(TB[id].n)}</span></div>`;
  return `<div class="mt${t.a === T.my || t.b === T.my ? ' me' : ''}">${t.n ? `<small class="tn">${t.n}</small>` : ''}${row(t.a)}${row(t.b)}<div class="jg">${ms.map((m, i) => `<span>${f.pernas === 2 ? (i ? 'Volta' : 'Ida') + ': ' : ''}${TB[m.h].a} ${placar(m)} ${TB[m.v].a}</span>`).join('')}${t.ag && f.pernas === 2 ? `<b>Agregado ${t.ag[0]} x ${t.ag[1]}</b>` : ''}</div></div>`;
 }).join('') + '</div>';
}
function estHTML(T, k) {
 const L = Object.entries(T.est).filter(([, v]) => v[k] > 0).sort((x, y) => y[1][k] - x[1][k] || y[1][1 - k] - x[1][1 - k]).slice(0, 15);
 if (!L.length) return '<p class="hint">Ainda ninguém. Jogue as partidas!</p>';
 return `<table class="tbl"><thead><tr><th>#</th><th>Jogador</th><th>Time</th><th>${k ? 'Assist.' : 'Gols'}</th></tr></thead><tbody>` + L.map(([key, v], i) => { const [id, ix] = key.split(':'), [nm, n] = jogNome(id, +ix); return `<tr class="${id === T.my ? 'me' : ''}"><td>${i + 1}</td><td>${esc(nm)} <small>(${n})</small></td><td><span>${shield(TB[id], 'sm')}${TB[id].a}</span></td><td><b>${v[k]}</b></td></tr>`; }).join('') + '</tbody></table>';
}
function renderHub() {
 const T = torDe(HUB); if (!T) { goMenu(); return; }
 const my = TB[T.my], f = fase(T), m = meuJogo(T); let left = '';
 $('hubT').textContent = T.tipo === 'car' ? `Carreira · Temporada ${T.temp}` : T.nome;
 if (!T.done && m) {
  const n = nextOpp(), op = TB[n.op], dia = f.dias.length > 1 ? (f.tipo === 'liga' ? `Rodada ${f.d + 1} de ${f.dias.length}` : f.pernas === 2 ? (f.d ? 'Jogo de volta' : 'Jogo de ida') : 'Jogo único') : 'Jogo único';
  const info = n.dec ? (n.dec.agg[0] + n.dec.agg[1] || f.pernas === 2 ? `Ida: ${n.dec.agg[0]} x ${n.dec.agg[1]} · ` : '') + (n.dec.et ? 'empate: prorrogação e pênaltis' : 'empate no agregado: pênaltis') : '';
  const tn = f.tipo === 'mata' && f.ties[m.k] && f.ties[m.k].n;
  left = `<div class="next"><div class="rd">${esc(tn || f.nome)} · ${dia} · ${T.tipo === 'wc' || (f.tipo === 'mata' && f.pernas !== 2) ? 'campo neutro' : n.home ? 'em casa' : 'fora de casa'}</div>
   <div class="vs">${shield(my, 'big')}<b>${my.a}</b><span>x</span><b>${op.a}</b>${shield(op, 'big')}</div>${info ? `<div class="rd">${info}</div>` : ''}
   <button class="go" id="hubPlay">Jogar partida</button></div>`;
 } else if (!T.done && !eliminado(T)) {
  left = `<div class="next"><div style="font-size:48px">😎</div><div class="big" style="font-size:28px">Seu time já está nas oitavas!</div><div class="rd">Os 8 primeiros da fase de liga folgam enquanto os outros jogam o playoff</div><button class="go" id="hubPula">Ver o playoff</button></div>`;
 } else if (!T.done) {
  left = `<div class="next"><div style="font-size:48px">😢</div><div class="big" style="font-size:28px">Seu time foi eliminado</div><div class="rd">Veja como termina a competição</div><button class="go" id="hubSim">Simular até o fim</button></div>`;
 } else if (T.tipo === 'car') {
  left = `<div class="next"><div style="font-size:48px">${T.tit.some(x => x.includes('temporada ' + T.temp + ')')) ? '🏆' : '📋'}</div><div class="big" style="font-size:28px">Fim da temporada ${T.temp}</div><div class="hist">${T.hist.map(x => `<div>${esc(x)}</div>`).join('')}</div>${T.tit.length ? `<span class="l">Títulos da carreira (${T.tit.length})</span><div class="hist">${T.tit.map(x => `<div>${esc(x)}</div>`).join('')}</div>` : ''}<button class="go" id="hubProx">Próxima temporada ▶</button></div>`;
 } else {
  const won = T.champ === T.my;
  left = `<div class="next"><div style="font-size:56px">${won ? '🏆' : '⚽'}</div><div class="big" style="font-size:30px">${won ? 'CAMPEÃO!' : 'Competição encerrada'}</div><div class="rd">Campeão: ${esc(TB[T.champ].n)}</div><button class="go" id="hubNew">Jogar de novo</button></div>`;
 }
 if (T.ult.length) { const meus = T.ult.filter(x => x.h === T.my || x.v === T.my), out = T.ult.filter(x => !meus.includes(x)).slice(0, 12); left += `<div class="res"><span class="l">Últimos resultados</span>` + [...meus, ...out].map(x => `<div class="${meus.includes(x) ? 'me' : ''}">${shield(TB[x.h], 'sm')}<span>${TB[x.h].a} ${placar(x)} ${TB[x.v].a}</span>${shield(TB[x.v], 'sm')}</div>`).join('') + '</div>'; }
 left += `<button class="go red" id="hubQuit">Apagar esta competição</button>`;
 // abas: fases, artilharia e assistências
 const abas = T.fases.map((x, i) => [String(i), x.nome]).concat([['g', '⚽ Artilharia'], ['a', '👟 Assistências']]); if (HUBV == null) HUBV = String(T.fi);
 let right = `<div class="tabs hubt">${abas.map(([k, n]) => `<button data-v="${k}" class="${HUBV === k ? 'sel' : ''}">${esc(n)}</button>`).join('')}</div><div class="scroll">`;
 if (HUBV === 'g' || HUBV === 'a') right += estHTML(T, HUBV === 'a' ? 1 : 0);
 else { const fv = T.fases[+HUBV] || f, z = ZONAS[T.tipo === 'car' ? (fv.nome === 'Brasileirão' ? 'carb' : 'lib') : T.tipo];
  if (fv.tipo === 'liga') { right += Object.keys(fv.tabs).map(g => tabelaHTML(T, fv, g, z && z[0])).join(''); if (z) right += `<div class="leg">${z[1]}</div>`; }
  else right += mataHTML(T, fv); }
 $('hubB').innerHTML = `<div>${left}</div><div>${right}</div></div>`;
}
$('hubB').onclick = e => {
 const b = e.target.closest('button'); if (!b) return; const T = torDe(HUB);
 if (b.dataset.v != null) { HUBV = b.dataset.v; renderHub(); return; }
 if (b.id === 'hubPlay') { const n = nextOpp(); startMatch(n.me, n.op, { mode: 'tor', tid: T.id, agg: n.dec ? n.dec.agg : null, decisivo: !!n.dec, prorr: !!(n.dec && n.dec.et) }); }
 if (b.id === 'hubPula') { while (!T.done && !meuJogo(T)) fechaDia(T); saveTors(); renderHub(); }
 if (b.id === 'hubSim') { simulaResto(T); saveTors(); renderHub(); }
 if (b.id === 'hubProx') { T.anos.push({ temp: T.temp, hist: T.hist }); Object.assign(T, { temp: T.temp + 1, etapa: 'bra', hist: [], fases: NOVO.car(T.my), fi: 0, done: false, champ: null, est: {}, ult: [], uclW: null }); HUBV = null; saveTors(); renderHub(); return; }
 if (b.id === 'hubNew') { const nt = novoTorneio(T.tipo, T.my); openHub(nt.id); }
 if (b.id === 'hubQuit') { pergunta('Apagar esta competição? Todo o progresso dela vai sumir.', 'Apagar', () => { TORS = TORS.filter(t => t !== T); saveTors(); openComp(); }); }
};
$('hubBack').onclick = () => openComp();
// tela de competições: as salvas e as novas
/* ================= Copa dos Amigos: 2 jogadores + 2 times do computador, todos contra todos ================= */
let AMG = LS.get('ita-amg', null);
const amgSalva = () => LS.set('ita-amg', AMG);
function amgNova(t1, t2) {
 const r = (TB[t1].r + TB[t2].r) / 2, cpu = shuffle(TEAMS.filter(t => t.id !== t1 && t.id !== t2 && t.g !== 'm' && Math.abs(t.r - r) < 8)).slice(0, 2).map(t => t.id);
 while (cpu.length < 2) cpu.push(shuffle(TEAMS.filter(t => ![t1, t2, ...cpu].includes(t.id) && t.g !== 'm'))[0].id);
 AMG = { t: [t1, t2, cpu[0], cpu[1]], j: [[0, 2], [1, 3], [0, 3], [1, 2], [2, 3], [0, 1]].map(([a, b]) => ({ a, b, ga: null, gb: null })), du: null }; amgSalva(); openAmg();
}
function amgTab() {
 const R = AMG.t.map((id, i) => ({ i, id, p: 0, j: 0, s: 0, gp: 0 }));
 for (const g of AMG.j) { if (g.ga == null) continue; const A = R[g.a], B = R[g.b]; A.j++; B.j++; if (g.du) { (g.ga > g.gb ? A : B).p += 3; continue; } A.gp += g.ga; B.gp += g.gb; A.s += g.ga - g.gb; B.s += g.gb - g.ga; if (g.ga > g.gb) A.p += 3; else if (g.ga < g.gb) B.p += 3; else { A.p++; B.p++; } }
 return R.sort((x, y) => y.p - x.p || y.s - x.s || y.gp - x.gp);
}
const amgNome = i => i < 2 ? `Jogador ${i + 1}` : 'Computador';
function openAmg() {
 audio(); if (!AMG) { openPick('amg'); return; }
 const prox = AMG.j.findIndex(g => g.ga == null);
 if (prox >= 0 && AMG.j[prox].a >= 2) { const g = AMG.j[prox], ra = TB[AMG.t[g.a]].r, rb = TB[AMG.t[g.b]].r, gol = q => Math.max(0, Math.round(rnd(0, 2.4) + (q - 80) / 12)); g.ga = gol(ra + (ra - rb) * .5); g.gb = gol(rb + (rb - ra) * .5); amgSalva(); return openAmg(); }
 const tab = amgTab();
 $('amgT').innerHTML = `<table class="tbl"><thead><tr><th>#</th><th>Time</th><th>Quem</th><th>J</th><th>SG</th><th>Pts</th></tr></thead><tbody>${tab.map((r, k) => `<tr class="${r.i < 2 ? 'me' : ''}"><td>${k + 1}</td><td>${shield(TB[r.id])} ${esc(TB[r.id].n)}</td><td>${amgNome(r.i)}</td><td>${r.j}</td><td>${r.s}</td><td><b>${r.p}</b></td></tr>`).join('')}</tbody></table>`;
 $('amgJ').innerHTML = AMG.j.filter(g => g.ga != null).map(g => `<div class="ajg">${esc(TB[AMG.t[g.a]].a)} <b>${g.ga} x ${g.gb}</b> ${esc(TB[AMG.t[g.b]].a)}${g.du ? ' <small>pênaltis</small>' : ''}</div>`).join('');
 let txt, bt, fala;
 if (prox < 0) { const c = tab[0]; txt = `🏆 ${c.i < 2 ? `${amgNome(c.i)} é o CAMPEÃO` : 'O computador ganhou'} da Copa dos Amigos com o ${esc(TB[c.id].n)}!`; bt = 'Nova copa'; fala = c.i < 2 ? `${amgNome(c.i)} é campeão da Copa dos Amigos!` : 'O computador ganhou a copa. Tentem de novo!'; if (!AMG.fim) { AMG.fim = 1; if (c.i < 2) { const fj = AMG.j.find(g => g.a === 0 && g.b === 1); trofeuAdd('Copa dos Amigos', c.id, AMG.t[1 - c.i], fj ? (c.i === 0 ? fj.ga : fj.gb) : 0, fj ? (c.i === 0 ? fj.gb : fj.ga) : 0, null, amgNome(c.i)); } amgSalva(); conquista('amigos'); } }
 else { const g = AMG.j[prox]; if (g.a === 0 && g.b === 1) { const v2 = AMG.du && AMG.du.g1 != null; txt = `⚔️ DUELO DOS AMIGOS: cada um bate 5 pênaltis. ${v2 ? 'Agora é a vez do <b>Jogador 2</b>! Passe o celular 📱' : 'Começa o <b>Jogador 1</b>!'}`; fala = v2 ? 'Vez do jogador 2! Passe o celular.' : 'Duelo dos amigos! Começa o jogador 1.'; bt = 'Bater pênaltis'; }
  else { txt = `Vez do <b>${amgNome(g.a)}</b> 📱 ${esc(TB[AMG.t[g.a]].n)} x ${esc(TB[AMG.t[g.b]].n)}`; fala = `Vez do ${amgNome(g.a)}!`; bt = 'Jogar'; } }
 $('amgN').innerHTML = txt; $('amgGo').textContent = bt; screen('amg'); setTimeout(() => speak(fala), 500);
}
$('amgGo').onclick = () => {
 const prox = AMG.j.findIndex(g => g.ga == null); if (prox < 0) { AMG = null; amgSalva(); openPick('amg'); return; }
 const g = AMG.j[prox];
 if (g.a === 0 && g.b === 1) { const jog = AMG.du && AMG.du.g1 != null ? 2 : 1; startMatch(AMG.t[jog - 1], AMG.t[2 + (jog - 1)], { mode: 'duelo', jog, j: prox }); return; }
 startMatch(AMG.t[g.a], AMG.t[g.b], { mode: 'amg', j: prox });
};
$('amgBack').onclick = () => openComp(); $('amgFim').onclick = () => pergunta('Encerrar esta disputa? O placar dela vai sumir.', 'Encerrar', () => { AMG = null; amgSalva(); openComp(); });
function openComp() {
 audio(); const fx = T => T.tipo === 'car' ? `Temporada ${T.temp} · ${T.done ? 'fim da temporada' : fase(T).nome}` : T.done ? (T.champ === T.my ? '🏆 Campeão!' : `Encerrada · campeão ${TB[T.champ].a}`) : eliminado(T) ? 'Eliminado · ver o resto' : `${fase(T).nome}${fase(T).tipo === 'liga' && fase(T).dias.length > 1 ? ` · rodada ${fase(T).d + 1}/${fase(T).dias.length}` : ''}`;
 $('compL').innerHTML = TORS.length ? TORS.filter(T => TB[T.my]).map(T => `<button class="mode" data-t="${T.id}"><span class="ic">${COMP[T.tipo] ? COMP[T.tipo].ic : '🏆'}</span>${shield(TB[T.my])}<span><b>${esc(T.nome)}</b><small>${esc(TB[T.my].n)} · ${fx(T)}</small></span></button>`).join('') : '';
 $('compS').classList.toggle('hidden', !$('compL').innerHTML); $('compN').innerHTML = Object.entries(COMP).map(([k, c]) => `<button class="mode" data-n="${k}"><span class="ic">${c.ic}</span><span><b>${c.n}</b><small>${c.d}</small></span></button>`).join('') + `<button class="mode" data-n="cj"><span class="ic">⭐</span><span><b>Carreira de Jogador</b><small>Crie seu craque, comece num time pequeno e receba propostas dos grandes</small></span></button>` + `<button class="mode" data-n="amg"><span class="ic">👫</span><span><b>Copa dos Amigos</b><small>2 jogadores revezando no mesmo celular contra 2 times do computador</small></span></button>`;
 screen('comp');
}
$('compL').onclick = e => { const b = e.target.closest('button'); if (b) openHub(b.dataset.t); };
$('compN').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n === 'cj') openCj(); else if (b.dataset.n === 'amg') openAmg(); else openPick('tor', b.dataset.n); };
$('compBack').onclick = goMenu;

/* ================= som ================= */
let AC = null, NB = null, MG = null, amb = null, muted = false;
function audio() { try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); MG = AC.createGain(); MG.connect(AC.destination); const n = AC.sampleRate * 2; NB = AC.createBuffer(1, n, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } }
function noise(dur, freq, q, peak, type, att) { if (!AC) return; const t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NB; s.loop = true; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q; att = att || .005; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + att + dur); s.connect(f).connect(g).connect(MG); s.start(t, Math.random()); s.stop(t + att + dur + .05); }
function tone(f0, f1, dur, peak) { if (!AC) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(MG); o.start(t); o.stop(t + dur + .02); }
const sKick = v => { netEv('sk', v); v = cl(v, .25, 1.1); noise(.08, 1400, .7, .45 * v, 'lowpass'); tone(160, 50, .12, .6 * v); };
const sTackle = () => netEv('st') || noise(.14, 600, 1, .35);
const sBounce = () => netEv('sb') || tone(240, 120, .06, .15);
const sSwoosh = () => netEv('ss') || noise(.18, 2600, .7, .18, 'highpass', .03);
function sWhistle(n) { netEv('w', n); if (!AC) return; let t = AC.currentTime + .02; for (let i = 0; i < n; i++) { const d = i === n - 1 ? .7 : .25, o = AC.createOscillator(), l = AC.createOscillator(), lg = AC.createGain(), g = AC.createGain(); o.frequency.value = 2700; l.frequency.value = 28; lg.gain.value = 90; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.setValueAtTime(.16, t + d - .05); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(MG); o.start(t); l.start(t); o.stop(t + d + .02); l.stop(t + d + .02); t += d + .12; } }
let crowdEx = 0; const CROWD = [], FLAGS = [];
let FLAGM = null; const STANDS = {};
// estádios para escolher (nomes inventados). luz: auto = muda com o confronto
// estádios famosos do Brasil e do mundo (visual inspirado, não é cópia fiel). luz: auto = muda com o confronto
const BASE_EST = { luz: 'auto', grama: 'listras', seat: ['#1a2133', '#232b40'], wall: '#2b3550', roof: '#c9ced8', ht: 380, ang: .72, dd: 0, board: ['#ffd23f', '#0d2a6b', '#d6001c', '#00843d'], chao: '#16241a', torres: 1, bateria: 1 };
const ESTADIOS = [
 { id: 'maracana', feat: ['anel'], roof: null, anelC: '#f2f4f7', n: 'Maracanã', p: 'Rio de Janeiro', ic: '🇧🇷', seat: ['#1e3f8a', '#e8b800'], roof: '#e9edf2', ht: 420, board: ['#ffd23f', '#00843d', '#1e3f8a', '#ffffff'] },
 { id: 'mineirao', feat: ['anel', 'pilares'], roof: null, anelC: '#e4e7ec', n: 'Mineirão', p: 'Belo Horizonte', ic: '🇧🇷', seat: ['#2a2d33', '#3a3e46'], roof: '#d9dde3', ht: 400, grama: 'circulos' },
 { id: 'morumbi', feat: ['pilares'], n: 'Morumbi', p: 'São Paulo', ic: '🇧🇷', seat: ['#5a5f68', '#6a707a'], wall: '#6a707a', roof: null, ht: 440, ang: .78, grama: 'xadrez' },
 { id: 'palestra', feat: ['anel'], n: 'Palestra Itália', p: 'São Paulo', ic: '🇧🇷', seat: ['#0b5a2a', '#137a3a'], wall: '#e9ecef', roof: null, anelC: '#f4f5f6', ht: 360, ang: .82, dd: -20, gente: 2800, board: ['#006437', '#ffffff', '#006437', '#ffd200'] },
 { id: 'saojanuario', feat: ['fachada'], n: 'São Januário', p: 'Rio de Janeiro', ic: '🇧🇷', luz: 'tarde', seat: ['#f2f2f2', '#1a1a1a'], wall: '#f4f1ea', roof: null, ht: 300, ang: .8, dd: -15, gente: 2700, board: ['#111111', '#ffffff', '#111111', '#c8102e'] },
 { id: 'vila', n: 'Vila Belmiro', p: 'Santos', ic: '🇧🇷', luz: 'noite', seat: ['#e8e8e8', '#2a2a2a'], wall: '#222', roof: null, ht: 260, ang: .9, dd: -30, board: ['#111111', '#ffffff', '#111111', '#ffd200'], gente: 3000, bandeiras: 95 },
 { id: 'beirario', feat: ['anel'], roof: null, anelC: '#ffffff', n: 'Beira-Rio', p: 'Porto Alegre', ic: '🇧🇷', luz: 'tarde', seat: ['#b0121b', '#c81e26'], wall: '#8a0f16', roof: '#f2f2f2', ht: 360, extra: 'rio', chao: '#3d5a2a' },
 { id: 'amazonia', feat: ['anel'], roof: null, anelC: '#f4efe6', n: 'Arena da Amazônia', p: 'Manaus', ic: '🇧🇷', luz: 'tarde', seat: ['#e07a1a', '#f2b33a'], wall: '#c4601a', roof: '#f4f4f4', ht: 340, extra: 'varzea', chao: '#2d4a22' },
 { id: 'barradao', n: 'Barradão', p: 'Salvador', ic: '🇧🇷', luz: 'tarde', seat: ['#c8102e', '#151515'], wall: '#8a0f16', roof: null, ht: 330, ang: .84, dd: -20, gente: 3000, bandeiras: 90, extra: 'varzea', chao: '#2f5226', board: ['#c8102e', '#111111', '#ffffff', '#c8102e'] },
 { id: 'wembley', feat: ['arco'], n: 'Wembley', p: 'Londres', ic: '🇬🇧', seat: ['#a3121c', '#b8161f'], roof: '#f4f6f8', ht: 440, board: ['#1b2a6b', '#ffffff', '#c8102e', '#1b2a6b'] },
 { id: 'anfield', n: 'Anfield', p: 'Liverpool', ic: '🇬🇧', luz: 'noite', seat: ['#a3121c', '#8a0f16'], wall: '#5a0a10', roof: '#d9dde3', ht: 330, ang: .85, dd: -20, gente: 2900, board: ['#c8102e', '#ffffff', '#00a398', '#c8102e'] },
 { id: 'campnou', n: 'Camp Nou', p: 'Barcelona', ic: '🇪🇸', seat: ['#1b3d8a', '#a3122a'], roof: null, ht: 480, ang: .7, board: ['#a50044', '#004d98', '#edbb00', '#a50044'] },
 { id: 'bernabeu', n: 'Santiago Bernabéu', p: 'Madri', ic: '🇪🇸', luz: 'noite', grama: 'xadrez', seat: ['#dfe4ec', '#c9d0dc'], wall: '#1b1440', roof: '#2a2f45', ht: 440, torres: 0, extra: 'neon', neon: 1, board: ['#ffffff', '#00529f', '#febe10', '#00529f'] },
 { id: 'sansiro', feat: ['anel', 'torres'], roof: null, anelC: '#e6e8ec', n: 'San Siro', p: 'Milão', ic: '🇮🇹', seat: ['#1b3d8a', '#c81e26'], wall: '#5a5f68', roof: '#b0121b', ht: 470, ang: .8, board: ['#111111', '#c8102e', '#0068a8', '#ffffff'] },
 { id: 'bombonera', feat: ['caixa'], n: 'La Bombonera', p: 'Buenos Aires', ic: '🇦🇷', luz: 'noite', seat: ['#0a3fa8', '#ffd200'], wall: '#0a3fa8', roof: null, ht: 500, ang: .95, dd: -35, gente: 3200, bandeiras: 80, board: ['#0a3fa8', '#ffd200', '#0a3fa8', '#ffffff'] },
 { id: 'azteca', feat: ['anel'], roof: null, anelC: '#9aa3ad', n: 'Estádio Azteca', p: 'Cidade do México', ic: '🇲🇽', luz: 'dia', grama: 'circulos', seat: ['#21402a', '#2a4f34'], wall: '#3d4a3a', roof: '#7c8a76', ht: 420, extra: 'serra', chao: '#2e5428', nevoa: [900, 3200], board: ['#006847', '#ffffff', '#ce1126', '#006847'] },
 { id: 'lujniki', feat: ['anel'], roof: null, anelC: '#ffffff', n: 'Lujniki', p: 'Moscou', ic: '🇷🇺', luz: 'dia', seat: ['#2a3a5a', '#c81e26'], wall: '#dfe8f2', roof: '#f4f8ff', ht: 400, extra: 'neve', chao: '#e9eff7', ceu: ['#8fa3b8', '#c9d4df', '#e8edf2'], board: ['#1f6fd6', '#ffffff', '#d52b1e', '#1f6fd6'] },
 { id: 'varzea', n: 'Campo de Várzea', p: 'perto de casa', ic: '🌳', luz: 'tarde', grama: 'terra', seat: ['#6b4a2a', '#7a5532'], wall: '#7a5532', roof: null, ht: 120, ang: .55, dd: 40, board: ['#8a5a2a', '#ffd23f', '#3a7a2a', '#ffffff'], chao: '#3d5a24', torres: 0, extra: 'varzea', gente: 700, bandeiras: 260 }
].map(e => Object.assign({}, BASE_EST, e, (e.feat || []).includes('anel') ? { roof: null } : {})); // com anel, o anel é o telhado
const ESTB = {}; ESTADIOS.forEach(e => ESTB[e.id] = e);
const CLIMAS = [['auto', '🔄', 'Automático'], ['dia', '☀️', 'Sol'], ['tarde', '🌅', 'Fim de tarde'], ['noite', '🌙', 'Noite'], ['chuva', '🌧️', 'Chuva'], ['neve', '❄️', 'Neve'], ['neblina', '🌫️', 'Neblina'], ['vento', '💨', 'Vento'], ['calor', '🥵', 'Calorão']];
let SD = ESTADIOS[0], SG = null, SDid = '';
function estDaPartida(me) { const e = opt.est || 'sorteio'; if (ESTB[e]) return e; if (me && ESTB['e_' + me]) return 'e_' + me; const L = ESTADIOS.filter(x => !x.meu); return L[Math.random() * L.length | 0].id; }
function estDeTime(t) {
 const E = t.est || {}, v = evDe(t), L = k => v.lv[k] || 0, ht = ARQ_HT[L('arq')], feat = [], extras = [], cap = evCap(v), fans = evFans(v);
 if (L('cob') === 2) feat.push('anel'); for (const [k, f] of [['pil', 'pilares'], ['arc', 'arco'], ['tor', 'torres'], ['cxa', 'caixa'], ['tel', 'telao'], ['est', 'estac'], ['loj', 'loja'], ['lan', 'lanche'], ['bil', 'bilhet'], ['let', 'letreiro'], ['pra', 'praca'], ['ram', 'rampas'], ['fac', 'fachada'], ['our', 'ouro'], ['bas', 'ct']]) if (L(k)) feat.push(f);
 if (L('arv') === 1) extras.push('varzea'); if (L('arv') === 2) extras.push('praia'); if (L('neo')) extras.push('neon');
 return Object.assign({}, BASE_EST, { id: 'e_' + t.id, meu: 1, n: E.n || 'Arena ' + t.n, p: 'casa do ' + t.n, ic: t.ic || '🏟️', feat, extras, anelC: '#f4f5f6', seat: L('cad') === 0 ? ['#8d9198', '#9ea2a8'] : L('cad') === 1 ? [t.c1, t.c1] : [t.c1, t.c2], wall: t.c1, roof: L('cob') === 1 ? '#e9edf2' : null,
  ht, ang: ht <= 270 ? .9 : ht >= 420 ? .74 : .8, dd: ht <= 200 ? 15 : 0, grama: ['terra', 'listras', 'xadrez', 'circulos'][L('gra')], luz: E.luz || 'auto', board: [t.c1, t.c2, t.c1, '#ffffff'], boardTxt: t.a, ledB: L('pla') > 0, torres: L('luz') > 0 ? 1 : 0, ledLuz: L('luz') === 2, neon: L('neo') ? 1 : 0,
  gente: Math.round(350 + 2700 * fans / cap), bandeiras: [240, 150, 100][L('ban')], bandeirao: L('ban') === 2, fogos: L('fog') > 0, sinal: L('sin') > 0, mosaico: L('mos') > 0, bateria: L('bat'), cid: [estiloDe(t.id), [0, 70, 150, 260, 380][L('cid')]], chao: L('arv') === 2 ? '#3d5a2a' : BASE_EST.chao });
}
function addEst(t) { const d = estDeTime(t), i = ESTADIOS.findIndex(x => x.id === d.id); if (i >= 0) ESTADIOS[i] = d; else ESTADIOS.push(d); ESTB[d.id] = d; if (SDid === d.id) SDid = ''; }
function regEstMeus() { for (let i = ESTADIOS.length - 1; i >= 0; i--) if (ESTADIOS[i].meu) { delete ESTB[ESTADIOS[i].id]; ESTADIOS.splice(i, 1); } for (const t of MEUS) if (t.est) addEst(t); }
regEstMeus();
const sCrowd = v => (netEv('sc', v), crowdEx = Math.max(crowdEx, v), noise(2.8, 750, .4, .7 * v, 'bandpass', .25));
function ambOn() { if (!AC || amb) return; const s = AC.createBufferSource(), lp = AC.createBiquadFilter(), hp = AC.createBiquadFilter(), g = AC.createGain(), l = AC.createOscillator(), lg = AC.createGain();
 s.buffer = NB; s.loop = true; lp.type = 'lowpass'; lp.frequency.value = 650; lp.Q.value = .4; hp.type = 'highpass'; hp.frequency.value = 140; g.gain.value = .022;
 l.frequency.value = .17; lg.gain.value = .008; l.connect(lg).connect(g.gain); s.connect(hp).connect(lp).connect(g).connect(MG); s.start(); l.start(); amb = { stop() { s.stop(); l.stop(); } }; }
function ambOff() { if (amb) { try { amb.stop(); } catch (e) {} amb = null; } }
$('bMute').onclick = () => { muted = !muted; if (MG) MG.gain.value = muted ? 0 : 1; $('bMute').textContent = muted ? '🔇' : '🔊'; };

const H2 = () => NET.host;
/* online 'juntos contra a máquina' (NET.coop): o amigo joga no time 0, ao lado de quem criou a sala */
const CT2 = () => NET.coop ? 0 : 1;
/* o jogador do outro humano (para os dois nunca ficarem com o mesmo) */
const outroH = () => !NET.coop ? null : NET.gRun ? NET.gSc : S.ctrl2;
/* ================= controles ================= */
const keys = {}, J = { id: null, x: 0, y: 0, mx: 0, my: 0 }, joyz = $('joyz'), joy = $('joy'), knob = $('knob');
const HOLD = { A: null, B: null, F: null, R: null, P: null }; let press = [], rels = [];
function bDown(k) { audio(); if (k === 'A' && S && S.cab && S.cab.team === 0 && !S.cab.forte) { S.cab.forte = true; setMsg('Vai cabecear forte!', .6); } if ('CEVHD'.includes(k)) { press.push(k); return; } if (HOLD[k]) return; HOLD[k] = { t0: performance.now(), own: !!(S && S.ctrl && (S.b.o === S.ctrl || (!S.b.o && S.b.want === S.ctrl && S.ctrl.recv > 0))) }; if (k !== 'R' && k !== 'P') press.push(k); }
function bUp(k) {
 if ('CEVHD'.includes(k)) return; const h = HOLD[k]; if (!h) return; HOLD[k] = null; const t = (performance.now() - h.t0) / 1000;
 if (k === 'R') { if (t < .22 && S && S.b.o && S.b.o === S.ctrl) press.push('C'); return; } // toque rápido no CORRER = drible
 if (k === 'P') return;
 rels.push({ k, t, own: h.own });
}
// cada botão tem uma ação no ataque e outra na defesa
const BMAP = { b1: { a: 'F', d: 'P' }, b2: { a: 'A', d: 'C' }, b3: { a: 'B', d: 'B' }, b4: { a: 'C', d: 'C' }, s1: { a: 'E', d: 'E' }, s2: { a: 'V', d: 'V' }, s3: { a: 'H', d: 'H' } };
const modoAtk = () => !!(S && S.ctrl && ((S.cab && S.cab.team === 0) || S.b.o === S.ctrl || (!S.b.o && S.b.want === S.ctrl && S.ctrl.recv > 0)));
joyz.addEventListener('pointerdown', e => { if (J.id !== null) return; J.id = e.pointerId; const r = joyz.getBoundingClientRect(); if (ctlOpt().jm === 'fixo') { const c = $('jh').getBoundingClientRect(); J.x = c.left + c.width / 2; J.y = c.top + c.height / 2; } else { J.x = e.clientX; J.y = e.clientY; } joy.style.display = 'block'; joy.style.left = (J.x - r.left) + 'px'; joy.style.top = (J.y - r.top) + 'px'; knob.style.transform = ''; $('jh').style.display = 'none'; try { joyz.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
joyz.addEventListener('pointermove', e => { if (e.pointerId !== J.id) return; let dx = e.clientX - J.x, dy = e.clientY - J.y; const d = hyp(dx, dy), R0 = 55 * ctlOpt().sz; if (d > R0) { dx *= R0 / d; dy *= R0 / d; } J.mx = dx / R0; J.my = dy / R0; knob.style.transform = `translate(${dx}px,${dy}px)`; });
const jEnd = e => { if (e.pointerId !== J.id) return; J.id = null; J.mx = J.my = 0; joy.style.display = 'none'; knob.style.transform = ''; if (ctlOpt().jm === 'fixo') $('jh').style.display = ''; };
{ const z = $('swz'); let g = null;
 z.addEventListener('pointerdown', e => { g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; try { z.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
 const fim = e => { if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y, d = hyp(dx, dy), dt = performance.now() - g.t; g = null;
  if (d < 45 || dt > 500 || !S || !run || paused || !modoAtk()) return; audio(); const k = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'C' : 'H') : 'D'; press.push(k); };
 z.addEventListener('pointerup', fim); z.addEventListener('pointercancel', () => { g = null; }); }
joyz.addEventListener('pointerup', jEnd); joyz.addEventListener('pointercancel', jEnd);
for (const id in BMAP) { const b = $(id); let k = null; const up = () => { b.classList.remove('on'); if (k) bUp(k); k = null; }; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); k = BMAP[id][modoAtk() ? 'a' : 'd']; bDown(k); }); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); }
const KA = ['Space', 'KeyJ'], KB = ['KeyX', 'KeyK'], KC = ['KeyC', 'KeyL'], KF = ['KeyV', 'KeyU'], KR = ['ShiftLeft', 'ShiftRight'], KSK = { KeyQ: 'E', KeyE: 'V', KeyR: 'H', KeyF: 'D' };
addEventListener('keydown', e => { keys[e.code] = true; if (!S || !run || e.repeat) return; if (KA.includes(e.code)) { bDown('A'); e.preventDefault(); } if (KB.includes(e.code)) bDown('B'); if (KC.includes(e.code)) bDown('C'); if (KF.includes(e.code)) bDown(modoAtk() ? 'F' : 'P'); if (KR.includes(e.code)) bDown('R'); if (KSK[e.code]) bDown(KSK[e.code]); if (e.code === 'KeyP' || e.code === 'Escape') pauseGame(); });
addEventListener('keyup', e => { keys[e.code] = false; if (KA.includes(e.code)) bUp('A'); if (KB.includes(e.code)) bUp('B'); if (KF.includes(e.code)) { bUp('F'); bUp('P'); } if (KR.includes(e.code)) bUp('R'); });
addEventListener('contextmenu', e => e.preventDefault());
/* lado do gol escolhido no pênalti (em coordenada do campo: -1 em cima, 1 embaixo). Na câmera de trás do batedor, quem manda é o joystick para os lados */
function penLat(v, remoto) { const pc = remoto ? !!NET.rin.pc : penCamOn(); if (!pc || !S.penC) return v.y; const u = Math.sign(S.penC.gx - S.penC.bx) || 1; return (remoto ? -v.x : v.x) * u; }
function inputVec() { if (GV) return GV; const r = rawVec(); return !NET.guest && !penCamOn() && VF() ? { x: -r.x, y: -r.y } : r; }
function rawVec() { if (J.id !== null) return { x: J.mx, y: J.my }; const k = c => keys[c] ? 1 : 0; return { x: cl(k('ArrowRight') + k('KeyD') - k('ArrowLeft') - k('KeyA'), -1, 1), y: cl(k('ArrowDown') + k('KeyS') - k('ArrowUp') - k('KeyW'), -1, 1) }; }
const powOf = t => cl((t - TAP) / .9, .05, 1);

/* ================= visual do jogador (editor) ================= */
const PELES = ['#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#a0612d', '#8d5524', '#5c3a1e'];
const CORES_CAB = ['#1b1b1b', '#3b2414', '#6b3e1f', '#a0522d', '#d9a441', '#f3d36b', '#c0392b', '#e8e8e8', '#2f6bff', '#ff4fa3', '#3ccf5a'];
const CABELOS = [['curto', 'Curto'], ['raspado', 'Raspado'], ['cacheado', 'Cacheado'], ['coque', 'Coque'], ['faixa', 'Faixa'], ['careca', 'Careca'], ['moicano', 'Moicano'], ['black', 'Black power'], ['longo', 'Comprido'], ['topete', 'Topete']];
const OLHOS = [['normal', 'Normal'], ['grande', 'Grandão'], ['feliz', 'Feliz'], ['bravo', 'Bravo']];
const BOCAS = [['sorriso', 'Sorriso'], ['dentes', 'Dentes'], ['serio', 'Sério'], ['o', 'Uau']];
const BARBAS = [['nada', 'Sem'], ['bigode', 'Bigode'], ['cavanhaque', 'Cavanhaque'], ['cheia', 'Cheia']];
const hstr = t => { let h = 2166136261; for (const ch of String(t)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
// visual padrão de cada jogador: sempre o mesmo para o mesmo time e posição
function lookPadrao(chave) {
 let h = hstr(chave); const pk = a => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; return a[h % a.length]; };
 const cab = pk(['curto', 'curto', 'raspado', 'raspado', 'cacheado', 'coque', 'faixa', 'careca', 'moicano', 'black', 'longo', 'topete']);
 return { pele: pk(PELES), cab, cc: pk(['#1b1b1b', '#1b1b1b', '#3b2414', '#3b2414', '#6b3e1f', '#a0522d', '#d9a441', '#f3d36b']), olho: pk(['normal', 'normal', 'normal', 'grande', 'feliz', 'bravo']), boca: pk(['sorriso', 'sorriso', 'serio', 'dentes']), barba: pk(['nada', 'nada', 'nada', 'nada', 'bigode', 'cavanhaque', 'cheia']) };
}
const lookSorteio = () => lookPadrao(Math.random());
// desenha o rosto (para o editor, o menu, os cards e a escalação): retrato pintado com luz e sombra
function corMix(h, f, alvo) { // f<1 escurece, f>1 clareia; alvo opcional mistura com outra cor
 const p = x => { x = x.replace('#', ''); if (x.length === 3) x = x.replace(/./g, c => c + c); return [0, 2, 4].map(i => parseInt(x.substr(i, 2), 16)); };
 let [r, g, b] = p(h);
 if (alvo) { const [r2, g2, b2] = p(alvo); r = r + (r2 - r) * f; g = g + (g2 - g) * f; b = b + (b2 - b) * f; }
 else if (f < 1) { r *= f; g *= f; b *= f; } else { r += (255 - r) * (f - 1); g += (255 - g) * (f - 1); b += (255 - b) * (f - 1); }
 return `rgb(${r | 0},${g | 0},${b | 0})`;
}
function desenhaRosto(g, L, S0) {
 const u = S0 / 100, cab = L.cab, cc = L.cc, pele = L.pele; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.scale(u, u);
 let sd0 = hstr(JSON.stringify(L)); const rr = () => (sd0 = Math.imul(sd0 ^ (sd0 >>> 15), 2246822507) >>> 0) / 4294967296;
 const el = (x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); };
 const cabeca = () => { g.beginPath(); g.moveTo(50, 17); g.bezierCurveTo(67.5, 17, 76.5, 30, 76, 49); g.bezierCurveTo(75.5, 65, 70, 77, 61, 84.5); g.quadraticCurveTo(50, 92, 39, 84.5); g.bezierCurveTo(30, 77, 24.5, 65, 24, 49); g.bezierCurveTo(23.5, 30, 32.5, 17, 50, 17); g.closePath(); };
 const capa = (yh = 33) => { g.beginPath(); g.moveTo(22.8, 52); g.bezierCurveTo(21, 26, 33, 12.5, 50, 12.5); g.bezierCurveTo(67, 12.5, 79, 26, 77.2, 52); g.quadraticCurveTo(75, 40, 70, 36); g.quadraticCurveTo(61, yh - 3, 50, yh); g.quadraticCurveTo(39, yh - 3, 30, 36); g.quadraticCurveTo(25, 40, 22.8, 52); g.closePath(); };
 const fios = (n, alfa, larg) => { // textura de fios de cabelo dentro do caminho atual
  g.save(); g.clip(); for (let i = 0; i < n; i++) { const x = 18 + rr() * 64, y = 8 + rr() * 50, a = (x - 50) / 40; g.strokeStyle = rr() < .5 ? corMix(cc, 1.35) : corMix(cc, .55); g.globalAlpha = alfa; g.lineWidth = larg; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + a * 4, y + 3, x + a * 7, y + 7); g.stroke(); } g.restore(); g.globalAlpha = 1; };
 const pinta = (fill, n = 70, alfa = .35, larg = .7) => { const gr = g.createLinearGradient(0, 10, 0, 55); gr.addColorStop(0, corMix(cc, 1.18)); gr.addColorStop(1, corMix(cc, .7)); g.fillStyle = gr; g.fill(); fios(n, alfa, larg); };
 // atrás da cabeça
 if (cab === 'black') { g.beginPath(); g.ellipse(50, 38, 36, 29, 0, 0, 7); const gr = g.createRadialGradient(44, 28, 4, 50, 38, 38); gr.addColorStop(0, corMix(cc, 1.25)); gr.addColorStop(1, corMix(cc, .6)); g.fillStyle = gr; g.fill(); g.save(); g.clip(); for (let i = 0; i < 300; i++) { g.globalAlpha = .45; el(14 + rr() * 72, 9 + rr() * 58, .9, .9, rr() < .7 ? corMix(cc, .5) : corMix(cc, 1.2)); } g.globalAlpha = 1; g.restore(); }
 if (cab === 'longo') { g.beginPath(); g.moveTo(21, 40); g.bezierCurveTo(16, 70, 18, 92, 26, 100); g.lineTo(74, 100); g.bezierCurveTo(82, 92, 84, 70, 79, 40); g.closePath(); pinta(null, 90, .3, .8); }
 if (cab === 'coque') { g.beginPath(); g.ellipse(50, 11, 10, 8.5, 0, 0, 7); pinta(null, 25); }
 // pescoço com sombra embaixo do queixo
 { g.beginPath(); g.moveTo(39.5, 78); g.quadraticCurveTo(39, 92, 33, 100); g.lineTo(67, 100); g.quadraticCurveTo(61, 92, 60.5, 78); g.closePath(); const gr = g.createLinearGradient(0, 80, 0, 100); gr.addColorStop(0, corMix(pele, .58)); gr.addColorStop(.45, corMix(pele, .86)); gr.addColorStop(1, corMix(pele, .8)); g.fillStyle = gr; g.fill(); }
 // ombros com a camisa (nos cards)
 if (L.cam) { g.beginPath(); g.moveTo(2, 100); g.bezierCurveTo(6, 94, 20, 91, 37, 90.5); g.lineTo(63, 90.5); g.bezierCurveTo(80, 91, 94, 94, 98, 100); g.closePath(); const gr = g.createLinearGradient(0, 84, 0, 100); gr.addColorStop(0, corMix(L.cam, 1.12)); gr.addColorStop(1, corMix(L.cam, .72)); g.fillStyle = gr; g.fill();
  g.fillStyle = corMix(pele, .8); g.beginPath(); g.moveTo(39.5, 90.5); g.lineTo(50, 98); g.lineTo(60.5, 90.5); g.closePath(); g.fill(); g.strokeStyle = L.gola || corMix(L.cam, .55); g.lineWidth = 2; g.beginPath(); g.moveTo(38.5, 90.5); g.lineTo(50, 98.6); g.lineTo(61.5, 90.5); g.stroke(); }
 // orelhas
 for (const sd of [-1, 1]) { const x = 50 + sd * 26; el(x, 54, 4.6, 7.4, corMix(pele, .88), sd * .12); el(x + sd * .6, 54, 2.4, 4.6, corMix(pele, .68), sd * .12); el(x + sd * .2, 53, 1.2, 3, corMix(pele, .95), sd * .12); }
 // cabeça com luz vindo de cima-esquerda
 cabeca(); { const gr = g.createRadialGradient(43, 40, 4, 50, 52, 42); gr.addColorStop(0, corMix(pele, 1.1)); gr.addColorStop(.55, pele); gr.addColorStop(1, corMix(pele, .74)); g.fillStyle = gr; g.fill(); }
 g.save(); cabeca(); g.clip();
 // sombras: maçã do rosto, mandíbula e têmporas
 for (const sd of [-1, 1]) { const gr = g.createRadialGradient(50 + sd * 22, 68, 1, 50 + sd * 22, 68, 16); gr.addColorStop(0, 'rgba(60,25,10,.22)'); gr.addColorStop(1, 'rgba(60,25,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, 100, 100); }
 { const gr = g.createRadialGradient(50, 64, 2, 50, 64, 14); gr.addColorStop(0, 'rgba(255,230,210,.10)'); gr.addColorStop(1, 'rgba(255,230,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 100, 100); }
 for (const sd of [-1, 1]) { const gr = g.createRadialGradient(50 + sd * 11, 61, 1, 50 + sd * 11, 61, 9); gr.addColorStop(0, 'rgba(255,120,100,.10)'); gr.addColorStop(1, 'rgba(255,120,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 100, 100); } // corado
 // barba (pontinhos de pelo, mais real que uma mancha)
 const bc = cab === 'careca' || cab === 'raspado' && cc === '#e8e8e8' ? '#2a1a10' : cc;
 const pelos = (area, n, alfa, r) => { for (let i = 0; i < n; i++) { const x = 24 + rr() * 52, y = 55 + rr() * 37; if (!area(x, y)) continue; g.globalAlpha = alfa * (.5 + rr() * .5); el(x, y, r, r * 1.4, bc, rr()); } g.globalAlpha = 1; };
 const bigode = (x, y) => y > 66.5 && y < 70.5 && Math.abs(x - 50) < 8.5 - (y - 66.5) * .3;
 const queixo = (x, y) => y > 75 && Math.abs(x - 50) < 8.5 && !(y < 79 && Math.abs(x - 50) < 6.5);
 const cheia = (x, y) => (y > 58 + Math.abs(x - 50) * .02 && Math.abs(x - 50) > 18 - (y - 58) * .5) || y > 75 || bigode(x, y);
 const bigF = () => { g.beginPath(); g.moveTo(41.5, 70.2); g.quadraticCurveTo(44, 66, 50, 67); g.quadraticCurveTo(56, 66, 58.5, 70.2); g.quadraticCurveTo(54, 68.6, 50, 69); g.quadraticCurveTo(46, 68.6, 41.5, 70.2); g.fill(); };
 const queF = () => { g.beginPath(); g.moveTo(43, 78); g.quadraticCurveTo(50, 81, 57, 78); g.quadraticCurveTo(57, 87, 50, 89); g.quadraticCurveTo(43, 87, 43, 78); g.fill(); };
 if (L.barba === 'cheia') { g.globalAlpha = .7; g.fillStyle = bc; g.beginPath(); g.moveTo(25, 56); g.bezierCurveTo(27, 76, 38, 90, 50, 91); g.bezierCurveTo(62, 90, 73, 76, 75, 56); g.quadraticCurveTo(72, 66, 64, 71); g.quadraticCurveTo(50, 64, 36, 71); g.quadraticCurveTo(28, 66, 25, 56); g.fill(); g.globalAlpha = 1; g.globalAlpha = .35; bigF(); g.globalAlpha = 1; pelos(cheia, 900, .3, .4); }
 if (L.barba === 'cavanhaque') { g.fillStyle = bc; g.globalAlpha = .78; bigF(); queF(); g.globalAlpha = 1; pelos(queixo, 500, .25, .35); }
 if (L.barba === 'bigode') { g.fillStyle = bc; g.globalAlpha = .85; bigF(); g.globalAlpha = 1; }
 g.restore();
 // olhos
 const feliz = L.olho === 'feliz', brava = L.olho === 'bravo', esc = L.olho === 'grande' ? 1.12 : 1, ab = feliz ? .62 : 1, iris = L.oc || '#5a3a22';
 for (const sd of [-1, 1]) {
  const x = 50 + sd * 11.2, y = 52.5, w = 6 * esc, hS = 3.9 * esc * ab, hI = 2.9 * esc * ab;
  { const gr = g.createRadialGradient(x, y - 2, 1, x, y - 1, 9); gr.addColorStop(0, 'rgba(70,30,15,.20)'); gr.addColorStop(1, 'rgba(70,30,15,0)'); g.fillStyle = gr; g.fillRect(x - 10, y - 10, 20, 18); } // olheira
  const olho = () => { g.beginPath(); g.moveTo(x - w, y + .3); g.quadraticCurveTo(x - sd * 1, y - hS * 1.6, x + w, y - .4 * sd * sd); g.quadraticCurveTo(x + sd * .5, y + hI * 1.4, x - w, y + .3); g.closePath(); };
  olho(); g.fillStyle = '#efe9e1'; g.fill(); g.save(); g.clip();
  { const gr = g.createRadialGradient(x, y, .3, x, y, 2.9 * esc); gr.addColorStop(0, corMix(iris, 1.35)); gr.addColorStop(.7, iris); gr.addColorStop(1, corMix(iris, .45)); g.fillStyle = gr; g.beginPath(); g.arc(x - sd * .2, y + .1, 2.9 * esc, 0, 7); g.fill(); }
  el(x - sd * .2, y + .1, 1.25 * esc, 1.25 * esc, '#0d0806'); el(x - sd * .2 - .9, y - .9, .7, .7, 'rgba(255,255,255,.9)');
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x - w, y - 6, w * 2, 3.6 + (1 - ab) * 2); // sombra da pálpebra
  g.restore();
  g.strokeStyle = corMix(pele, .35); g.lineWidth = 1.15; olho(); g.stroke(); // contorno
  g.strokeStyle = corMix(pele, .25); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - w, y + .3); g.quadraticCurveTo(x - sd * 1, y - hS * 1.6, x + w, y - .4); g.stroke(); // cílios
  g.strokeStyle = corMix(pele, .72); g.lineWidth = .7; g.beginPath(); g.moveTo(x - w * .8, y - hS - 1.6); g.quadraticCurveTo(x, y - hS * 1.9 - 1.6, x + w * .85, y - hS - 1.2); g.stroke(); // dobra
  if (feliz) { g.strokeStyle = corMix(pele, .7); g.lineWidth = .7; g.beginPath(); g.moveTo(x - w * .7, y + hI + 1.6); g.quadraticCurveTo(x, y + hI + 2.6, x + w * .7, y + hI + 1.6); g.stroke(); }
 }
 // sobrancelhas (grossas por dentro, finas por fora)
 const sc = cab === 'careca' ? '#2a1a10' : corMix(cc, cc === '#e8e8e8' ? .75 : .85);
 for (const sd of [-1, 1]) {
  const xi = 50 + sd * 4.2, xo = 50 + sd * 18, yi = brava ? 46.3 : 44.2, yo = brava ? 42.6 : 44.4, ym = brava ? 42.8 : 41.2;
  g.fillStyle = sc; g.beginPath(); g.moveTo(xi, yi + 1.6); g.quadraticCurveTo((xi + xo) / 2, ym - .3, xo, yo); g.quadraticCurveTo((xi + xo) / 2, ym + 1.6, xi, yi + 2.4 + 1.2); g.closePath(); g.fill();
 }
 // nariz
 { const gr = g.createLinearGradient(44, 0, 50, 0); gr.addColorStop(0, 'rgba(60,25,10,.28)'); gr.addColorStop(1, 'rgba(60,25,10,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(47.5, 52); g.quadraticCurveTo(45.2, 60, 44.5, 64); g.lineTo(49, 64); g.lineTo(49.3, 52); g.fill(); }
 el(50.5, 62.2, 2.6, 2.2, corMix(pele, 1.12)); // ponta
 g.strokeStyle = corMix(pele, .62); g.lineWidth = .9;
 for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(50 + sd * 3.4, 61.4); g.quadraticCurveTo(50 + sd * 5.6, 63.4, 50 + sd * 3.6, 65.2); g.stroke(); el(50 + sd * 2.1, 65.1, 1.35, .75, corMix(pele, .38), sd * .35); }
 el(50, 66.9, 3, .9, 'rgba(70,30,15,.15)'); // sombra sob o nariz
 // boca
 const lab = corMix(pele, .42, '#9c3d3d'), labE = corMix(pele, .6, '#7a2626'), my = 72.6, sor = L.boca === 'sorriso' || L.boca === 'dentes' ? 1.4 : 0;
 { const gr = g.createRadialGradient(50, my + 5.5, .5, 50, my + 5.5, 6); gr.addColorStop(0, 'rgba(60,25,10,.18)'); gr.addColorStop(1, 'rgba(60,25,10,0)'); g.fillStyle = gr; g.fillRect(40, my + 1, 20, 10); }
 if (L.boca === 'o') { el(50, my + .4, 3.4, 3.8, labE); el(50, my + .8, 2.2, 2.6, '#2a0f0f'); }
 else {
  const xe = 43.2, xd = 56.8, ye = my - sor;
  if (L.boca === 'dentes') { g.fillStyle = '#2a0f0f'; g.beginPath(); g.moveTo(xe, ye); g.quadraticCurveTo(50, my + 6.5, xd, ye); g.quadraticCurveTo(50, my + 1, xe, ye); g.fill(); g.fillStyle = '#f3efe6'; g.beginPath(); g.moveTo(xe + 2, ye + .6); g.quadraticCurveTo(50, my + 3.4, xd - 2, ye + .6); g.quadraticCurveTo(50, my + 1.2, xe + 2, ye + .6); g.fill(); }
  g.fillStyle = labE; g.beginPath(); g.moveTo(xe, ye); g.quadraticCurveTo(46.5, my - 2.8, 50, my - 1.8); g.quadraticCurveTo(53.5, my - 2.8, xd, ye); g.quadraticCurveTo(50, my + .4 + sor * .6, xe, ye); g.fill(); // lábio de cima
  g.fillStyle = lab; g.beginPath(); g.moveTo(xe + .8, ye + .3); g.quadraticCurveTo(50, my + (L.boca === 'dentes' ? 7.4 : 4.6) - sor * .3, xd - .8, ye + .3); g.quadraticCurveTo(50, my + (L.boca === 'dentes' ? 3.6 : 1.1) + sor * .6, xe + .8, ye + .3); g.fill(); // lábio de baixo
  el(50, my + (L.boca === 'dentes' ? 5.6 : 2.6), 2.2, .7, 'rgba(255,255,255,.18)'); // brilho
  g.strokeStyle = corMix(pele, .3, '#3a1010'); g.lineWidth = .8; g.beginPath(); g.moveTo(xe, ye); g.quadraticCurveTo(50, my + .5 + sor * .7, xd, ye); g.stroke();
  if (sor) for (const sd of [-1, 1]) { g.strokeStyle = 'rgba(70,30,15,.25)'; g.lineWidth = .7; g.beginPath(); g.moveTo(50 + sd * 8.4, my - 6); g.quadraticCurveTo(50 + sd * 9.8, my - 1, 50 + sd * 7.4, my + 1.6); g.stroke(); }
 }
 // cabelo por cima
 if (cab === 'curto' || cab === 'faixa' || cab === 'longo' || cab === 'topete' || cab === 'coque') { capa(30.5); pinta(); }
 if (cab === 'raspado') { capa(31); g.save(); g.clip(); g.globalAlpha = .4; g.fillStyle = cc; g.fillRect(0, 0, 100, 60); g.globalAlpha = 1; for (let i = 0; i < 900; i++) el(20 + rr() * 60, 10 + rr() * 45, .35, .35, corMix(cc, .7)); g.restore(); }
 if (cab === 'cacheado') { capa(30); pinta(null, 0); g.save(); capa(30); g.clip(); g.globalAlpha = .35; for (let i = 0; i < 120; i++) { const x = 20 + rr() * 60, y = 10 + rr() * 42; g.strokeStyle = rr() < .5 ? corMix(cc, 1.3) : corMix(cc, .55); g.lineWidth = .7; g.beginPath(); g.arc(x, y, 1.4 + rr(), rr() * 6, rr() * 6 + 3.5); g.stroke(); } g.globalAlpha = 1; g.restore();
  for (let i = 0; i < 13; i++) { const a = Math.PI * (1.04 + i * .07); el(50 + Math.cos(a) * 28, 44 + Math.sin(a) * 28, 4.2, 4.2, corMix(cc, .85 + rr() * .3)); } }
 if (cab === 'black') { capa(29); g.fillStyle = corMix(cc, .8); g.fill(); }
 if (cab === 'moicano') { capa(31); g.save(); g.clip(); g.globalAlpha = .3; g.fillStyle = cc; g.fillRect(0, 0, 100, 60); g.restore(); g.globalAlpha = 1; g.beginPath(); g.moveTo(43, 34); g.quadraticCurveTo(42, 8, 50, 3); g.quadraticCurveTo(58, 8, 57, 34); g.closePath(); pinta(null, 40); }
 if (cab === 'topete') { g.beginPath(); g.moveTo(30, 34); g.bezierCurveTo(30, 12, 50, 6, 66, 14); g.bezierCurveTo(60, 18, 58, 24, 62, 32); g.quadraticCurveTo(48, 26, 30, 34); g.closePath(); pinta(null, 40); }
 if (cab === 'faixa') { g.fillStyle = '#e8e8e8'; g.beginPath(); g.moveTo(23.5, 38); g.quadraticCurveTo(50, 27, 76.5, 38); g.lineTo(76.8, 43); g.quadraticCurveTo(50, 32, 23.2, 43); g.closePath(); g.fill(); }
 if (cab === 'careca') { const gr = g.createRadialGradient(42, 24, 1, 42, 24, 10); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(28, 12, 30, 24); }
 g.restore();
}
const ROSTO_C = {};
/* ================= corpo humano realista (modelo 3D com esqueleto) =================
   O modelo (Quaternius, CC0) vem em corpo3d.js. As animações continuam sendo as do jogo: o "boneco guia" invisível
   (pernas, joelhos, braços e cotovelos) é calculado como antes e a pose dele é copiada para os ossos do modelo. */
const CORPO = { ok: false, ESC: 29.6, todos: [] };
function modeloPrep(D, base) { // monta geometrias, esqueleto de repouso e texturas de um modelo
 const T = THREE, raw = atob(D.bin), buf = new ArrayBuffer(raw.length), u8 = new Uint8Array(buf);
 for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
 const tl = new T.TextureLoader(), tx = (u, srgb) => { const t = tl.load(u); if (srgb) t.colorSpace = T.SRGBColorSpace; t.flipY = false; return t; };
 const tex = {}; for (const k in D.tex) tex[k] = tx(D.tex[k], k !== 'normal');
 const lista = base ? [['base', D]] : Object.entries(D.mods);
 const R = {};
 for (const [nome, md] of lista) {
  const geo = {}, f32 = (o, n, q) => { const a = new Int16Array(buf, o, n), r = new Float32Array(n); for (let i = 0; i < n; i++) r[i] = a[i] / q; return r; };
  for (const k in md.meshes) {
   const m = md.meshes[k], g = new T.BufferGeometry();
   const pos = new T.BufferAttribute(m.pq ? f32(m.pos, m.nv * 3, m.pq) : new Float32Array(buf, m.pos, m.nv * 3), 3);
   g.setAttribute('position', pos);
   g.setAttribute('normal', new T.BufferAttribute(new Int8Array(buf, m.nor, m.nv * 3), 3, true));
   g.setAttribute('uv', m.uq ? new T.BufferAttribute(new Uint16Array(buf, m.uv, m.nv * 2), 2, true) : new T.BufferAttribute(new Float32Array(buf, m.uv, m.nv * 2), 2));
   g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(buf, m.jo, m.nv * 4), 4));
   g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(buf, m.we, m.nv * 4), 4, true));
   // kp: posição equivalente no modelo base (o uniforme é pintado por ela)
   if (k === 'corpo') g.setAttribute('kp', m.kp != null ? new T.BufferAttribute(f32(m.kp, m.nv * 3, m.pq), 3) : pos);
   g.setIndex(new T.BufferAttribute(new Uint16Array(buf, m.idx, m.ni), 1));
   g.computeBoundingSphere(); geo[k] = g;
  }
  const bonesD = md.bones, ibm = new Float32Array(buf, md.ibm, bonesD.length * 16), inv = bonesD.map((_, i) => new T.Matrix4().fromArray(ibm, i * 16));
  const W = []; bonesD.forEach((b, i) => { const q = new T.Quaternion(...b.r); W[i] = b.p < 0 ? q : W[b.p].clone().multiply(q); });
  const idx = n => bonesD.findIndex(b => b.n === n), B = {};
  for (const n of ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r', 'clavicle_l', 'clavicle_r', 'upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'hand_l', 'hand_r']) B[n] = idx(n);
  // braço caído ao lado do corpo: gira a pose em T para baixo (no gordinho o braço fica um pouco mais aberto)
  const qa = nome === 'gordo' ? 1.2 : 1.36, QD = { l: new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -qa), r: new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), qa) };
  R[nome] = { nome, base, bones: bonesD, geo, inv, W, B, QD, h: md.h || 1.81, hh: md.hh || 1.6, hip: md.hip || .971,
   tex: base ? tex : { pele: tex[md.pele], olho: tex.olho, sobr: tex.sobr, cilios: tex.cilios, cab_curto: tex.cab_curto, cab_raspado: tex.cab_raspado, cab_afro: tex.cab_afro },
   ref: base ? PELE_REF : D.peleRef[md.pele] };
 }
 return { R, tex };
}
function corpoPrep() {
 if (CORPO.ok || CORPO.falhou || !window.ITA_CORPO) return CORPO.ok;
 try {
  const b = modeloPrep(window.ITA_CORPO, true), M = b.R.base;
  CORPO.mod = { base: M }; CORPO.txs = Object.values(b.tex);
  Object.assign(CORPO, { geo: M.geo, inv: M.inv, W: M.W, B: M.B, QD: M.QD, tex: M.tex, ok: true });
  if (window.ITA_CORPO_MH) { try { const x = modeloPrep(window.ITA_CORPO_MH, false); Object.assign(CORPO.mod, x.R); CORPO.txs.push(...Object.values(x.tex)); } catch (e) { console.warn('corpos extras', e); } }
 } catch (e) { CORPO.falhou = true; console.warn('corpo 3D', e); }
 return CORPO.ok;
}
// qual modelo de corpo o jogador usa: o base (com os 4 tipos físicos) ou um dos corpos extras
function modeloDe(L) {
 const md = CORPO.mod || {}; if (L.md) return md[L.md] || md.base; if (CORPO.forca && md.baixo) return md[CORPO.forca[(L.olho || '').length % CORPO.forca.length]] || md.base;
 if (!md.baixo || (L.barba && L.barba !== 'nada') || L.cab === 'longo') return md.base;
 let h = 3; for (const ch of [L.pele, L.cab, L.cc, L.olho, L.boca, L.alt, L.bt, 'md'].join('#')) h = Math.imul(h ^ ch.charCodeAt(0), 0x2c1b3c6d) >>> 0; h = (h ^ h >>> 15) >>> 0;
 const r = h % 100;
 if (L.alt) return L.alt >= 191 && r < 45 ? md.alto : L.alt <= 171 && r < 45 ? md.baixo : md.base;
 return r < 8 ? md.baixo : r < 16 ? md.alto : r < 21 ? md.veterano : md.base;
}
// cor de referência da textura de pele clara: as outras peles são essa textura multiplicada
const PELE_REF = [233, 186, 156];
function corPele(hex, ref) { const R = ref || PELE_REF, c = new THREE.Color(hex); c.r = Math.min(1.3, c.r * 255 / R[0]); c.g = Math.min(1.3, c.g * 255 / R[1]); c.b = Math.min(1.3, c.b * 255 / R[2]); return c; }
/* uniforme pintado no corpo pela posição de cada ponto na pose de repouso (metros, pés em 0, de frente para +Z) */
/* tipo físico: magro, normal, atlético ou forte (tronco, braços/pernas, barriga, músculo aparente).
   Sai do visual do jogador, então o card e o campo mostram o mesmo corpo. */
const BIOTIPOS = [[.76, .72, 0, .15], [.87, .84, 0, .45], [.95, .94, 0, .8], [1.07, 1.06, .8, .9]];
function biotipo(L) { if (L.bt != null && BIOTIPOS[L.bt]) return BIOTIPOS[L.bt]; let h = 99; for (const ch of [L.pele, L.cab, L.cc, L.barba, L.olho, L.boca].join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 0x5bd1e995) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2d) >>> 0; h = (h ^ h >>> 13) >>> 0; return BIOTIPOS[h % 4]; }
// pernas (1 = normal, menor = mais curtas) e cabeça; sai do visual, então card e campo batem
function proporcao(L) { if (L.pr) return L.pr; let h = 7; for (const ch of [L.pele, L.cab, L.cc, L.barba, L.olho, L.boca, L.alt, L.bt].join('/')) h = Math.imul(h ^ ch.charCodeAt(0), 0x45d9f3b) >>> 0; h = (h ^ h >>> 16) >>> 0; return { pe: [1, 1, 1, .93, .87][h % 5], cab: [1, .95, 1.05][(h >>> 5) % 3] }; }
function matUniforme(o, M) {
 M = M || CORPO.mod.base; const T = THREE, m = new T.MeshStandardMaterial({ map: M.tex.pele, normalMap: M.tex.normal || null, roughness: .62, metalness: 0, color: corPele(o.skin || '#c68642', M.ref) });
 const bt = M.base ? biotipo(o.look || {}) : [1, 1, 0, .4]; m.normalScale.setScalar(bt[3]);
 const U = { kB: { value: new T.Vector3(bt[0], bt[1], bt[2]) }, kShirt: { value: o.tex }, kSleeve: { value: new T.Color(o.sleeve || '#ffffff') }, kShorts: { value: new T.Color(o.shorts || '#ffffff') }, kSock: { value: new T.Color(o.sock || '#ffffff') }, kBoot: { value: new T.Color(o.boot || '#111111') }, kGlove: { value: new T.Color(o.glove || '#000000') }, kGl: { value: o.glove ? 1 : 0 }, kLin: { value: o.tex && o.tex.colorSpace === T.SRGBColorSpace ? 1 : 0 }, kCol: { value: new T.Color(o.collar || o.sleeve || '#ffffff') } };
 m.onBeforeCompile = sh => {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = 'varying vec3 vKP;\nuniform vec3 kB;\nattribute vec3 kp;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 vKP = kp;
 { vec3 p = position; float ax = abs(p.x), sg = sign(p.x);
   float fy = smoothstep(0.85, 0.98, p.y) * (ax < 0.11 ? 1.0 - smoothstep(1.48, 1.56, p.y) : 1.0);
   if (ax > 0.2 && p.y > 1.25 && p.y < 1.65) { // braço (pose em T): grossura e ombro mais estreito ou largo
     float s = mix(1.0, kB.y, smoothstep(0.2, 0.32, ax)); transformed.y = 1.435 + (p.y - 1.435) * s; transformed.z = -0.065 + (p.z + 0.065) * s;
     transformed.x = p.x - sg * 0.2 * (1.0 - kB.x);
   } else if (p.y < 1.0 && ax < 0.3) { float s = mix(1.0, kB.y, (1.0 - smoothstep(0.88, 1.0, p.y)) * smoothstep(0.09, 0.16, p.y)); float cx = sg * 0.112; transformed.x = cx + (p.x - cx) * s; transformed.z = -0.06 + (p.z + 0.06) * s; }
   if (p.y > 0.85 && p.y < 1.65 && ax <= 0.2) {
     float s = mix(1.0, kB.x, fy); transformed.x *= s; transformed.z = -0.016 + (transformed.z + 0.016) * mix(1.0, kB.x, fy * (ax < 0.11 ? 1.0 : 0.7));
     transformed.z += kB.z * 0.045 * smoothstep(0.0, 0.1, p.z) * max(0.0, 1.0 - abs(p.y - 1.08) / 0.16);
   }
 }`);
  sh.fragmentShader = 'varying vec3 vKP;\nuniform sampler2D kShirt; uniform vec3 kSleeve, kShorts, kSock, kBoot, kGlove, kCol; uniform float kGl, kLin;\n' + sh.fragmentShader
   .replace('#include <map_fragment>', `#include <map_fragment>
 { vec3 p = vKP; float ax = abs(p.x); float kit = 0.0; vec3 kc = vec3(0.0);
   if (p.y < 0.105) { kit = 1.0; kc = kBoot; }
   else if (p.y < 0.50 && ax < 0.25) { kit = 1.0; kc = kSock; }
   else if (p.y > 0.60 && p.y < 1.03 && ax < 0.26) { kit = 1.0; kc = kShorts; }
   else if (p.y >= 1.03 && p.y < 1.60 && ax < 0.235 && !(ax < 0.072 && p.y > 1.49) && !(p.z > 0.0 && ax < 0.045 && p.y > 1.42 + ax * 1.6)) {
     kit = 1.0; vec2 uvk = vec2(atan(p.x, p.z) / 6.2831853 + 0.5, clamp((p.y - 1.03) / 0.47, 0.0, 1.0));
     kc = texture2D(kShirt, vec2(uvk.x, uvk.y)).rgb; if (kLin < 0.5) kc = pow(kc, vec3(2.2));
     if (ax < 0.095 && p.y > 1.47 || p.z > 0.0 && ax < 0.065 && p.y > 1.40 + ax * 1.6) kc = kCol;
   }
   else if (ax >= 0.235 && ax < 0.43 && p.y > 1.30 && p.y < 1.62) { kit = 1.0; kc = ax > 0.41 ? kCol : kSleeve; }
   else if (kGl > 0.5 && ax > 0.66) { kit = 1.0; kc = kGlove; }
   if (kit > 0.5) diffuseColor.rgb = kc;
 }`);
 };
 m.customProgramCacheKey = () => 'uniforme' + (M.tex.normal ? 'n' : '');
 return m;
}
function mkCorpo(o, body) {
 const T = THREE, C = CORPO, LK0 = o.look || {}, M = modeloDe(LK0), D = M, box = new T.Group();
 // corpos extras: altura real do jogador quando conhecida; senão a do próprio corpo, limitada a 1,66–1,95 m
 const k = M.base ? (o.alt || 1) : LK0.alt ? LK0.alt / 100 / M.h : cl(cl(M.h, 1.66, 1.95) * (o.alt || 1), 1.62, 2.02) / M.h;
 box.scale.setScalar(C.ESC * k); box.position.y = -3.3; body.add(box);
 const bones = D.bones.map(b => { const o2 = new T.Bone(); o2.name = b.n; o2.position.set(...b.t); o2.quaternion.set(...b.r); o2.scale.set(...b.s); return o2; });
 D.bones.forEach((b, i) => (b.p < 0 ? box : bones[b.p]).add(bones[i]));
 // proporções: alguns jogadores com pernas mais curtas e cabeça um pouco maior ou menor
 let dy = 0;
 if (M.base) { const pr = proporcao(o.look || {}), id = n => D.bones.findIndex(b => b.n === n), pe = bones[id('pelvis')], ft = bones[id('foot_r')];
   if (pr.pe < 1 && pe && ft) { const v = new T.Vector3(), f0 = ft.getWorldPosition(new T.Vector3()).y;
     for (const sd of ['l', 'r']) { const c = bones[id('calf_' + sd)], f = bones[id('foot_' + sd)]; if (c) c.position.multiplyScalar(pr.pe); if (f) f.position.multiplyScalar(pr.pe); }
     dy = ft.getWorldPosition(new T.Vector3()).y - f0; pe.getWorldPosition(v); v.y -= dy; pe.position.copy(pe.parent.worldToLocal(v)); }
   const hd = bones[id('Head')]; if (hd && pr.cab !== 1) hd.scale.multiplyScalar(pr.cab); }
 const sk = new T.Skeleton(bones, M.inv), LK = o.look || {};
 const malha = (k, mat) => { if (!M.geo[k]) return null; const s = new T.SkinnedMesh(M.geo[k], mat); s.bind(sk, new T.Matrix4()); s.frustumCulled = false; s.castShadow = k === 'corpo'; box.add(s); return s; };
 malha('corpo', matUniforme(o, M));
 const corCab = new T.Color(LK.cc || o.hair || '#1b1b1b'), cab = LK.cab || (o.hs === 1 ? 'raspado' : 'curto');
 if (M.base) {
  malha('olhos', new T.MeshStandardMaterial({ map: M.tex.olho, color: '#8a8a8a', roughness: .55 }));
  const matCab = new T.MeshStandardMaterial({ map: M.tex.cabelo, color: corCab.clone().multiplyScalar(2.2), roughness: .75, side: T.DoubleSide });
  malha('sobr', matCab); malha('cilios', new T.MeshStandardMaterial({ color: '#1a120c', roughness: .8, side: T.DoubleSide }));
  const tipo = cab === 'careca' ? null : cab === 'longo' ? 'cab_longo' : ['raspado', 'black', 'cacheado', 'moicano'].includes(cab) ? 'cab_raspado' : 'cab_curto';
  if (tipo) malha(tipo, matCab); if (tipo === 'cab_longo') malha('cab_curto', matCab);
  if (LK.barba && LK.barba !== 'nada') malha('barba', matCab);
 } else { // corpos do MakeHuman: cabelo, sobrancelha e cílios em cartões com transparência
  const alfa = (map, cor) => new T.MeshStandardMaterial({ map, color: cor, roughness: .8, alphaTest: .45, side: T.DoubleSide });
  malha('olhos', new T.MeshStandardMaterial({ map: M.tex.olho, color: '#c8c8c8', roughness: .4 }));
  malha('sobr', alfa(M.tex.sobr, corCab.clone().multiplyScalar(1.6))); malha('cilios', alfa(M.tex.cilios, new T.Color('#3a2a20')));
  const tipo = cab === 'careca' ? null : ['black', 'cacheado'].includes(cab) ? 'cab_afro' : ['raspado', 'moicano'].includes(cab) ? 'cab_raspado' : 'cab_curto';
  if (tipo) malha(tipo, alfa(M.tex[tipo], corCab.clone().multiplyScalar(2)));
 }
 const r = { box, bones, sk, dy, M, hy: M.hh * C.ESC * k - 3.3 - dy, hipU: M.base ? null : M.hip * C.ESC * k };
 C.todos.push(r); return r;
}
/* copia a pose do boneco guia para os ossos (uma vez por quadro, antes de desenhar) */
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
let _W = null;
function poseOsso(bone, pai, D, filho) { // local = inv(W pai) * D * W filho
 _q1.copy(_W[pai]).invert().multiply(D).multiply(_W[filho]); bone.quaternion.copy(_q1);
}
function corpoSync(m) {
 const c = m.corpo; if (!c) return; const MD = c.M || CORPO.mod.base, B = MD.B, W = MD.W, bo = c.bones, L = m.legs, A = m.arms; _W = W;
 // pernas: legs[0] fica em x negativo = perna direita do modelo
 for (const [i, s] of [[0, 'r'], [1, 'l']]) {
  const lp = L[i]; poseOsso(bo[B['thigh_' + s]], B.pelvis, lp.quaternion, B['thigh_' + s]);
  if (lp.knee) poseOsso(bo[B['calf_' + s]], B['thigh_' + s], lp.knee.quaternion, B['calf_' + s]);
 }
 for (const [i, s] of [[0, 'r'], [1, 'l']]) {
  const ap = A[i], qd = MD.QD[s];
  // braço: D = Rbraço * (gira para baixo)
  _q2.copy(ap.quaternion).multiply(qd); poseOsso(bo[B['upperarm_' + s]], B['clavicle_' + s], _q2, B['upperarm_' + s]);
  if (ap.elbow) { // antebraço: local = inv(W braço) * inv(QD) * Rcotovelo * QD * W antebraço
   _q3.copy(qd).invert().multiply(ap.elbow.quaternion).multiply(qd);
   _q1.copy(W[B['upperarm_' + s]]).invert().multiply(_q3).multiply(W[B['lowerarm_' + s]]); bo[B['lowerarm_' + s]].quaternion.copy(_q1);
  }
 }
 if (m.body.head) { _q2.copy(m.body.head.quaternion); poseOsso(bo[B.Head], B.neck_01, _q2, B.Head); }
}
function corpoSyncTodos() {
 if (!CORPO.ok) return; const L = CORPO.todos;
 if (L.length > 160) CORPO.todos = L.filter(r => r.m && r.m.g.parent);
 for (const r of CORPO.todos) { if (r.m && r.m.g.parent && r.m.g.visible !== false) corpoSync(r.m); }
}

/* retrato do card: foto do mesmo corpo 3D do jogo, de frente, do peito para cima */
const FOTO = { pend: new Map() };
function fotoPronta() {
 if (FOTO.ok) return true; if (!corpoPrep()) return false;
 if (!CORPO.txs.every(t => t.image && t.image.complete && t.image.naturalWidth)) {
  if (!FOTO.esp) { FOTO.esp = setInterval(() => { if (fotoPronta()) { clearInterval(FOTO.esp); fotoTroca(); } }, 120); } return false;
 }
 try {
  const T = THREE, c = document.createElement('canvas'); c.width = c.height = 192;
  const r = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setClearColor(0, 0);
  const sc = new T.Scene(); sc.add(new T.HemisphereLight('#fff6ea', '#3a4a5a', 1.5));
  const l1 = new T.DirectionalLight('#ffffff', 2.8); l1.position.set(25, 45, 80); sc.add(l1);
  const l2 = new T.DirectionalLight('#9fc4ff', .9); l2.position.set(-60, 30, -20); sc.add(l2);
  const cm = new T.PerspectiveCamera(17, 1, 1, 500); cm.position.set(0, 46.5, 62); cm.lookAt(0, 44.6, 0);
  Object.assign(FOTO, { r, sc, cm, c, ok: true });
 } catch (e) { FOTO.falhou = true; }
 return FOTO.ok;
}
function fotoTroca() { // troca os retratos desenhados enquanto o modelo carregava
 setTimeout(() => { try { const c = document.createElement('canvas'); c.width = c.height = 32; fotoCorpo(c.getContext('2d'), lookPadrao('aquece'), 32); } catch (e) {} }, 300); // compila o shader já no início
 const p = FOTO.pend; FOTO.pend = new Map(); for (const k in ROSTO_C) delete ROSTO_C[k];
 document.querySelectorAll('img').forEach(im => { const a = p.get(im.getAttribute('src')); if (a) im.src = rostoURL(a[0], a[1]); });
}
function fotoCorpo(g, L, px) {
 if (FOTO.falhou || !fotoPronta()) return false;
 const T = THREE, body = new T.Group(), cam = L.cam || '#2a6df0', cv = document.createElement('canvas'); cv.width = 64; cv.height = 32;
 const x = cv.getContext('2d'); x.fillStyle = cam; x.fillRect(0, 0, 64, 32);
 const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
 const r = mkCorpo({ tex: tx, skin: L.pele, hair: L.cc, look: L, sleeve: cam, collar: L.gola || '#ffffff', shorts: '#ffffff', sock: cam }, body);
 CORPO.todos.pop(); body.position.y += (1.6 * CORPO.ESC - 3.3) - r.hy;
 const o3 = () => new T.Object3D(), fk = { corpo: r, legs: [o3(), o3()], arms: [o3(), o3()], body: { head: o3() } };
 fk.arms[0].rotation.z = -.12; fk.arms[1].rotation.z = .12; fk.body.head.rotation.x = -.04; corpoSync(fk);
 body.rotation.y = -.18; FOTO.sc.add(body); FOTO.r.render(FOTO.sc, FOTO.cm); FOTO.sc.remove(body);
 g.drawImage(FOTO.c, 0, 0, px, px);
 tx.dispose(); // os materiais não são descartados: descartar faz o three.js recompilar o shader na próxima foto (lento)
 return true;
}
function rostoURL(L, px) {
 if (!L) return ''; px = px || 96; const k = px + JSON.stringify(L); if (ROSTO_C[k]) return ROSTO_C[k];
 const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
 if (fotoCorpo(g, L, px)) return (ROSTO_C[k] = c.toDataURL());
 desenhaRosto(g, L, px); const u = c.toDataURL(); if (!FOTO.falhou) FOTO.pend.set(u, [L, px]); return u;
}
// janela do editor
let ED = null;
function abrirEditor(look, titulo, salvar) {
 audio(); ED = { L: edFixa(Object.assign(lookPadrao('x'), JSON.parse(JSON.stringify(look || {})))), salvar }; $('edT').textContent = titulo || 'Editar jogador'; renderEd(); $('ed').classList.remove('hidden');
}
const ED_ROSTOS = [['base', 'Rosto 1'], ['baixo', 'Rosto 2'], ['alto', 'Rosto 3'], ['veterano', 'Rosto 4']];
const ED_CAB = { base: [['curto', 'Curto'], ['raspado', 'Raspado'], ['longo', 'Comprido'], ['careca', 'Careca']], mh: [['curto', 'Curto'], ['raspado', 'Raspado'], ['black', 'Black power'], ['careca', 'Careca']] };
const ED_BT = [[0, 'Magro'], [1, 'Normal'], [2, 'Atlético'], [3, 'Forte']], ED_CABECA = [[.95, 'Pequena'], [1, 'Normal'], [1.05, 'Grande']], ED_ALT = [[168, '1,68 m'], [176, '1,76 m'], [184, '1,84 m'], [192, '1,92 m']];
const edTemMod = () => !!(CORPO.mod && CORPO.mod.baixo && !FOTO.falhou);
// fixa o que antes saía sorteado das outras escolhas: assim cada botão muda só o que diz
function edFixa(L) {
 const md = CORPO.mod || {};
 if (edTemMod() && !L.md) { const m = modeloDe(L); L.md = Object.keys(md).find(k => md[k] === m) || 'base'; }
 if (L.bt == null || !BIOTIPOS[L.bt]) L.bt = Math.max(0, BIOTIPOS.indexOf(biotipo(L)));
 if (!L.pr) L.pr = Object.assign({}, proporcao(L));
 if (!L.alt) L.alt = 180;
 edCabOk(L); return L;
}
function edCabOk(L) { const mh = L.md && L.md !== 'base'; if (mh && L.cab === 'longo') L.cab = 'curto'; if (mh && L.cab === 'cacheado') L.cab = 'black'; if (!mh && (L.cab === 'black' || L.cab === 'cacheado' || L.cab === 'moicano')) L.cab = 'raspado'; if (['coque', 'faixa', 'topete'].includes(L.cab)) L.cab = 'curto'; if (mh && L.cab === 'moicano') L.cab = 'raspado'; }
function renderEd() {
 const L = ED.L, cv = $('edCv'), g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); if (!fotoCorpo(g, L, cv.width)) desenhaRosto(g, L, cv.width);
 const mod = edTemMod(), base = !mod || !L.md || L.md === 'base';
 const cor = (k, lista) => lista.map(c => `<button class="cor${L[k] === c ? ' on' : ''}" data-k="${k}" data-v="${c}" style="background:${c}" aria-label="cor"></button>`).join('');
 const vira = (k, v) => { const N = Object.assign({}, L, { pr: Object.assign({}, L.pr) }); if (k === 'prc') N.pr.cab = v; else N[k] = v; if (k === 'md') edCabOk(N); return N; };
 const atual = (k, v) => k === 'prc' ? L.pr && L.pr.cab === v : L[k] === v;
 const opc = (k, lista, foto = true) => lista.map(([v, n]) => `<button class="op${atual(k, v) ? ' sel' : ''}" data-k="${k}" data-v="${v}">${foto ? `<img src="${rostoURL(vira(k, v), 64)}" alt="">` : ''}<span>${n}</span></button>`).join('');
 $('edOps').innerHTML = `${mod ? `<span class="l">Rosto</span><div class="edr">${opc('md', ED_ROSTOS)}</div>` : ''}
  <span class="l">Cor da pele</span><div class="edr">${cor('pele', PELES)}</div>
  <span class="l">Cabelo</span><div class="edr">${opc('cab', mod ? ED_CAB[base ? 'base' : 'mh'] : CABELOS)}</div>
  <span class="l">Cor do cabelo e da sobrancelha</span><div class="edr">${cor('cc', CORES_CAB)}</div>
  ${base ? `<span class="l">Barba</span><div class="edr">${opc('barba', mod ? [['nada', 'Sem barba'], ['cheia', 'Com barba']] : BARBAS)}</div>` : ''}
  ${base ? `<span class="l">Tipo físico</span><div class="edr">${opc('bt', ED_BT)}</div>` : ''}
  ${base ? `<span class="l">Tamanho da cabeça</span><div class="edr">${opc('prc', ED_CABECA)}</div>` : ''}
  <span class="l">Altura (no campo)</span><div class="edr">${opc('alt', ED_ALT, false)}</div>
  ${mod ? '' : `<span class="l">Olhos</span><div class="edr">${opc('olho', OLHOS)}</div><span class="l">Boca</span><div class="edr">${opc('boca', BOCAS)}</div>`}`;
}
$('edOps').onclick = e => { const b = e.target.closest('button'); if (!b || !ED) return; const k = b.dataset.k, v = b.dataset.v, L = ED.L;
 if (k === 'prc') L.pr = Object.assign({}, L.pr, { cab: +v }); else if (k === 'bt' || k === 'alt') L[k] = +v; else L[k] = v;
 if (k === 'md') edCabOk(L); if (k === 'barba' && v === 'cheia' && L.md && L.md !== 'base') L.md = 'base'; renderEd(); };
$('edRnd').onclick = () => { if (ED) { const L = lookSorteio(); delete L.md; delete L.bt; delete L.pr; delete L.alt; ED.L = edFixa(L); renderEd(); } };
$('edOk').onclick = () => { if (!ED) return; const L = ED.L, f = ED.salvar; ED = null; $('ed').classList.add('hidden'); if (f) f(L); };

/* ================= elenco e habilidades ================= */
// 11 titulares (na ordem de FORM) + 10 reservas. Atributos de 40 a 99: vel, chu(te), pas(se), dri(ble), def(esa), gk (goleiro)
const ROSTER = [['Goleiro', 1, 'gk'], ['Lateral', 2, 'def'], ['Zagueiro', 3, 'def'], ['Zagueiro', 4, 'def'], ['Lateral', 6, 'def'], ['Volante', 5, 'mid'], ['Meia', 8, 'mid'], ['Meia', 10, 'mid'], ['Ponta', 7, 'fwd'], ['Atacante', 9, 'fwd'], ['Ponta', 11, 'fwd'],
 ['Goleiro', 12, 'gk'], ['Zagueiro', 13, 'def'], ['Lateral', 14, 'def'], ['Volante', 15, 'mid'], ['Meia', 16, 'mid'], ['Meia', 17, 'mid'], ['Ponta', 18, 'fwd'], ['Atacante', 19, 'fwd'], ['Atacante', 20, 'fwd'], ['Zagueiro', 21, 'def']];
const TIT = 11, CAP0 = ROSTER.findIndex(r => r[1] === 10), C9 = ROSTER.findIndex(r => r[1] === 9);
const elOf = id => (window.ITA_DADOS && ITA_DADOS.elencos && ITA_DADOS.elencos[id]) || null;
/* visual parecido com o do jogador real: pele, cabelo, cor, barba, altura (cm) e porte (0 magro .. 3 forte). Só traços gerais, não é retrato. */
const CORCAB = ['#1b1b1b', '#3b2414', '#6b3e1f', '#a0522d', '#d9a441', '#f3d36b'];
function visReal(id, i) {
 const V = window.ITA_DADOS && ITA_DADOS.visual && ITA_DADOS.visual[id], v = V && V[i]; if (!v) return null;
 const [pe, cab, cc, barba, alt, bt] = v, L = { pele: PELES[pe] || PELES[3], cab, cc: CORCAB[cc] || CORCAB[0], barba };
 if (alt) L.alt = alt; if (bt != null) L.bt = bt; return L;
}
const numPadrao = id => { const el = elOf(id); return ROSTER.map((r, i) => el && el[i] ? el[i][1] : r[1]); };
const nomeD = d => d.lbl || d.nome || '';
// elenco salvo na versão antiga (5 + 3): converte pelos números de camisa
const ROSTER_V1 = [1, 4, 3, 9, 10, 5, 7, 8];
function migraElen(e) {
 if (!e || e.v === 2) return e; const nv = i => ROSTER.findIndex(r => r[1] === ROSTER_V1[i]), o = {};
 for (const k in e) if (!['num', 'nm', 'ord', 'cap'].includes(k)) o[k] = e[k];
 if (e.num) { o.num = ROSTER.map(r => r[1]); e.num.forEach((n, i) => { const j = nv(i); if (j >= 0 && !o.num.includes(n)) o.num[j] = n; }); }
 if (e.nm) { o.nm = ROSTER.map(() => ''); e.nm.forEach((n, i) => { const j = nv(i); if (j >= 0) o.nm[j] = n; }); }
 if (e.cap != null) o.cap = nv(e.cap) >= 0 ? nv(e.cap) : CAP0;
 o.v = 2; return o;
}
function mkRoster(t) {
 return ROSTER.map(([pos0, n0, role0], i) => {
  const cd = cartaNoTime(t.id, i), ri = cd ? cd.ri : i, [pos, n, role] = ROSTER[ri];
  let hs = hstr(t.id + ':' + i + (cd ? cd.k : '')); const sr = () => (hs = Math.imul(hs ^ (hs >>> 15), 2246822507) >>> 0) / 4294967296;
  const base = cd ? cd.ovr + 6 : t.r, a = k => cl(Math.round(base - 6 + (sr() * 14 - 7) + k), 40, 99), st = n === 10 ? 6 : 0;
  const lat = pos === 'Lateral', vol = pos === 'Volante', pon = pos === 'Ponta';
  const at = role === 'gk' ? { vel: a(-15), chu: a(-25), pas: a(-8), dri: a(-25), def: a(0), gk: a(5) }
   : role === 'def' ? { vel: a(lat ? 4 : -2), chu: a(-14), pas: a(lat ? 0 : -3), dri: a(lat ? -2 : -8), def: a(lat ? 4 : 8) }
   : role === 'mid' ? { vel: a(st), chu: a((vol ? -8 : 2) + st), pas: a(6 + st), dri: a((vol ? -4 : 4) + st), def: a(vol ? 4 : -10) }
   : { vel: a(pon ? 8 : 4), chu: a(pon ? 2 : 8), pas: a(0), dri: a(pon ? 8 : 5), def: a(-18) };
  const look = cd ? Object.assign({}, cd.look) : Object.assign(lookPadrao(t.id + ':' + i), visReal(t.id, i));
  const el = elOf(t.id), o = el && el[i];
  const d = { ri: i, n: cd ? cd.n : o ? o[1] : n, nome: cd ? cd.nome : o ? o[0] : '', pos, role, at, sta: 1, y: 0, red: false, lbl: '', face: '', img: null, look, skin: look.pele, hair: look.cc };
  if (cd) { const dif = cd.ovr - ovrOf(d); for (const k in at) at[k] = cl(at[k] + dif, 40, 99); d.carta = cd.k; }
  return d;
 });
}
// times editados em "Meu time": nomes, números, ordem (escalação) e camisa
let ELEN = LS.get('ita-elenco', {}); for (const k in ELEN) ELEN[k] = migraElen(ELEN[k]);
const saveElen = () => LS.set('ita-elenco', ELEN);
const setLook = (d, L) => { d.look = Object.assign({}, d.look, L); d.skin = d.look.pele; d.hair = d.look.cc; };
function applyElen(t, base, ov) {
 const e = ov !== undefined ? migraElen(ov) : ELEN[t.id], ci = e && e.cap != null ? e.cap : CAP0; if (base[ci]) base[ci].cap = true; // capitão (padrão: o camisa 10)
 if (!e) return base;
 const velho = e.num && e.num.every((x, i) => x === ROSTER[i][1]);
 base.forEach((d, i) => { if (e.num && e.num[i] && !velho) d.n = e.num[i]; if (e.nm && e.nm[i]) d.lbl = e.nm[i]; if (e.look && e.look[i]) setLook(d, e.look[i]); });
 return e.ord && e.ord.length === base.length ? e.ord.map(i => base[i]) : base;
}
function kitFor(id, ov) {
 const t = TB[id], e = (ov !== undefined ? ov : ELEN[id]) || {};
 if (e.kit === 'fora') { const k = awayKit(t, kitOf(t)); k.gk = '#ff8a00'; return k; }
 if (e.kit === 'pers' && e.pk) return Object.assign({ gk: '#ff8a00' }, e.pk);
 return kitOf(t);
}
const ovrOf = d => { const a = d.at; return d.role === 'gk' ? a.gk : d.role === 'def' ? Math.round((a.def * 2 + a.vel + a.pas) / 4) : Math.round((a.chu + a.dri + a.vel + a.pas) / 4); };
const staCol = v => v > .6 ? '#3ccf5a' : v > .35 ? '#ffd23f' : '#ff4d4d';
const spd = (p, base) => base * (.86 + p.d.at.vel * .0022) * (.78 + .22 * p.d.sta);

/* ================= partida ================= */
let S = null, run = false, paused = false;
// online: MYT = time deste aparelho (o convidado é o time 1); HUMT = time do humano sendo processado agora
let MYT = 0, HUMT = 0, GV = null;
const NET = { on: false, host: false, guest: false, ws: null, pc: null, dr: null, du: null, code: '', rin: { v: { x: 0, y: 0 }, hold: {}, press: [], rels: [], pq: [], rq: [] }, snap: null, sAt: 0, evq: [], seq: 0, lastTx: 0, sig: '', ro: null, lph: '', backAt: 0, hi: null };
const DIFF_ON = { n: 'Online', ai: .975, st: .9, err: .12, gk: 1, my: 1, re: .32, as: 1, fk: .85, sl: .5 };
// vista virada: convidado (time 1) e/ou segundo tempo
const VF = () => ((MYT ? 1 : 0) ^ (S && S.half % 2 === 0 ? 1 : 0)) === 1;
const penCamOn = () => !!(S && ctlOpt().pen === 'frontal' && S.penC && ((S.ph === 'sp' && S.sp && S.sp.type === 'pen') || S.ph === 'sok' || (S.ph === 'soW' && S.so) || S.penT > 0));
function netEv(...a) { if (NET.host && S) NET.evq.push(a); }
/* formações táticas: mesma ordem de vagas do ROSTER (GOL, LE, ZAG, ZAG, LD, VOL, MC, MEI, PE, ATA, PD) */
const FORMS = { '4-3-3': FORM,
 '4-4-2': [FORM[0], FORM[1], FORM[2], FORM[3], FORM[4], ['mid', 720, H / 2 + 150, 5], ['mid', 720, H / 2 - 150, 8], ['fwd', 990, H / 2 + 160, 10], ['mid', 800, H / 2 - 470, 7], ['fwd', 1010, H / 2 - 160, 9], ['mid', 800, H / 2 + 470, 11]],
 '4-2-3-1': [FORM[0], FORM[1], FORM[2], FORM[3], FORM[4], ['mid', 690, H / 2 + 200, 5], ['mid', 690, H / 2 - 200, 8], ['mid', 790, H / 2, 10], ['fwd', 900, H / 2 - 450, 7], ['fwd', 1060, H / 2, 9], ['fwd', 900, H / 2 + 450, 11]],
 '3-5-2': [FORM[0], ['mid', 700, H / 2 - 500, 2], ['def', 450, H / 2 - 260, 3], ['def', 450, H / 2 + 260, 4], ['mid', 700, H / 2 + 500, 6], ['def', 420, H / 2, 5], ['mid', 800, H / 2 - 230, 8], ['mid', 800, H / 2 + 230, 10], ['mid', 690, H / 2, 7], ['fwd', 1010, H / 2 - 150, 9], ['fwd', 1010, H / 2 + 150, 11]],
 '5-3-2': [FORM[0], ['def', 560, H / 2 - 520, 2], ['def', 440, H / 2 - 260, 3], ['def', 440, H / 2 + 260, 4], ['def', 560, H / 2 + 520, 6], ['def', 420, H / 2, 5], ['mid', 760, H / 2 - 270, 8], ['mid', 760, H / 2 + 270, 10], ['mid', 800, H / 2, 7], ['fwd', 1010, H / 2 - 150, 9], ['fwd', 1010, H / 2 + 150, 11]] };
const FORM_N = Object.keys(FORMS);
const lblVaga = ([r, x, y]) => { const dy = y - H / 2, lado = Math.abs(dy) > 350; return r === 'gk' ? 'GOL' : r === 'def' ? (lado ? (dy < 0 ? 'LE' : 'LD') : 'ZAG') : r === 'mid' ? (lado ? (dy < 0 ? 'ME' : 'MD') : x < 730 ? 'VOL' : x > 860 ? 'MEI' : 'MC') : lado ? (dy < 0 ? 'PE' : 'PD') : 'ATA'; };
const formOf = id => FORMS[(typeof ELEN !== 'undefined' && ELEN[id] && ELEN[id].form) || '4-3-3'] || FORM;
const sgn = p => p.team ? -1 : 1, goalX = p => p.team ? 0 : W, ownX = p => p.team ? W : 0;
const busy = p => p.stun > 0 || p.slide > 0 || p.fall > 0;
function mkTeam(roster, side, F) {
 return (F || FORM).map(([r, x, y], i) => ({ team: side, role: r, hx: side ? W - x : x, hy: y, d: roster[i], x: 0, y: 0, vx: 0, vy: 0, dir: 0, kc: 0, sc: 0, stun: 0, prot: 0, lunge: 0, lc: 0, think: 0, hold: 0, recv: 0, ka: 0, ph: Math.random() * 6, jy: 0, slide: 0, fall: 0, burst: 0, bc: 0, slid: false, spr: false }));
}
function goPlay() {
 if (S && S.ctx.mode === 'cj' && S.cjRi == null) { const q = S.P.find(p => p.team === 0 && p.d.cj); S.cjRi = q ? q.d.ri : -1; if (q) S.ctrl = q; }
 S.lineup = false; screen(null); show(['hud', 'ctl', 'bPause', 'bMute'], true); show(['bCam'], !!(S.ctx && S.ctx.mode === 'cj')); document.body.classList.add('playing'); document.body.classList.toggle('coach', !!S.coach);
 paused = false; ambOn(); last = performance.now();
 if (S.ctx.mode === 'pen') startShootout(); else if (preMatch && S.ctx.mode !== 'treino' && S.ctx.mode !== 'duelo' && S.ctx.mode !== 'apres' && S.ctx.mode !== 'esc') preMatch();
 if (S.coach) setTimeout(() => S && S.coach && setMsg('Modo treinador', 2.4, 'Assista e torça com as figurinhas! ⏸ para voltar a jogar'), 400);
}
async function startMatch(me, op, ctx) {
 document.body.classList.remove('coach'); document.body.classList.toggle('simples', btnSimples());
 audio();
 if (!window.THREE) { screen('end'); $('eT').textContent = 'Ops!'; $('eM').textContent = 'Não consegui carregar os gráficos 3D.'; return; }
 const onl = ctx.mode === 'online', e1 = onl ? ctx.e1 || null : undefined;
 const k0 = kitFor(me); let k1 = kitFor(op, e1); if (cdist(k1.c1, k0.c1) < 150 || cdist(k1.sh, k0.sh) + cdist(k1.c1, k0.c1) < 200) k1 = awayKit(TB[op], k0); else k1.gk = '#b6ff3d';
 for (const [k, id] of [[k0, me], [k1, op]]) { const t = TB[id] || {}; k.esc = { a: t.a, ic: t.ic, fm: t.fm, c1: t.c1 || k.c1, c2: t.c2 || k.c2, p: t.p }; if (TB[id] && !TB[id].masc) TB[id].masc = mascAuto(TB[id]); }
 const r0 = applyElen(TB[me], mkRoster(TB[me])), r1 = applyElen(TB[op], mkRoster(TB[op]), e1); const cjRi = ctx.mode === 'cj' ? cjInjeta(r0) : null;
 /* os nomes da antiga opção de 2 jogadores (camisas 10 e 9) não vão mais para os times: cada time usa o próprio elenco */
 S = { st: { fin: [0, 0], alv: [0, 0], pos: [0, 0], pas: [0, 0], pac: [0, 0], fal: [0, 0], imp: [0, 0] }, ctx, me, op, k: [k0, k1], D: onl ? DIFF_ON : diffAtual(), t: 0, dur: opt.m * 60, score: [0, 0], P: [...mkTeam(r0, 0, formOf(me)), ...mkTeam(r1, 1, formOf(op))], bench: [r0.slice(TIT), r1.slice(TIT)], subs: [5, 5], sent: [0, 0],
  b: { x: W / 2, y: H / 2, px: W / 2, py: H / 2, vx: 0, vy: 0, h: 0, vh: 0, o: null, last: null, want: null }, ref: { x: W / 2, y: H / 2 + 170, vx: 0, vy: 0, dir: 0, cardT: 0, col: '#ffd400', ph: 0 },
  est: ctx.est || estDaPartida(me), bola: ctx.bola || bolaDaPartida(), clima: ctx.clima || opt.clima || 'auto', prorr: ctx.prorr != null ? ctx.prorr : !!opt.prorr, ph: 'ko', pt: 1.5, ctrl: null, ctrl2: null, aim2: null, cf: [], swT: 0, idle: 0, msgT: 0, cardT: 0, lastGoal: 0, jump: 0, aim: null, ch: [null, null], sp: null, dive: null, aiSub: false, tiredHint: false };
 if (!R) init3D();
 buildPlayers();
 kickoff(0); camSnap(); hud(); lastMode = ''; btns(); $('jh').style.display = '';
 if (onl) { const cd = d => Object.assign({}, d, { img: null, face: '' }); NET.sig = ''; NET.stM = { t: 'start', n: (NET.mid = (NET.mid || 0) + 1), tb: { [me]: tbEnvia(me), [op]: tbEnvia(op) }, v: window.ITA_VERSAO || '', me, op, k: [k0, k1], ro: [r0.map(cd), r1.map(cd)], dur: S.dur, est: S.est, clima: S.clima, prorr: S.prorr, coop: NET.coop ? 1 : 0 }; NET.gok = false; NET.stAt = performance.now() / 1000; netR(NET.stM); run = true; S.lineup = false; goPlay(); return; }
 if (ctx.mode === 'album') { run = true; S.lineup = false; goPlay(); setTimeout(() => S && albumToca(ctx.alb), 500); return; }
 if (ctx.mode === 'apres') { run = true; S.lineup = false; goPlay(); run = false; show(['hud', 'ctl', 'bPause', 'bMute', 'bCam', 'msg', 'card'], false); document.body.classList.remove('playing'); setTimeout(() => { if (S && S.ctx === ctx) startPremio(Object.assign({ tipo: 'apres' }, ctx.ap), () => setTimeout(() => { if (S && S.ctx === ctx) stopMatch(); ctx.ap.volta(); }, 0)); }, 250); return; }
 if (ctx.mode === 'esc') { ESC_P = ctx.aula === 2 ? ESC_A2 : ESC_A1; S.esc = { i: 0, aula: ctx.aula || 1 }; run = true; S.lineup = false; goPlay(); setTimeout(() => S && S.esc && escPasso(), 900); return; }
 if (ctx.mode === 'treino' || ctx.mode === 'duelo') { S.treino = { i: 0, g: 0, n: ctx.mode === 'duelo' ? (AMG && AMG.du && AMG.du.r ? 1 : 5) : ctx.bp ? 8 : 10, bp: !!ctx.bp, gk: !!ctx.gk, gs: 0, def: 0, est: [], so: ctx.mode === 'duelo', st: '', w: 0, sp: null }; run = true; S.lineup = false; goPlay(); setTimeout(() => S && S.treino && treinoProx(), 600); return; }
 run = true; paused = true; S.lineup = true; subSel = { f: null, b: null }; renderSubs(); screen('subs');
 try { const de = document.documentElement; if (!document.fullscreenElement && de.requestFullscreen && matchMedia('(pointer:coarse)').matches) de.requestFullscreen().then(() => window.screen.orientation && window.screen.orientation.lock && window.screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (e) {}
}
function stopMatch() { $('fade').classList.remove('on'); GV = null; run = false; paused = false; ambOff(); S = null; escRender(); $('decTag').classList.add('hidden'); show(['hud', 'ctl', 'bPause', 'bMute', 'msg', 'card', 'rpl', 'so', 'bCam'], false); document.body.classList.remove('playing', 'replay', 'hino'); pararHino(); }
function setMsg(m, d, sub) { netEv('m', m, d, sub); S.msgT = d; $('msgT').textContent = m; $('msgS').textContent = sub || ''; const el = $('msg'); el.classList.remove('hidden', 'pop'); void el.offsetWidth; el.classList.add('pop'); }
function showCard(col, p) {
 netEv('card', col, p.team, p.d.n, p.d.lbl || '');
 const red = col !== 'yellow', T0 = TB[p.team ? S.op : S.me];
 $('cardC').style.background = red ? '#e3001b' : '#ffd400';
 $('cardT').textContent = col === 'yellow' ? 'CARTÃO AMARELO' : col === 'red2' ? 'SEGUNDO AMARELO: EXPULSO!' : 'CARTÃO VERMELHO!';
 $('cardS').textContent = `Camisa ${p.d.n}${nomeD(p.d) ? ' (' + nomeD(p.d) + ')' : ''} · ${T0.n}`;
 const el = $('card'); el.classList.remove('hidden', 'pop'); void el.offsetWidth; el.classList.add('pop'); S.cardT = 2.6;
 if (red) speak('Cartão vermelho!');
}
function clockTxt() {
 const half = S.half || 1, base = FIMT[half - 1], hEnd = S.dur * base / 90;
 if (S.t < hEnd) return `${Math.min(base - 1, Math.floor(S.t / S.dur * 90))}'`;
 return `${base}+${Math.min(S.add || 1, Math.floor((S.t - hEnd) / (S.dur / 90)) + 1)}'`;
}
function kickoff(side) {
 if (S) { S.offs = null; S.varOff = null; S.varPen = null; S.varFalta = null; S.quase = null; S.varRev = null; }
 S.vl = null; S.vr = false; for (const p of S.P) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; p.dir = p.team ? Math.PI : 0; p.kc = p.sc = p.stun = p.lunge = p.prot = p.recv = p.cav = p.hj = p.jy = p.slide = p.fall = p.burst = p.enc = 0; p.dv = null; }
 const meio = t => S.P.filter(p => p.team === t && p.role !== 'gk').sort((a, c) => hyp(a.hx - W / 2, a.hy - H / 2) - hyp(c.hx - W / 2, c.hy - H / 2))[0], b = S.b, k = meio(side);
 Object.assign(b, { x: W / 2, y: H / 2, vx: 0, vy: 0, h: 0, vh: 0, want: null, last: null, o: k, net: false }); S.rec = [];
 k.x = W / 2 - OFF * (side ? -1 : 1); k.y = H / 2; k.prot = 99;
 /* regra da saída: só quem bate fica dentro do círculo central; os outros esperam fora dele, no próprio campo */
 for (const p of S.P) { if (p === k) continue; const dy = p.y - H / 2, R0 = CCR + 24; if (hyp(p.x - W / 2, dy) < R0) p.x = W / 2 - sgn(p) * Math.sqrt(Math.max(0, R0 * R0 - dy * dy)); } S.restart = { team: side, p: k, x: k.x, y: k.y, t: 0, box: false, ko: true };
 S.ctrl = side === 0 ? k : meio(0);
 if (H2()) S.ctrl2 = NET.coop ? nearest(0, S.ctrl) : side === 1 ? k : meio(1);
 S.ph = 'ko'; S.pt = 1.4; S.sp = null; S.koC = 0; setMsg(side === 0 ? 'Sua saída!' : 'Saída deles', 1.3);
}
function toque(p) { const q = S.tq; if (q && q.team === p.team) { if (q.cur !== p) { q.prev = q.cur; q.cur = p; } } else S.tq = { team: p.team, cur: p, prev: null }; }
const KLOG = []; function kick(p, tx, ty, sp, vh) { KLOG.push(p); if (KLOG.length > 40) KLOG.shift(); toque(p); S.b.tipo = null; S.b.tl = null; S.b.vAi = null; const b = S.b, a = Math.atan2(ty - b.y, tx - b.x), gx = goalX(p), yAt = b.y + Math.tan(a) * (gx - b.x);
 b.shotD = Math.abs(gx - b.x); b.shot = p.role !== 'gk' && sp >= 480 && Math.cos(a) * (gx - b.x) > 0 && Math.abs(gx - b.x) < 560 && Math.abs(yAt - H / 2) < GW * 1.3 ? p : null; b.alvo = false; b.pasT = null; if (b.shot && (S.ph === 'play' || S.ph === 'sp')) S.st.fin[p.team]++; if (b.shot && S.ph === 'play' && onShot) onShot(p); b.o = null; b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.vh = vh || 0; b.h = Math.max(b.h, .1); b.rolled = false; b.spin = 0; b.last = p; b.want = null; p.kc = .3; p.prot = 0; p.dir = a; p.hold = 0; p.ka = .25; markOff(p); sKick(sp / 700); }
function shoot(p, aim, err, vh) { const c = p.d.at.chu; kick(p, goalX(p), H / 2 + cl(aim, -1, 1) * GW * .4 + rnd(-1, 1) * err * (1.35 - c / 100) * GW, 560 + c * 1.7 + rnd(-20, 20), vh); }
function passTo(p, t, lob) {
 const b = S.b, lx = t.x + t.vx * .35, ly = t.y + t.vy * .35, d = hyp(lx - b.x, ly - b.y), a = Math.atan2(ly - b.y, lx - b.x) + rnd(-1, 1) * (100 - p.d.at.pas) / 100 * .14;
 kick(p, b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, lob ? cl(d * 1.05 + 60, 260, 820) : cl(d * 1.25 + 120, 280, 900), lob ? 240 : 0); if (lob && d > 250) b.spin = (Math.random() < .5 ? -1 : 1) * rnd(.12, .22); b.want = t; t.recv = 1.6; if (S.ph === 'play' || S.ph === 'sp') { S.st.pas[p.team]++; b.pasT = p.team; } if (t.team === HUMT && t !== outroH()) S.ctrl = t;
}
function meetBall(p, v) { const b = S.b, tt = cl(hyp(b.x - p.x, b.y - p.y) / (v * 1.6 + 1), 0, .7); return [cl(b.x + b.vx * tt, 20, W - 20), cl(b.y + b.vy * tt, 20, H - 20)]; }
function segD(px, py, ax, ay, bx, by) { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy || 1, u = cl(((px - ax) * vx + (py - ay) * vy) / l, 0, 1); return hyp(px - ax - u * vx, py - ay - u * vy); }
// linha de impedimento do time que ataca: o mais adiantado entre penúltimo defensor, bola e meio-campo
function offLine(team) { const s = team ? -1 : 1, d = S.P.filter(q => q.team !== team).map(q => q.x * s).sort((a, c) => c - a); return Math.max(d.length > 1 ? d[1] : -1e9, S.b.x * s, W / 2 * s) * s; }
const isOff = p => (p.x - offLine(p.team)) * sgn(p) > 6;
const offCap = (p, x) => { const L = offLine(p.team) - sgn(p) * 12; return sgn(p) > 0 ? Math.min(x, L) : Math.max(x, L); };
// no momento do passe, anota quem do time estava impedido
function markOff(p) {
 S.offs = null; const b = S.b;
 if (p.role === 'gk' || b.shot || !(S.ph === 'play' || (S.ph === 'sp' && S.sp && S.sp.type === 'fk'))) return;
 const L = offLine(p.team), sg = sgn(p), ids = S.P.filter(q => q.team === p.team && q !== p && (q.x - L) * sg > 6);
 const q0 = S.P.filter(q => q.team === p.team && q !== p && q.role !== 'gk' && (q.x - L) * sg <= 6 && (q.x - L) * sg > -45);
 if (ids.length || q0.length) S.offs = { team: p.team, ids, pos: ids.map(q => [q.x, q.y]), mg: ids.map(q => (q.x - L) * sg), L, fr: recRef(), q: q0, qp: q0.map(q => [q.x, q.y]) };
}
function offside(p, pos) {
 S.st.imp[p.team]++; const b = S.b; S.offs = null; S.restart = null; sWhistle(1);
 Object.assign(b, { o: null, vx: 0, vy: 0, vh: 0, h: 0, want: null });
 S.sp = { type: 'fk', team: 1 - p.team, x: cl(pos[0], 30, W - 30), y: cl(pos[1], 20, H - 20), off: null };
 S.ph = 'foul'; S.pt = 2; S.aim = null; S.lnF = { i: p.team, t: 2.4 };
 setMsg('Impedimento!', 2, (NET.on ? p.team === MYT : p.team === 0) ? 'Seu jogador estava na frente da defesa' : 'Bandeira levantada: falta a seu favor');
 if (narrate) narrate('impedimento');
}
function bestPass(p, dx, dy, min) {
 let best = null, bs = min === undefined ? -99 : min; const L = hyp(dx, dy) || 1; dx /= L; dy /= L;
 for (const t of S.P) {
  if (t.team !== p.team || t === p || t.role === 'gk' || busy(t) || isOff(t)) continue; const vx = t.x - p.x, vy = t.y - p.y, d = hyp(vx, vy); if (d < 50 || d > 580) continue;
  let lane = 99; for (const o of S.P) if (o.team !== p.team) lane = Math.min(lane, segD(o.x, o.y, p.x, p.y, t.x, t.y));
  const s = (vx * dx + vy * dy) / d * 2.2 + Math.min(lane, 60) / 30 - d / 500 + vx * sgn(p) / 400; if (s > bs) { bs = s; best = t; }
 }
 return best;
}
function coneTarget(p, dx, dy) { let best = null, bs = -9; for (const t of S.P) { if (t.team !== p.team || t === p || t.role === 'gk') continue; const vx = t.x - p.x, vy = t.y - p.y, d = hyp(vx, vy); if (d < 40 || d > 650) continue; const c = (vx * dx + vy * dy) / d; if (c < .88) continue; const s = c - d / 3000; if (s > bs) { bs = s; best = t; } } return best; }
function steer(p, vx, vy, dt, a) { const k = Math.min(1, dt * (a || 7)); p.vx += (vx - p.vx) * k; p.vy += (vy - p.vy) * k; }
function seek(p, tx, ty, sp, dt) { const dx = tx - p.x, dy = ty - p.y, d = hyp(dx, dy); if (d < 4) return steer(p, 0, 0, dt); const s = sp * Math.min(1, d / 45); steer(p, dx / d * s, dy / d * s, dt); }
const dB = p => hyp(p.x - S.b.x, p.y - S.b.y);
// troca de marcação: defendendo, passa logo para o mais perto da bola (menos folga e menos espera)
function defTroca(team, c) {
 const b = S.b, def = !!(b.o && b.o.team !== team) || (!b.o && b.last && b.last.team !== team);
 return [60, .5];   // igual em ataque e defesa (troca rápida alternava demais)
}
function nearest(team, excl, excl2) { let best = null, bd = 1e9; for (const p of S.P) { if (p.team !== team || p.role === 'gk' || p === excl || (excl2 && p === excl2) || busy(p)) continue; const d = hyp(p.x - S.b.x - S.b.vx * .25, p.y - S.b.y - S.b.vy * .25); if (d < bd) { bd = d; best = p; } } return best; }
/* online juntos: quem pega a bola é quem já está nela; senão, o humano mais perto */
function tomaH(p) { if (!NET.coop) { S.ctrl = p; return; } if (p === S.ctrl || p === S.ctrl2) return; const a = S.ctrl, c = S.ctrl2; if (c && c.team === p.team && (!a || hyp(c.x - p.x, c.y - p.y) < hyp(a.x - p.x, a.y - p.y))) S.ctrl2 = p; else S.ctrl = p; }
function switchNear() { const n = nearest(HUMT, S.ctrl, outroH()); if (n) { S.ctrl = n; S.swT = .5; } }
function farCorner(p) { const gk = S.P.find(q => q.role === 'gk' && q.team !== p.team), gy = gk ? gk.y : H / 2 + rnd(-1, 1), o = GW * .36; return Math.abs(gy - (H / 2 - o)) > Math.abs(gy - (H / 2 + o)) ? H / 2 - o : H / 2 + o; }
function aimDir(p, k, mx, my, m) { if (m > .2) return [mx / m, my / m]; if (k === 'A') { const dx = goalX(p) - S.b.x, dy = farCorner(p) - S.b.y, d = hyp(dx, dy) || 1; return [dx / d, dy / d]; } return [Math.cos(p.dir), Math.sin(p.dir)]; }
// CHUTE COM EFEITO: mira por fora da trave e a bola faz a curva para dentro (joystick para cima/baixo escolhe o canto)
function shotCurl(p, my, auto) {
 const b = S.b, c = p.d.at.chu, gx = goalX(p), dist = Math.max(120, Math.abs(gx - b.x));
 const ty = Math.abs(my) > .3 ? H / 2 + cl(my, -1, 1) * GW * .36 : farCorner(p), out = Math.sign(ty - H / 2) || 1, off = cl(26 + dist * .07, 30, 70);
 const sp = cl(600 + c * 1.6 + dist * .2, 640, 900), a0 = Math.atan2(ty + out * off - b.y, gx - b.x), dir = Math.sign(Math.cos(a0)) || 1;
 kick(p, gx, ty + out * off + rnd(-1, 1) * .04 * (1.35 - c / 100) * GW, sp, cl(25 + dist * .07, 30, 120));
 b.spin = -out * dir * cl(1.7 * sp * off / (dist * dist), .25, 1.3); b.tipo = 'efe';
 if (!auto) setMsg('Efeito!', .7); if (talvez) setTimeout(() => talvez(auto ? .45 : .9, 'efeito'), 450);
}
// goleiro na cavadinha: recua para o gol e salta para trás com os braços para cima.
// Enganado (stun): salta atrasado e cai de costas. Atento: salta na hora e pode espalmar.
function cavGk(gk, gx) {
 const b = S.b, tk = b.vx ? cl((gk.x - b.x) / b.vx, .05, 1.6) : .5, eng = gk.stun > 0, tl = eng ? tk + .05 : Math.max(.05, tk - .3);
 gk.cav = { t: 0, tl, gx, eng, pulou: false }; gk.stun = Math.max(gk.stun || 0, tl + 1); gk.dv = null; gk.sv = null;
 // cavadinha de longe: a bola demora no ar e o goleiro tem tempo de voltar para o gol
 const atras = gx > W / 2 ? 1 : -1, lin = gx - atras * 10, tg = b.vx ? Math.abs((gx - b.x) / b.vx) : 1, tv = Math.abs(gk.x - lin) / 240, dist = Math.abs(gx - b.x);
 if (!eng && dist > 230 && tv < tg - .12) { const o = b.o || b.last, chu = o && o.d ? o.d.at.chu : 75, pega = Math.random() < cl(.35 + (dist - 230) / 300 - (chu - 75) / 250, .3, .92);
  gk.cav = { t: 0, tl: 9, gx, eng: false, pulou: false, volta: true, pega }; gk.stun = Math.max(gk.stun || 0, tg + 1.2); }
}
function cavTick(p, dt) {
 const c = p.cav, b = S.b; c.t += dt; const atras = c.gx > W / 2 ? 1 : -1;
 if (c.volta) {
  const lin = c.gx - atras * 10, rem = b.vx ? (p.x - b.x) / b.vx : 0, yA = cl(b.y + b.vy * Math.max(0, rem), H / 2 - GW / 2 - 10, H / 2 + GW / 2 + 10);
  if (!c.pulou) {
   const vel = c.pega ? 250 : 150, dx = lin - p.x; if (Math.abs(dx) > 2) p.x += Math.sign(dx) * Math.min(Math.abs(dx), vel * dt);
   p.y += cl(yA - p.y, -(c.pega ? 160 : 70) * dt, (c.pega ? 160 : 70) * dt); p.vx = p.vy = 0; p.dir = Math.atan2(b.y - p.y, b.x - p.x);
   if ((rem > 0 && rem < .3) || b.o || c.t > 4) { c.pulou = true; p.hj = { t: 0, T: .6, J: c.pega ? 20 : 12 }; if (sSwoosh) sSwoosh(); }
  } else if (c.pega && !c.toc && !b.o && p.hj && Math.abs(b.x - p.x) < 32 && Math.abs(b.y - p.y) < 46 && b.h < 66 + (p.jy || 0) + 16) {
   c.toc = true; b.tipo = null;
   if (Math.random() < .6) { b.o = p; b.want = null; b.vx = b.vy = b.vh = 0; b.h = 0; p.prot = 99; p.hold = .9; p.hands = true; S.restart = { team: p.team, p, x: p.x, y: p.y, t: 0, box: true }; setMsg('Defesa!', 1.1, 'O goleiro voltou e pegou a cavadinha'); }
   else { b.vx = atras * 90; b.vy = rnd(-1, 1) * 60; b.vh = 380; b.h = Math.max(b.h, BAR - 6); setMsg('Espalmou!', 1, 'O goleiro voltou e tirou a cavadinha'); }
   sCrowd(.6);
  }
  if (c.pulou && !p.hj) { p.cav = null; p.stun = 0; }
  return;
 }
 if (!c.pulou) {
  const alvo = c.gx - atras * 12, dx = alvo - p.x; if (Math.abs(dx) > 2) p.x += Math.sign(dx) * Math.min(Math.abs(dx), (c.eng ? 80 : 190) * dt);
  p.y += cl(b.y - p.y, -70 * dt, 70 * dt); p.vx = p.vy = 0; p.dir = Math.atan2(b.y - p.y, b.x - p.x);
  if (c.t >= c.tl) { c.pulou = true; p.hj = { t: 0, T: .62, J: c.eng ? 13 : 22 }; if (sSwoosh) sSwoosh(); }
 } else {
  if (Math.abs(c.gx - p.x) > 6) p.x += atras * 45 * dt;
  if (!c.eng && !c.toc && p.hj && p.hj.t > .16 && p.hj.t < .48 && !b.o && Math.abs(b.x - p.x) < 34 && Math.abs(b.y - p.y) < 42 && b.h < 66 + (p.jy || 0) + 12) {
   c.toc = true; b.vx *= .3; b.vy = rnd(-1, 1) * 60; b.vh = 380; b.h = Math.max(b.h, BAR - 6); b.tipo = null; setMsg('Espalmou!', 1, 'O goleiro pulou e tirou a cavadinha'); sCrowd(.6); }
  if (!p.hj) { p.cav = null; p.stun = 0; if (c.eng) p.fall = Math.max(p.fall || 0, .8); }
 }
}
// CAVADINHA: bola por cima do goleiro; se ele saiu do gol, fica no contrapé
function shotChip(p) {
 const b = S.b, gx = goalX(p), gk = S.P.find(q => q.role === 'gk' && q.team !== p.team), ty = H / 2 + rnd(-1, 1) * GW * .2, d = hyp(gx - b.x, ty - b.y);
 const dk = gk ? hyp(gk.x - b.x, gk.y - b.y) + 25 : d * .7;
 let bv = 300, bh = 420; for (let v = 600; v >= 280; v -= 20) { const tg = d * 1.12 / v, vh = (38 + 475 * tg * tg) / tg, tk = Math.min(dk, d * .85) * 1.05 / v, hk = vh * tk - 475 * tk * tk; bv = v; bh = vh; if (hk >= 82) break; }
 kick(p, gx, ty, bv, bh); b.tipo = 'cav';
 const saiu = gk && !gk.hands && Math.abs(gk.x - gx) > 55 && hyp(gk.x - b.x, gk.y - b.y) < 260;
 if (saiu && Math.random() < (.62 + p.d.at.chu / 400) * cl((300 - Math.abs(gx - b.x)) / 100, .15, 1)) gk.stun = Math.max(gk.stun || 0, .75 + p.d.at.chu / 400);
 if (gk && !gk.hands) cavGk(gk, gx);
 setMsg('Cavadinha!', .9); if (narrate) narrate('cavadinha');
}
function skill(p, k, mx, my) {
 if (S.b.o !== p) return;
 if (k === 'E') shotCurl(p, my); else if (k === 'V') shotChip(p); else if (k === 'H') dribble(p, 'chapeu'); else if (k === 'D') puxada(p); else dribble(p, 'elastico');
}
function dribble(p, kind) {
 if (p.bc > 0) return; const b = S.b, fx = Math.cos(p.dir), fy = Math.sin(p.dir);
 let foe = null, fd = 1e9; for (const o of S.P) { if (o.team === p.team || o.role === 'gk' || o.fall > 0) continue; const dx = o.x - p.x, dy = o.y - p.y, d = hyp(dx, dy); if (d < 85 && (dx * fx + dy * fy) / (d || 1) > .45 && d < fd) { fd = d; foe = o; } }
 p.bc = 2.4 * (1.6 - p.d.at.dri / 100); p.prot = Math.max(p.prot, .55); sSwoosh();
 if (b.o === p && (foe || kind)) {
  // chapéu: joga a bola por cima do marcador e passa por ele
  if (kind === 'chapeu' || (!kind && Math.random() < .55 + p.d.at.dri / 400)) {
   kick(p, b.x + fx * 120, b.y + fy * 120, 255, 270); b.want = p; p.recv = 2.2; p.kc = .35; p.burst = .9; p.prot = 1; if (foe) foe.stun = Math.max(foe.stun, .5);
   if (p.team === 0 && p === S.ctrl && !NET.guest) { conquista('chapeu'); if (CNT('drib') >= 10) conquista('dribles10'); } setMsg('Chapéu!', .9); if (p.team === 0) { hlMark('drible'); escEv('chapeu'); } sCrowd(.45); if (narrate) narrate('chapeu'); return;
  }
  // elástico: puxa para um lado e sai pelo outro
  const sd = Math.random() < .5 ? -1 : 1; p.ped = .3; p.pedS = sd; if (p.team === 0 && p === S.ctrl && !NET.guest) { conquista('elastico'); if (CNT('drib') >= 10) conquista('dribles10'); } if (foe) foe.stun = Math.max(foe.stun, .85); setMsg('Elástico!', .8); if (p.team === 0) { hlMark('drible'); escEv('elastico'); } sCrowd(.3); if (talvez) talvez(.8, 'elastico'); return;
 }
 p.burst = .45;
}
function toqueLongo(p) {
 const b = S.b, fx = Math.cos(p.dir), fy = Math.sin(p.dir); if (b.o !== p) return;
 for (const o of S.P) { if (o.team === p.team) continue; const dx = o.x - p.x, dy = o.y - p.y, d = hyp(dx, dy); if (d < 150 && (dx * fx + dy * fy) / (d || 1) > .3) return; }
 const L = 120 + p.d.at.vel * .6, tx = cl(b.x + fx * L, 30, W - 30), ty = cl(b.y + fy * L, 30, H - 30);
 kick(p, tx, ty, 270 + p.d.at.vel * 1.1, 0); b.want = p; b.tl = p; p.recv = 1.4; p.burst = Math.max(p.burst, .55); p.sbT = -1.2;
 if (p === S.ctrl && p.team === 0) { if (talvez) talvez(.45, 'arrancada'); if (p.team === 0) escEv('tl'); }
}
function voleioQuer(p) {
 const b = S.b; if ((p === S.ctrl && p.team === 0 && !S.coach) || (p === S.ctrl2 && NET.host)) return !!((p.buf && p.buf.k === 'A') || (p === S.ctrl && HOLD.A));
 if (b.want !== p) return false; if (b.vAi == null) b.vAi = Math.random() < .4; return b.vAi;
}
// bola alta chegando na área: de frente para o gol é voleio; de costas, bicicleta (com câmera lenta)
function voleio(p) {
 const b = S.b, gx = goalX(p), ag = Math.atan2(H / 2 - p.y, gx - p.x), costas = Math.cos(ag - p.dir) < -.05 && b.h > 30, c = p.d.at.chu; p.buf = null;
 const ty = H / 2 + rnd(-1, 1) * GW * .44 * (1.35 - c / 100); b.h = Math.max(b.h, 22);
 kick(p, gx, ty, 640 + c * 2 + rnd(-20, 20), costas ? 70 : 30); b.tipo = costas ? 'bic' : 'vol'; p.ka = .35; p.dir = costas ? ag + Math.PI : ag;
 if (costas) { p.bic = .8; S.lento = .9; } setMsg(costas ? 'BICICLETA!' : 'De voleio!', 1.1); sCrowd(.6); if (narrate) narrate(costas ? 'bicicleta' : 'voleio');
 if (p.team === 0) hlMark(costas ? 'bic' : 'vol');
}
// puxada: pisa na bola, puxa para trás e sai para o outro lado
function puxada(p) {
 if (p.bc > 0) return; p.bc = 1.3 * (1.6 - p.d.at.dri / 100); const a = p.dir + Math.PI; p.dir = Math.atan2(Math.sin(a), Math.cos(a)); p.vx *= -.25; p.vy *= -.25; p.prot = Math.max(p.prot, .45); p.toqT = .14;
 for (const o of S.P) if (o.team !== p.team && o.role !== 'gk' && hyp(o.x - p.x, o.y - p.y) < 80) o.stun = Math.max(o.stun || 0, .25 + p.d.at.dri / 400);
 sSwoosh(); setMsg('Puxada!', .8); sCrowd(.25); if (p.team === 0) { escEv('puxada'); if (talvez) talvez(.5, 'corte'); escEv('corte'); hlMark('drible'); }
}
// carrinho da máquina: só como último recurso — o atacante já passou (ou vai passar) por ele, está correndo e indo para o gol, e não há outro defensor para cobrir
function carrinhoUltimo(p, o) {
 if ((S.slCd || 0) > 0) return false; const v = hyp(o.vx, o.vy); if (v < 150) return false;
 const ux = o.vx / v, uy = o.vy / v, fr = ((p.x - o.x) * ux + (p.y - o.y) * uy) / (hyp(p.x - o.x, p.y - o.y) || 1); if (fr > .35) return false; // ainda está na frente: dá para marcar em pé
 const gx = goalX(o), dg = Math.abs(gx - o.x); if (dg > 900) return false; // longe do gol não vale o risco
 const cobre = S.P.some(q => q.team === p.team && q !== p && q.role !== 'gk' && (q.x - o.x) * Math.sign(gx - o.x) > 0 && Math.abs(q.y - o.y) < 260 && hyp(q.x - o.x, q.y - o.y) < 420);
 return !cobre;
}
function startSlide(p, a) { if (p.lc > 0) return; const v = 430 * (.9 + p.d.at.vel * .002); p.slide = .55; p.lc = 1.6; p.slid = false; p.dir = a; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; sSwoosh(); }

// toque/segurar: CHUTE e PASSE
function throughPass(p, r, mx, my, m) {
 const b = S.b, pw = r.t < TAP ? .45 : powOf(r.t), [dx, dy] = m > .2 ? [mx / m, my / m] : [sgn(p), 0];
 const t = coneTarget(p, dx, dy) || bestPass(p, dx, dy); const s = sgn(p);
 if (!t) { kick(p, b.x + dx * 100, b.y + dy * 100, 380 + pw * 360, pw > .6 ? 200 : 60); return; }
 const lead = 110 + pw * 130, tx = cl(t.x + s * lead, 40, W - 40), ty = cl(t.y + (t.vy || 0) * .3, 40, H - 40), d = hyp(tx - b.x, ty - b.y), lob = pw > .6 || d > 360;
 kick(p, tx, ty, lob ? cl(d * 1.05 + 70, 280, 840) : cl(d * 1.2 + 140, 300, 920), lob ? 230 : 0); b.want = t; t.recv = 2.2; if (t.team === HUMT && t !== outroH()) S.ctrl = t;
}
function doRelease(p, r, mx, my, m, pen) {
 const b = S.b;
 if (S.ph === 'sp' && S.sp && S.sp.type === 'ck' && S.ckAim && p.team === 0) { ckCross(p, S.ckAim.x, S.ckAim.y); return; }
 if (pen && r.k === 'B' && p.team === 0 && S.parGk == null && !S.parNao) { paradinha(p); return; }
 if (r.k === 'F') { throughPass(p, r, mx, my, m); return; }
 if (r.k === 'A') {
  if (S.ph === 'sp' && S.sp && S.sp.type === 'fk' && S.sp.dir && S.fkAim) { const A = S.fkAim, pw = A.h < 20 ? .25 : .35 + (Math.max(A.h, 32) - 32) / 32 * .5; fkKick(p, A.y, cl(pw, .25, .85)); return; }
  if (S.ph === 'sp' && S.sp && S.sp.type === 'fk' && S.sp.dir) { const pw = r.t < TAP ? .55 : powOf(r.t), gx = goalX(p), side = Math.sign(b.y - H / 2) || 1, [dx, dy] = m > .15 ? aimDir(p, 'A', mx, my, m) : [Math.sign(gx - b.x), 0]; let yG = m > .15 && dx * (gx - b.x) > 0 ? b.y + dy / dx * (gx - b.x) : H / 2 - side * GW * .32; fkKick(p, cl(yG, H / 2 - GW * .9, H / 2 + GW * .9), pw); return; }
  if (pen) { const pw = r.t < TAP ? .45 : powOf(r.t), lat = penLat({ x: mx, y: my }, p.team === 1 && NET.host), ly = Math.abs(lat) < .3 ? 0 : Math.sign(lat) * Math.min(1, .6 + Math.abs(lat) * .4); penKick(p, ly, pw); return; }
  if (r.t < TAP) { if (Math.abs(goalX(p) - p.x) < 520) { const c = p.d.at.chu, gk = S.P.find(q => q.role === 'gk' && q.team !== p.team), gx = goalX(p);
    // cavadinha: goleiro adiantado e perto da bola
    if (gk && !gk.hands && hyp(gk.x - b.x, gk.y - b.y) < 190 && Math.abs(gk.x - gx) > 55 && Math.abs(gx - b.x) < 330) { shotChip(p); return; }
    if (false) { const ty = H / 2 + rnd(-1, 1) * GW * .2, d = hyp(gx - b.x, ty - b.y), dk = hyp(gk.x - b.x, gk.y - b.y) + 25;
     // escolhe velocidade e altura para passar por cima do goleiro e cair abaixo do travessão
     let bv = 300, bh = 420; for (let v = 600; v >= 280; v -= 20) { const tg = d * 1.12 / v, vh = (38 + 475 * tg * tg) / tg, tk = dk * 1.05 / v, hk = vh * tk - 475 * tk * tk; bv = v; bh = vh; if (hk >= 82) break; }
     kick(p, gx, ty, bv, bh); if (Math.random() < (.62 + p.d.at.chu / 400) * cl((300 - Math.abs(gx - b.x)) / 100, .15, 1)) gk.stun = Math.max(gk.stun || 0, .75 + p.d.at.chu / 400); cavGk(gk, gx); setMsg('Cavadinha!', .9); if (narrate) narrate('cavadinha'); return; }
    const ty = Math.abs(my) > .3 ? H / 2 + cl(my, -1, 1) * GW * .38 : farCorner(p), dist = Math.abs(gx - b.x);
    // colocado com efeito: mira por fora da trave e a bola curva para dentro
    if (dist > 160) { shotCurl(p, my, true); }
    else kick(p, gx, ty + rnd(-1, 1) * .05 * (1.35 - c / 100) * GW, 610 + c * 2 + rnd(-15, 15), rnd(20, 100)); } else { const a = m > .12 ? Math.atan2(my, mx) : p.dir; kick(p, b.x + Math.cos(a) * 100, b.y + Math.sin(a) * 100, 600, 160); } }
  else { const pw = powOf(r.t), [dx, dy] = aimDir(p, 'A', mx, my, m), c = p.d.at.chu; kick(p, b.x + dx * 100, b.y + dy * 100, 430 + pw * (330 + c * 1.9), pw > .6 ? (pw - .6) * 520 : pw * 40); if (pw > .85) { setMsg('Bomba!', .7); } if (pw > .5 && p.team === 0) escEv('forte'); }
 } else {
  if (r.t < TAP) { const t = m > .12 ? bestPass(p, mx, my) : bestPass(p, Math.cos(p.dir), Math.sin(p.dir)); if (t) passTo(p, t); }
  else { const pw = powOf(r.t), [dx, dy] = aimDir(p, 'B', mx, my, m), t = coneTarget(p, dx, dy); if (t) passTo(p, t, pw > .7); else kick(p, b.x + dx * 100, b.y + dy * 100, 280 + pw * 420, pw > .6 ? (pw - .6) * 600 : 0); }
 }
}
function aimUpdate(p, mx, my, m, pen) {
 S.aim = null; if (S.b.o !== p) return;
 let k = HOLD.A && HOLD.A.own ? 'A' : HOLD.B && HOLD.B.own ? 'B' : HOLD.F && HOLD.F.own ? 'B' : null; if (!k) return;
 const ti = S.ph === 'sp' && S.sp && S.sp.type === 'ti'; if (ti) { if (k === 'A') k = 'B'; if (my * (S.sp.y < H / 2 ? 1 : -1) < 0) { mx = 0; my = 0; m = 0; } }
 const t = (performance.now() - (HOLD[k] || HOLD.A || HOLD.F).t0) / 1000; if (t <= TAP && !(pen && k === 'A')) return;
 let d; if (pen && k === 'A') { const lat = penLat({ x: mx, y: my }, p.team === 1 && NET.host), ly = Math.abs(lat) < .3 ? 0 : Math.sign(lat) * Math.min(1, .6 + Math.abs(lat) * .4), tx = goalX(p) - S.b.x, ty = H / 2 + ly * GW * .44 - S.b.y, l = hyp(tx, ty); d = [tx / l, ty / l]; } else d = aimDir(p, k, mx, my, m);
 S.aim = { k, pw: powOf(Math.max(t, TAP + .01)), dx: d[0], dy: d[1], tgt: k === 'B' ? coneTarget(p, d[0], d[1]) : null };
}
// chute vindo no corpo do goleiro: agacha (rasteira), encaixa (meia altura) ou salta e espalma (alta)
function gkCorpo(p) {
 if (p.dv || p.sv || p.role !== 'gk') return false; const b = S.b, s = sgn(p), gx = ownX(p) + s * 30;
 if (b.o || !b.shot || b.shot.team === p.team || b.vx * s > -300) return false;
 const t = (p.x - b.x) / b.vx; if (!(t > 0 && t < .32) || Math.abs(b.y + b.vy * t - p.y) > 26) return false;
 const h = Math.max(0, b.h + b.vh * t - 475 * t * t); if (h > BAR + 2) return false;
 p.sv = { k: h < 13 ? 'chao' : h < 40 ? 'enc' : 'esp', t: 0, at: t, fx: false }; return true;
}
function gkDive(p, my) {
 if (p.dv || p.lc > 0) return; const b = S.b, side = Math.abs(my) > .25 ? Math.sign(my) : Math.sign(b.y + b.vy * .3 - p.y) || 1;
 p.dv = { t: .62, dur: .62, y: cl(p.y + side * 100, GT - 25, GB + 25), side }; p.lc = 1.1; sSwoosh();
}
function human(p, dt) {
 const b = S.b, { x: mx, y: my } = inputVec(), m = hyp(mx, my), own = b.o === p;
 p.spr = false;
 if (p.dv) { if (p.dv.t > 0) seek(p, p.x, p.dv.y, 380, dt); else steer(p, 0, 0, dt, 10); S.aim = null; return; }
 if (p.role === 'gk') { gkCorpo(p); if (p.sv && b.o !== p && p.sv.t < p.sv.at + .35) { steer(p, 0, 0, dt, 12); S.aim = null; return; } }
 if (busy(p)) { if (!p.slide) steer(p, 0, 0, dt); S.aim = null; return; }
 if (p.lunge <= 0) {
  const corre = (HOLD.R && performance.now() - HOLD.R.t0 > 150) || HOLD.P || m > .9; p.corria = p.sprA; p.sprA = !!(HOLD.R && performance.now() - HOLD.R.t0 > 150);
  if (HOLD.P && !own && b.o && b.o.team !== p.team && p.role !== 'gk') { // PRESSIONAR: corre no dono da bola e dá o bote
   const o = b.o, d = hyp(o.x - p.x, o.y - p.y); p.spr = p.d.sta > .12; seek(p, o.x + o.vx * .2, o.y + o.vy * .2, spd(p, 200) * 1.13, dt); S.idle = 0;
   if (d < 52 && p.lc <= 0) { const a = Math.atan2(o.y - p.y, o.x - p.x); p.lunge = .28; p.lc = 1; p.vx = Math.cos(a) * 370; p.vy = Math.sin(a) * 370; p.dir = a; }
  } else if (HOLD.P && !b.o && p.role !== 'gk') { seek(p, b.x + b.vx * .2, b.y + b.vy * .2, spd(p, 200) * 1.13, dt); p.spr = p.d.sta > .12; }
  else if (!b.o && b.want === p && p.recv > 0) { const v = spd(p, 200) * 1.08, [tx, ty] = meetBall(p, v); p.spr = p.d.sta > .12; seek(p, tx, ty, v, dt); S.idle = 0; }
  else if (m > .12) { p.spr = corre && p.d.sta > .12; const vira = own ? Math.cos(Math.atan2(my, mx) - p.dir) : 1, s = spd(p, 200) * (own ? .9 : 1) * Math.min(1, m) * (p.spr ? 1.13 : 1) * (p.burst > 0 ? 1.35 : 1) * (p.ped > .15 ? .8 : 1) * (vira < -.2 ? .55 : vira < .4 ? .8 : 1) ** MOLK().br; const ac = hyp(p.vx, p.vy) > s ? 10 : (own ? 5 + p.d.at.dri / 40 : 6.5 + p.d.at.vel / 50) * MOLK().ac; steer(p, mx / m * s, my / m * s, dt, ac); S.idle = 0;
   const tlOk = !S.esc || (ESC_P[S.esc.i] || [])[0] === 'tl'; if (tlOk && own && p.sprA && !p.corria && m > .6 && p.kc <= 0 && S.ph === 'play' && !S.sp) toqueLongo(p);
   p.sbT = own && p.spr && hyp(p.vx, p.vy) > 170 && S.ph === 'play' ? (p.sbT || 0) + dt : Math.min(0, p.sbT || 0) + (own ? 0 : dt); if (tlOk && (p.sprA || S.esc) && p.sbT > .9 && own && p.kc <= 0 && !S.sp) toqueLongo(p); /* só segurando CORRER (ou na aula do toque longo): com o joystick no fim a bola fica colada no pé */
   if (own && vira < -.2 && hyp(p.vx, p.vy) > 90 && !(p.corteCd > performance.now())) { p.corteCd = performance.now() + 2500; if (talvez) talvez(.4, 'corte'); if (p.team === 0) escEv('corte'); } }
  else { if (own) { let fo = null, fd = 75; for (const o of S.P) if (o.team !== p.team && o.role !== 'gk') { const d = hyp(o.x - p.x, o.y - p.y); if (d < fd) { fd = d; fo = o; } } if (fo) { const aw = Math.atan2(p.y - fo.y, p.x - fo.x), dd = Math.atan2(Math.sin(aw - p.dir), Math.cos(aw - p.dir)); p.dir += cl(dd, -6 * dt, 6 * dt); p.shield = .2; } }
   S.idle += dt; if (!b.o && (b.want === p || (S.D.as && S.idle > .6 && dB(p) < 240))) seek(p, b.x + b.vx * .2, b.y + b.vy * .2, spd(p, 200), dt); else steer(p, 0, 0, dt, 9); }
 }
 const agora = performance.now() / 1000;
 if (own && p.buf) { const k = p.buf.k, rt = p.buf.rt || 0, ok = agora - p.buf.t < (p.buf.lg ? 1.6 : .8); p.buf = null;
  if (ok) { if ('CEVHD'.includes(k)) skill(p, k, mx, my); else { doRelease(p, { k, t: rt, own: true }, mx, my, m); S.bufFeito = { k, t: agora }; } return; } }
 for (const k of S.press) {
  if (own) { if ('CEVHD'.includes(k)) skill(p, k, mx, my); continue; }
  if ('EVH'.includes(k)) { if (!b.o && (b.want === p || (b.last && b.last.team === p.team && dB(p) < 260))) p.buf = { k, t: agora }; continue; }
  const nossa = !b.o && (b.want === p || (b.last && b.last.team === p.team && dB(p) < 260));
  if (nossa) { if (!(HOLD[k] && HOLD[k].own)) p.buf = { k, t: agora }; continue; } // apertou antes da bola chegar: guarda para quando dominar
  const a = m > .12 ? Math.atan2(my, mx) : Math.atan2(b.y - p.y, b.x - p.x);
  if (k === 'A' && p.lc <= 0) { p.lunge = .28; p.lc = .9; p.vx = Math.cos(a) * 370; p.vy = Math.sin(a) * 370; p.dir = a; }
  if (k === 'B') switchNear();
  if (k === 'C') { if (p.role === 'gk') gkDive(p, my); else startSlide(p, a); }
 }
 for (const r of S.rels) { if (S.bufFeito && S.bufFeito.k === r.k && agora - S.bufFeito.t < 3) { S.bufFeito = null; continue; } if (b.o === p && r.own) doRelease(p, r, mx, my, m); else if (r.own && !b.o && b.want === p) p.buf = { k: r.k, t: agora, rt: r.t, lg: 1 }; }
 aimUpdate(p, mx, my, m);
}
// saída de bola e tiro de meta: adversário espera longe até a bola rolar
function holdOff(p, dt) {
 const r = S.restart, b = S.b; let tx = p.x, ty = p.y;
 if (r.box) { const inBox = (r.team ? p.x > W - BXD - 10 : p.x < BXD + 10) && Math.abs(p.y - H / 2) < BXW + 10; if (inBox) tx = r.team ? W - BXD - 25 : BXD + 25; }
 else { tx = p.team ? Math.max(tx, W / 2 + 12) : Math.min(tx, W / 2 - 12); const d = hyp(tx - W / 2, ty - H / 2); if (d < CCR + 20) { const a = Math.atan2(ty - H / 2, tx - W / 2 + (p.team ? 1 : -1)); tx = W / 2 + Math.cos(a) * (CCR + 20); ty = H / 2 + Math.sin(a) * (CCR + 20); } }
 const d = hyp(tx - b.x, ty - b.y); if (d < 100) { const a = Math.atan2(ty - b.y, tx - b.x); tx = b.x + Math.cos(a) * 100; ty = b.y + Math.sin(a) * 100; }
 seek(p, cl(tx, PR, W - PR), cl(ty, PR, H - PR), spd(p, 190), dt);
}
// saída de bola: o time que sai espera no próprio campo até a bola ser tocada
function holdOwn(p, dt) {
 const tx = p.team ? Math.max(p.hx, W / 2 + 14) : Math.min(p.hx, W / 2 - 14);
 if (hyp(tx - p.x, p.hy - p.y) < 8) return steer(p, 0, 0, dt);
 seek(p, tx, p.hy, spd(p, 120), dt);
}
function ai(p, dt) {
 if (S.restart && p.team !== S.restart.team && p.role !== 'gk') return holdOff(p, dt);
 if (S.restart && S.restart.ko && p.team === S.restart.team && p !== S.restart.p && p.role !== 'gk') return holdOwn(p, dt);
 if (busy(p)) { if (!p.slide) steer(p, 0, 0, dt); return; }
 if (p.lunge > 0) return;
 if (S.esc && p.team === 1 && p.role !== 'gk' && S.b.o !== p && !(S.restart && S.restart.p === p)) { seek(p, p.hx, p.hy, 70, dt); return; } // escolinha: o adversário só fica parado
 if (p.role === 'gk') return keeper(p, dt);
 const b = S.b, s = sgn(p), sp = spd(p, p.team ? 195 * S.D.ai : 190), own = b.o ? b.o.team : -1;
 if (b.o === p) return carry(p, dt, sp);
 if (b.want === p) { const [tx, ty] = meetBall(p, sp); seek(p, tx, ty, sp * 1.05, dt); return; }
 if (own === p.team && p.role !== 'def' && b.o && b.o !== p) { p.runT = (p.runT || rnd(1, 3)) - dt; if (p.runT <= 0) { p.runT = rnd(3, 6); p.runA = Math.random() < .45 ? rnd(1.1, 1.8) : 0; p.runS = p.hy < H / 2 ? 1 : -1; } if (p.runA > 0) { p.runA -= dt; seek(p, offCap(p, p.x + s * 260), cl(p.y + p.runS * 120, 60, H - 60), sp * 1.12, dt); return; } }
 if (own === p.team) { seek(p, offCap(p, cl(p.hx + s * 200 + (b.x - W / 2) * .3, 60, W - 60)), cl(p.hy * .6 + b.y * .4 + (p.hy < H / 2 ? -40 : 40), 40, H - 40), sp * .85, dt); return; }
 if (S.ch[p.team] === p && (p.team === 1 || dB(p) < 150)) {
  const o = b.o;
  if (o && p.team === 1 && p.lc <= 0 && hyp(o.x - p.x, o.y - p.y) < 70 && carrinhoUltimo(p, o) && Math.random() < dt * S.D.sl) { S.slCd = 7; startSlide(p, Math.atan2(o.y + o.vy * .15 - p.y, o.x + o.vx * .15 - p.x)); return; }
  seek(p, o ? o.x : b.x + b.vx * .25, o ? o.y : b.y + b.vy * .25, sp, dt); return;
 }
 let tx = p.hx + (b.x - W / 2) * .45 - (own === -1 ? 0 : s * 30), ty = p.hy * .65 + b.y * .35;
 if (p.role === 'def') tx = s > 0 ? Math.min(tx, b.x - 30) : Math.max(tx, b.x + 30);
 seek(p, cl(tx, 40, W - 40), cl(ty, 30, H - 30), sp * .8, dt);
}
function carry(p, dt, sp) {
 const D = S.D, s = sgn(p), gx = goalX(p), dg = hyp(gx - p.x, H / 2 - p.y);
 let opp = null, od = 1e9; for (const o of S.P) if (o.team !== p.team) { const d = hyp(o.x - p.x, o.y - p.y); if (d < od) { od = d; opp = o; } }
 if (opp && od < 45 && Math.random() < dt * 1.5 * p.d.at.dri / 100) dribble(p);
 if (dg > 420 && (!opp || od > 170) && p.kc <= 0 && Math.random() < dt * .35) { toqueLongo(p); if (S.b.o !== p) return; }
 p.think -= dt;
 if (p.think <= 0) {
  p.think = (p.team ? D.re : .3) + rnd(0, .25);
  if (dg < (p.team ? 230 + p.d.at.chu * 1.1 * D.ai : 300)) { shoot(p, rnd(-1, 1), p.team ? D.err : .1, rnd(0, 150)); return; }
  if (od < 70 && Math.random() < .55) { const t = bestPass(p, s, 0, .3); if (t) { passTo(p, t); return; } }
  if (Math.random() < .06) { const t = bestPass(p, s, 0, 1.6); if (t) { passTo(p, t, Math.random() < .3); return; } }
 }
 let ty = H / 2 + (p.y - H / 2) * .5;
 if (opp && od < 110 && (opp.x - p.x) * s > -10) ty += (p.y < opp.y ? -1 : 1) * 90;
 seek(p, gx, cl(ty, 40, H - 40), sp * .9 * (p.burst > 0 ? 1.35 : 1), dt);
}
function keeper(p, dt) {
 const b = S.b, s = sgn(p), ox = ownX(p), gx = ox + s * 30, rm = (p.team ? S.D.gk : S.D.my) * p.d.at.gk / 80;
 if (p.dv) { if (p.dv.t > 0) seek(p, p.x, p.dv.y, p.team ? 250 + 130 * S.D.gk : 380, dt); else steer(p, 0, 0, dt, 10); return; }
 if (S.dive && S.dive.gk === p && S.dive.t > 0) { seek(p, p.x, S.dive.y, 340, dt); return; }
 if (p.sv && b.o !== p && p.sv.t < p.sv.at + .35) { steer(p, 0, 0, dt, 12); return; } // parado firme para defender no corpo
 if (!b.o && b.shot && b.shot.team !== p.team && b.vx * s < -300) { const t = (gx - b.x) / b.vx; if (t > 0 && t < .42) { const yAt = b.y + b.vy * t; if (Math.abs(yAt - p.y) > 24 && Math.abs(yAt - H / 2) < GW * .75) { const acc = NET.on ? .5 : p.team ? ({ f: .3, m: .5, d: .72 }[opt.d] || .5) : rm * .85, err = Math.random() < acc ? 0 : (Math.random() < .5 ? -1 : 1) * rnd(45, 80); p.dv = { t: .55, dur: .55, y: cl(yAt + err, GT - 20, GB + 20), side: Math.sign(yAt - p.y) || 1 }; sSwoosh(); return; } } }
 if (!b.o && b.shot && b.shot.team !== p.team && b.vx * s < -300 && !p.dv) {
  // a bola já passou: ele se estica atrás dela só para enfeitar (não toca na bola, não muda o gol)
  if ((b.x - p.x) * s < 2 && Math.abs(b.y - p.y) > 18 && Math.abs(b.y - H / 2) < GW * 1.3) { p.dv = { t: .5, dur: .5, y: cl(b.y + b.vy * .1, GT - 30, GB + 30), side: Math.sign(b.y - p.y) || 1, fx: true }; sSwoosh(); return; }
  gkCorpo(p); // bola no corpo: agacha, encaixa ou espalma
 }
 if (b.o === p) { p.hold -= dt; seek(p, gx + s * 25, H / 2, 90, dt); if (p.hold <= 0) { const t = bestPass(p, s, 0); if (t) passTo(p, t); else kick(p, p.x + s * 400, rnd(150, H - 150), 620, 200); } return; }
 let tx = gx, ty = H / 2 + (b.y - H / 2) * .55;
 if (!b.o && b.vx * s < -60) { const t = (gx - b.x) / b.vx; if (t > 0 && t < 1.5) ty = b.y + b.vy * t; }
 if (Math.abs(b.x - ox) < 170 && Math.abs(b.y - H / 2) < 190 && (!b.o || b.o.team !== p.team) && hyp(b.vx, b.vy) < 300) { tx = b.x; ty = b.y; }
 const x1 = ox + s * PR, x2 = ox + s * 150;
 seek(p, cl(tx, Math.min(x1, x2), Math.max(x1, x2)), cl(ty, GT - 30, GB + 30), (p.team ? 185 : 200) * (.8 + .3 * rm), dt);
}
function move(dt) {
 const play = S.ph === 'play';
 for (const p of S.P) {
  if (p.slide > 0) { const f = Math.exp(-2.4 * dt); p.vx *= f; p.vy *= f; } if (p.bic > 0) p.bic -= dt; if (p.dom > 0) p.dom -= dt * 1.5; if (p.toqT > 0) p.toqT -= dt; if (p.shield > 0) p.shield -= dt;
  p.x = cl(p.x + p.vx * dt, PR, W - PR); p.y = cl(p.y + p.vy * dt, PR, H - PR);
  if (p.role === 'gk' && p === S.ctrl) { p.x = p.team ? cl(p.x, W - BXD, W - PR) : cl(p.x, PR, BXD); p.y = cl(p.y, GT - 60, GB + 60); }
  const sp = hyp(p.vx, p.vy); if (sp > 25 && p.lunge <= 0 && p.slide <= 0) { const td = Math.atan2(p.vy, p.vx); if (!play) p.dir = td; else { const dd = Math.atan2(Math.sin(td - p.dir), Math.cos(td - p.dir)), tr = (S.b.o === p ? 7.5 + p.d.at.dri / 22 : 12) * (1.3 - Math.min(sp, 260) / 500) * (S.b.o === p && p.spr ? .75 : 1) * MOLK().t; p.dir = Math.atan2(Math.sin(p.dir + cl(dd, -tr * dt, tr * dt)), Math.cos(p.dir + cl(dd, -tr * dt, tr * dt))); } }
  if (play) p.d.sta = cl(p.d.sta - dt * (S.clima === 'calor' ? 1.6 : 1) * (sp / 210) ** 2 * (p.spr ? 2 : 1) * 1.4 / S.dur + (sp < 50 ? dt * .4 / S.dur : 0), .05, 1);
 }
 for (let i = 0; i < S.P.length; i++) for (let j = i + 1; j < S.P.length; j++) { const a = S.P[i], c = S.P[j], dx = c.x - a.x, dy = c.y - a.y, d = hyp(dx, dy) || .01, m = PR * 2 - d; if (m > 0) { const ux = dx / d * m / 2, uy = dy / d * m / 2; a.x -= ux; a.y -= uy; c.x += ux; c.y += uy; if (play && !S.esc && a.team !== c.team && (S.b.o === a || S.b.o === c)) { const o = S.b.o, f = Math.exp(-dt * 2.2); o.vx *= f; o.vy *= f; } } }
}
/* --- faltas, carrinho e cartões --- */
function resolveSlide(sl, car) {
 const behind = Math.cos(sl.dir) * Math.cos(car.dir) + Math.sin(sl.dir) * Math.sin(car.dir) > .45;
 const pf = (behind ? .72 : .22) * (1.35 - sl.d.at.def / 100) * (sl.team === 0 ? S.D.fk : 1);
 if (Math.random() < pf) return foul(sl, car, true, behind);
 const b = S.b; b.o = null; b.vx = Math.cos(sl.dir) * 240; b.vy = Math.sin(sl.dir) * 240; b.vh = 40; b.h = .1; b.last = sl; b.want = null; if (sl.team === 0 && !NET.guest) conquista('carrinho');
 car.stun = .7; car.fall = .7; car.sc = .8; sTackle();
 if (sl.team === 0) { setMsg('Que carrinho!', 1); if (talvez) talvez(.6, 'carrinho'); }
}
function foul(fl, vi, slide, behind, peloVar) {
 if (fl && fl.team === 1 && !NET.guest && !S.treino && Math.random() < .7) setTimeout(vaia, 250);
 const b = S.b, vt = vi.team, x = cl(vi.x, 30, W - 30), y = cl(vi.y, 20, H - 20);
 const inBox = Math.abs(y - H / 2) < BXW && (vt === 0 ? x > W - BXD : x < BXD);
 // às vezes o juiz não vê o pênalti: o jogo segue e o VAR chama logo depois
 if (inBox && !peloVar && !S.varPen && S.ph === 'play' && Math.random() < .3) { vi.stun = 1.1; vi.fall = 1.1; sTackle(); S.varPen = { fl, vi, slide, behind, t: 2.4, x: vi.x, y: vi.y, fr: recRef() }; return; }
 /* o juiz vê a falta de longe: perto da linha da área ele pode errar (dentro x fora). O VAR corrige depois. */
 const pxj = x + rnd(-1, 1) * 70, pyj = y + rnd(-1, 1) * 70, refIn = Math.abs(pyj - H / 2) < BXW && (vt === 0 ? pxj > W - BXD : pxj < BXD), errouArea = !peloVar && S.ph === 'play' && refIn !== inBox;
 S.st.fal[fl.team]++; S.restart = null; vi.stun = Math.max(vi.stun, 1.1); vi.fall = Math.max(vi.fall, peloVar ? 0 : 1.1); sWhistle(1); if (!peloVar) sTackle();
 Object.assign(b, { o: null, vx: 0, vy: 0, vh: 0, h: 0, want: null });
 let col = ''; const r = Math.random();
 if (slide && behind) { if (r < .08) col = 'red'; else if (r < .68) col = 'yellow'; } else if (slide) { if (r < .25) col = 'yellow'; } else if (r < .05) col = 'yellow';
 /* último homem: impediu um gol claro -> era vermelho. Às vezes o juiz só dá amarelo e o VAR chama. Vermelho exagerado o VAR também cancela. */
 const sv = vt === 0 ? 1 : -1, ultimo = fl.role !== 'gk' && Math.abs((vt === 0 ? W : 0) - x) < 700 && (b.o === vi || hyp(b.x - vi.x, b.y - vi.y) < 90) && !S.P.some(q => q.team === fl.team && q.role !== 'gk' && q !== fl && (q.x - x) * sv > 0);
 let rev = null;
 if (!peloVar && S.ph === 'play') {
  if (ultimo && col !== 'red') { if (Math.random() < .5) col = 'red'; else { col = 'yellow'; rev = { kind: 'vermelho', fl }; } }
  else if (col === 'red' && !ultimo && Math.random() < .45) rev = { kind: 'amarelo', fl };
 }
 if (col === 'yellow' && ++fl.d.y >= 2) { col = 'red2'; if (rev && rev.kind === 'vermelho') rev = null; }
 if (col) S.cards = (S.cards || 0) + 1;
 if (col && col !== 'yellow') fl.d.red = true;
 S.sp = { type: (errouArea ? refIn : inBox) ? 'pen' : 'fk', team: vt, x, y, off: col && col !== 'yellow' ? fl : null };
 S.varRev = errouArea ? { kind: inBox ? 'dentroArea' : 'foraArea', team: vt, x, y, vl: [vt === 0 ? W - BXD : BXD, x, y], foco: [x, y], fr: recRef(), fl, vi } : rev ? Object.assign(rev, { x, y, foco: [x, y], fr: recRef(), vi }) : null;
 S.ph = 'foul'; S.pt = col ? 2.6 : 1.6; S.aim = null;
 S.ref.cardT = col ? 2.4 : 0; S.ref.col = col === 'yellow' ? '#ffd400' : '#e3001b';
 const penJ = S.sp.type === 'pen'; setMsg(penJ ? 'PÊNALTI!' : 'Falta!', S.pt, penJ ? (peloVar ? '📺 O VAR mostrou a falta' : '') : vt === 0 ? 'Falta a seu favor' : 'Falta contra você');
 if (col) showCard(col, fl);
 if (penJ) { speak('Pênalti!'); sCrowd(.6); } else if (narrate) narrate(col === 'yellow' ? 'amarelo' : col ? 'falta' : 'falta');
 try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
}
function removePlayer(p) {
 const i = S.P.indexOf(p); if (i < 0) return; S.P.splice(i, 1); S.sent[p.team]++;
 if (p.m) { pRoot.remove(p.m.g); disposeTree(p.m.g); }
 if (S.ctrl === p) S.ctrl = nearest(0) || S.P.find(q => q.team === 0);
 if (S.ctrl2 === p) S.ctrl2 = nearest(CT2(), outroH()) || S.P.find(q => q.team === CT2() && q !== S.ctrl);
 if (S.b.o === p) S.b.o = null; hud();
}
function setupSP() {
 const sp = S.sp, b = S.b, vt = sp.team; S.offs = null; S.varOff = null; S.varFalta = null; S.quase = null; if (sp.off) removePlayer(sp.off);
 S.rec = [];
 if (sp.type === 'gk') { S.sp = null; S.ph = 'play'; goalKick(vt); return; }
 const atk = S.P.filter(p => p.team === vt && p.role !== 'gk'), def = S.P.filter(p => p.team !== vt);
 const s = vt === 0 ? 1 : -1, gx = vt === 0 ? W : 0, ti = sp.type === 'ti', ck = sp.type === 'ck';
 if (sp.type === 'pen') { sp.x = gx - s * PSP; sp.y = H / 2; }
 S.ckAim = ck ? { x: gx - s * 150, y: H / 2 + (sp.y < H / 2 ? -30 : 30), gx, s } : null; S.ckCam = ck && vt === 0 && !NET.on && !S.coach ? S.ckAim : null;
 const taker = sp.tk && S.P.includes(sp.tk) ? sp.tk : ti ? atk.slice().sort((p, q) => hyp(p.x - sp.x, p.y - sp.y) - hyp(q.x - sp.x, q.y - sp.y))[0]
  : atk.slice().sort((a, c) => ck ? c.d.at.pas - a.d.at.pas : c.d.at.chu - a.d.at.chu)[0];
 if (!taker) { S.sp = null; S.ph = 'play'; return; }
 const a = ti ? Math.atan2(sp.y < H / 2 ? 1 : -1, s * .7) : Math.atan2(H / 2 - sp.y, gx - sp.x);
 for (const p of S.P) { p.vx = p.vy = 0; p.slide = p.lunge = p.burst = 0; p.prot = 99; p.sv = null; }
 S.wall = null; S.fkC = null; S.fkT = 0;
 if (ck) {
  const ord = atk.filter(p => p !== taker).sort((a, c) => ({ fwd: 0, mid: 1, def: 2 }[a.role] - { fwd: 0, mid: 1, def: 2 }[c.role])), mates = ord.slice(0, 6), YS = [-70, 60, -5, 115, -125, 160];
  mates.forEach((p, i) => { p.x = gx - s * (75 + (i % 3) * 50); p.y = H / 2 + YS[i % 6]; p.dir = s > 0 ? 0 : Math.PI; });
  ord.slice(6).forEach((p, i) => { p.x = W / 2 + s * 120; p.y = H / 2 + (i - 1.5) * 260; p.dir = s > 0 ? 0 : Math.PI; });
  const dd = def.filter(p => p.role !== 'gk');
  dd.forEach((p, i) => { const m = mates[i]; if (m) { p.x = m.x + s * 20; p.y = m.y + 14; } else { p.x = gx - s * (BXD + 60 + (i % 2) * 120); p.y = H / 2 + ((i * 210) % 840) - 420; } p.dir = s > 0 ? Math.PI : 0; });
  const g = def.find(p => p.role === 'gk'); if (g) { g.x = gx - s * (PR + 4); g.y = H / 2; }
 } else if (ti) {
  for (const p of def) { if (p.role === 'gk') continue; const dx = p.x - sp.x, dy = p.y - sp.y, d = hyp(dx, dy) || 1; if (d < 70) { p.x = sp.x + dx / d * 70; p.y = sp.y + dy / d * 70; } }
 } else if (sp.type === 'pen') {
  let i = 0; for (const p of S.P) {
   if (p === taker) continue;
   if (p.role === 'gk') { if (p.team !== vt) { p.x = gx - s * (PR + 2); p.y = H / 2; p.dir = s > 0 ? Math.PI : 0; } continue; }
   p.x = gx - s * (BXD + 30 + (i % 3) * 45); p.y = H / 2 - 330 + (i * 37) % 660; i++;
  }
 } else {
  for (const p of def) { if (p.role === 'gk') continue; const dx = p.x - sp.x, dy = p.y - sp.y, d = hyp(dx, dy) || 1; if (d < 80) { p.x = sp.x + dx / d * 80; p.y = sp.y + dy / d * 80; } }
  // só o batedor fica perto da bola: os companheiros se afastam para não atrapalhar a cobrança
  for (const p of atk) { if (p === taker) continue; const dx = p.x - sp.x, dy = p.y - sp.y, d = hyp(dx, dy) || 1, R0 = 190; if (d < R0) { const aa = d > 1 ? Math.atan2(dy, dx) : Math.atan2(H / 2 - sp.y, -s); p.x = sp.x + Math.cos(aa) * R0; p.y = sp.y + Math.sin(aa) * R0; } }
  sp.dir = Math.abs(gx - sp.x) < 540 && Math.abs(sp.y - H / 2) < 420;
  if (sp.dir) { // falta direta: barreira a 9,15 m (188) na linha da bola até o canto do goleiro, cobrindo a trave mais perto
   const side = Math.sign(sp.y - H / 2) || 1, wy = H / 2 + side * GW * .22, wa = Math.atan2(wy - sp.y, gx - sp.x), n = Math.abs(gx - sp.x) < 430 ? 4 : 3, WD = 188;
   const pool = def.filter(p => p.role !== 'gk').sort((p, q) => hyp(p.x - sp.x, p.y - sp.y) - hyp(q.x - sp.x, q.y - sp.y)), wall = pool.slice(0, n);
   wall.forEach((p, k) => { const o = (k - (n - 1) / 2) * (PR * 2 + 2); p.x = sp.x + Math.cos(wa) * WD - Math.sin(wa) * o; p.y = sp.y + Math.sin(wa) * WD + Math.cos(wa) * o; p.dir = wa + Math.PI; });
   S.wall = { P: wall, t: 0, Q: wall.map(p => [p.x, p.y]) }; S.fkC = { bx: sp.x, by: sp.y, gx }; S.fkAim = { y: H / 2 - side * GW * .3, h: 40 };
   for (const p of pool.slice(n)) { const d = hyp(p.x - sp.x, p.y - sp.y); if (d < WD + 20) { const aa = Math.atan2(p.y - sp.y, p.x - sp.x); p.x = sp.x + Math.cos(aa) * (WD + 20); p.y = sp.y + Math.sin(aa) * (WD + 20); } }
  } else { S.wall = null; S.fkC = null; }
 }
 for (const p of S.P) { p.x = cl(p.x, PR, W - PR); p.y = cl(p.y, PR, H - PR); }
 taker.dir = a; taker.x = sp.x - Math.cos(a) * OFF; taker.y = sp.y - Math.sin(a) * OFF;
 Object.assign(b, { x: sp.x, y: sp.y, vx: 0, vy: 0, h: 0, vh: 0, o: taker, want: null });
 sp.taker = taker; S.ph = 'sp'; S.pt = 1.4; S.spC = 0; lastMode = '';
 if (sp.type === 'pen') { S.penC = { bx: sp.x, by: sp.y, gx: vt === 0 ? W : 0 }; if (ctlOpt().pen === 'frontal') camSnap(); }
 if (vt === 1 && H2() && !NET.coop) S.ctrl2 = taker;
 S.gkSel = 0; if (sp.type === 'pen' && vt === 1 && !S.so) setMsg('Pênalti contra!', 1.8, penCamOn() ? 'Joystick para um lado escolhe o pulo do goleiro' : 'Joystick para cima ou para baixo escolhe o pulo');
 if (sp.dir) camSnap();
 if (vt === 0) { S.ctrl = taker; const M = { pen: ['Bata o pênalti!', 'Joystick para um lado escolhe o canto; no meio, bate no meio'], fk: sp.dir ? ['Falta perigosa!', 'Mova o ALVO amarelo com o joystick e toque em CHUTAR'] : ['Cobre a falta!', 'Segure CHUTE para mirar'], ck: ['Escanteio!', 'Mova o ALVO na área e toque em CHUTAR para cruzar. Aperte CHUTAR de novo para cabecear forte!'], ck0: ['Cobre o escanteio!', 'PASSE cruza na área'], ti: ['Cobre o lateral!', 'PASSE joga para um amigo'] }[sp.type]; if (!S.coach) setMsg(M[0], 1.8, M[1]); }
}
/* ================= VAR ================= */
function posGol() {
 const fk = S.rFk; S.rFk = null;
 if (S.treino) { if (fk && S.rec && S.rec.length > 30) { S.treino.rpl = true; startReplay({ fk, sp: .35 }); } else treinoProx(); return; }
 const gz = S.golaco; S.golaco = false;
 if (S.rec && S.rec.length > 30) { const cr0 = S.cabRec, ci0 = cr0 && S.b.tipo === 'cab' && !fk ? S.rec.indexOf(cr0.ref) : -1; if (ci0 > 0) { if (gz) albumSalva(S.ultQuem); S.cabRec = null; startReplay({ cab: { fr: ci0, x: cr0.x, y: cr0.y, gx: cr0.gx }, sp: .42 }); speak('Gol de cabeça! Olha o cabeceio!'); } else if (!fk && gz) { albumSalva(S.ultQuem); startReplay({ sp: .26, gol: 1 }); speak('Que golaço! Olha de novo, em câmera lenta!'); } else { const cr = S.cabRec, ci = cr && S.b.tipo === 'cab' && !fk ? S.rec.indexOf(cr.ref) : -1; if (ci > 0) startReplay({ cab: { fr: ci, x: cr.x, y: cr.y, gx: cr.gx }, sp: .42 }); else startReplay(fk ? { fk, sp: .35 } : undefined); } S.cabRec = null; } else kickoff(S.lastGoal === 0 ? 1 : 0);
}
/* ================= treino de falta e pênalti: 10 cobranças, alternando ================= */
function treinoProx() {
 const T = S.treino; if (!T) return; if (T.st === 'voo' && S.score[0] > T.g) T.g = S.score[0];
 if (T.bp && T.i > 0 && T.est[T.i - 1] == null) { const k = T.i - 1, gol = T.hit && T.hit[k]; T.est[k] = gol ? (T.gy != null && Math.abs(T.gy - H / 2) > GW * .25 ? 3 : 2) : S.st.alv[0] > (T.alv0 || 0) ? 1 : 0; T.gy = null;
  const e = T.est[k]; setMsg(e === 3 ? '⭐⭐⭐ No cantinho!' : e === 2 ? '⭐⭐ Gol!' : e === 1 ? '⭐ Foi no gol!' : 'Sem estrela...', 1.2, e === 3 ? 'Perfeito!' : e === 2 ? 'No cantinho vale 3 estrelas' : 'Mira no alvo amarelo'); }
 if (T.gk && T.i > 0) { const gol = S.score[1] > T.gs; T.gs = S.score[1]; if (!gol) T.def++; (T.res = T.res || []).push(gol ? 0 : 1); setMsg(gol ? 'Gol...' : '🧤 DEFENDEU!', 1.2, gol ? 'Tente adivinhar o canto' : 'Que goleiro!'); if (!gol) { sCrowd(.6); speak(Math.random() < .5 ? 'Que defesa!' : 'Pegou!'); } }
 if (T.i >= T.n) { treinoFim(); return; }
 if (T.gk) { const b = S.b; T.i++; T.st = 'arma'; T.w = 0; for (const p of S.P) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; p.dv = p.sv = null; p.stun = p.slide = p.fall = 0; }
  S.restart = null; S.offs = null; S.cel = null; Object.assign(b, { o: null, vx: 0, vy: 0, h: 0, vh: 0, shot: null, want: null }); T.sp = { type: 'pen', team: 1, x: PSP, y: H / 2, off: null }; S.sp = T.sp; S.ph = 'foul'; S.pt = .9; S.aim = null; hud(); { const g = S.P.find(q => q.team === 0 && q.role === 'gk'); if (g) S.ctrl = g; }
  setMsg(`Pênalti ${T.i} de ${T.n}`, 1.6, T.i === 1 ? '🧤 Segure o direcional para um lado e pule!' : T.i > 6 ? 'Agora os batedores são craques!' : '🧤 Defenda!'); return; }
 const pen = T.so || (!T.bp && T.i % 2 === 1), ck = T.bp && T.i % 2 === 1, b = S.b; T.i++; T.st = 'arma'; T.w = 0; T.alv0 = S.st.alv[0];
 for (const p of S.P) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; p.dv = p.sv = null; p.stun = p.slide = p.fall = 0; }
 S.restart = null; S.offs = null; S.cel = null; Object.assign(b, { o: null, vx: 0, vy: 0, h: 0, vh: 0, shot: null, want: null });
 T.sp = pen ? { type: 'pen', team: 0, x: W - PSP, y: H / 2, off: null } : ck ? { type: 'ck', team: 0, x: W - BR - 1, y: Math.random() < .5 ? BR + 1 : H - BR - 1, off: null } : { type: 'fk', team: 0, x: W - rnd(380, 520), y: H / 2 + rnd(-1, 1) * 300, off: null };
 S.sp = T.sp; S.ph = 'foul'; S.pt = .9; S.aim = null; hud();
 setMsg(`Cobrança ${T.i} de ${T.n}`, 1.4, pen ? '🥅 Pênalti' : ck ? '🚩 Escanteio: cruze e cabeceie!' : '🎯 Falta');
}
function treinoTick(dt) {
 const T = S.treino; if (!T || S.ph === 'goal' || S.ph === 'replay') return;
 if (T.st === 'arma' && S.ph === 'play' && !S.b.o) { T.st = 'voo'; T.w = 0; }
 if (T.st === 'voo') { T.w += dt; if (T.w > (T.bp ? 3.4 : 2.6) || S.ph === 'ko' || (S.ph === 'foul' && S.sp !== T.sp) || (S.ph === 'play' && S.b.o && S.b.o.team === (T.gk ? 0 : 1) && T.w > (T.gk ? .6 : 1))) treinoProx(); }
}
const ESC_A1 = [['area', '🏃', 'Leve a bola até a área deles', 'Arraste o joystick e leve a bola até a grande área do adversário!'],
 ['corte', '↩️', 'Faça um corte', 'Corra com a bola e depois puxe o joystick para trás, para o lado contrário. Ou deslize o dedo para o lado, no lado direito da tela!'],
 ['tl', '💨', 'Dê um toque longo', 'Com campo livre na frente, corra com a bola com o joystick lá no fim: ele empurra a bola e corre atrás!'],
 ['passe', '🤝', 'Toque para um amigo', 'Aperte TOCAR para passar a bola para um companheiro.'],
 ['forte', '💥', 'Chute forte', 'Segure CHUTAR um pouquinho e solte para chutar forte!'],
 ['gol', '⚽', 'Faça um gol!', 'Agora é com você: faça um gol!']];
const ESC_A2 = [['elastico', '🌀', 'Faça um elástico', 'Com a bola no pé, deslize o dedo para cima no lado direito da tela!'],
 ['chapeu', '🎩', 'Dê um chapéu', 'Com a bola no pé, deslize o dedo para baixo no lado direito da tela: a bola passa por cima!'],
 ['puxada', '🔄', 'Faça uma puxada', 'Com a bola no pé, deslize o dedo para o lado no lado direito da tela: ele pisa na bola e vira!'],
 ['roubo', '🛡️', 'Roube a bola', 'Agora o adversário está com a bola. Corra até ele e encoste para roubar!'],
 ['gol', '⚽', 'Faça um gol!', 'Use os dribles e faça um gol!']];
let ESC_P = ESC_A1;
function escEv(k) { if (S && S.esc && !S.demo && !(performance.now() < (S.esc.bloq || 0)) && !S.fim && ESC_P[S.esc.i] && ESC_P[S.esc.i][0] === k && !S.esc.ok) escOk(); }
function escRender() { const e = $('escP'); if (!e) return; if (!S || !S.esc) { e.classList.add('hidden'); $('escAj').classList.add('hidden'); return; } e.classList.remove('hidden'); e.innerHTML = '<b>🏫 Escolinha</b>' + ESC_P.map(([k, ic, n], i) => `<p class="${i < S.esc.i ? 'ok' : i === S.esc.i ? 'at' : ''}">${i < S.esc.i ? '✅' : ic} ${n}</p>`).join(''); }
function escPasso() { if (!S || !S.esc) return; const P = ESC_P[S.esc.i]; S.esc.ok = false; S.esc.t0 = performance.now(); if (P && P[0] === 'roubo') escDaBola(); escRender(); if (P) { setMsg(P[1] + ' ' + P[2], 3, P[3]); speak(P[3]); } }
function escOk() {
 const E = S.esc; E.ok = true; CL.m += 50; saveCL(); sCrowd(.5); E.i++; escRender();
 if (E.i >= ESC_P.length) { setMsg('🎓 Escolinha completa!', 3, '+50 🪙'); speak('Muito bem! Você completou a escolinha!'); setTimeout(() => S && S.esc && escFim(), 2600); return; }
 setMsg('✅ Muito bem!', 1.6, '+50 🪙'); speak('Muito bem!'); setTimeout(() => S && S.esc && escPasso(), 1900);
}
// demonstração: o próprio jogo faz a jogada, com o joystick e os botões "invisíveis"
const ESC_DEMO = {
 area: { x: .66, seg: [[2.1, 1], [.4, 0]] },
 corte: { x: .4, seg: [[1.2, 1], [.9, -1], [.5, 0]] },
 tl: { x: .3, seg: [[.4, 1], [1.6, 1, 'R'], [.6, 1]] },
 passe: { x: .45, seg: [[.6, 1], [.2, 0, 'B'], [1.2, 0]] },
 forte: { x: .78, seg: [[.3, 0], [.8, 0, 'A'], [1.4, 0]] },
 gol: { x: .85, seg: [[.5, 1], [.5, 0, 'A'], [2, 0]] },
 elastico: { x: .4, seg: [[.9, 1], [.1, 1, 'P:C'], [1.3, 1]] },
 chapeu: { x: .4, seg: [[.9, 1], [.1, 1, 'P:H'], [1.4, 1]] },
 puxada: { x: .4, seg: [[1, 1], [.1, 0, 'P:D'], [1.2, -1]] },
 roubo: { x: .4, seg: [[4, 'T']] }
};
function escDaBola() { // entrega a bola a um adversário a uns 220 de distância do seu jogador
 const p = S.ctrl, b = S.b, s = Math.sign(goalX(p) - W / 2) || 1, o = S.P.filter(q => q.team === 1 && q.role !== 'gk').sort((a, c) => hyp(a.x - p.x, a.y - p.y) - hyp(c.x - p.x, c.y - p.y))[0]; if (!o) return;
 o.x = cl(p.x + s * 220, 200, W - 200); o.y = cl(p.y, 200, H - 200); o.vx = o.vy = 0; b.o = o; b.want = null; b.h = b.vh = 0; o.prot = .6; S.esc.dono = o;
}
function escAjuda() {
 if (!S || !S.esc || S.demo || S.ph !== 'play') return; const k = ESC_P[S.esc.i][0], D = ESC_DEMO[k]; if (!D) return; audio();
 const p = S.ctrl, b = S.b, gx = goalX(p), s = Math.sign(gx - W / 2) || 1; p.x = s > 0 ? W * D.x : W * (1 - D.x); { let by = H / 2, bf = -1; for (const y of [H / 2, H / 2 - 170, H / 2 + 170, H / 2 - 300, H / 2 + 300]) { let f = 1e9; for (const o of S.P) if (o.team !== p.team && o.role !== 'gk' && (o.x - p.x) * s > -40 && (o.x - p.x) * s < 760) f = Math.min(f, Math.abs(o.y - y)); if (f > bf) { bf = f; by = y; } } p.y = by; } p.vx = p.vy = 0; p.dir = s > 0 ? 0 : Math.PI;
 b.o = p; b.want = null; b.h = 0; b.vh = 0; p.prot = 1; p.bc = 0; p.kc = 0; S.idle = 0; if (k === 'roubo') escDaBola();
 S.demo = { k, s, i: 0, t: 0, D }; $('escAj').classList.add('hidden'); setMsg('👀 Olha como faz!', 2.2, ESC_P[S.esc.i][3]); speak('Olha como faz!');
}
function demoTick(dt) {
 const M = S.demo, seg = M.D.seg[M.i]; if (!seg) return demoFim(); const [dur, f, act] = seg, now = performance.now();
 const tq = act && act[0] === 'P';
 if (M.t === 0 && act) { if (tq) press.push(act[2]); else if (act === 'R') HOLD.R = { t0: now - 300, own: true }; else HOLD[act] = { t0: now, own: true }; }
 if (f === 'T') { const p = S.ctrl, b = S.b, d = hyp(b.x - p.x, b.y - p.y) || 1; GV = { x: (b.x - p.x) / d, y: (b.y - p.y) / d }; if (b.o === p) { M.i = M.D.seg.length; M.t = 0; return; } } else GV = f ? { x: f * M.s, y: 0 } : { x: 0, y: 0 }; M.t += dt;
 if (M.t >= dur) { if (act && act !== 'R' && !tq) { S.rels.push({ k: act, t: act === 'A' && M.k === 'forte' ? .8 : act === 'A' ? .45 : .1, own: true }); HOLD[act] = null; } if (act === 'R') HOLD.R = null; M.i++; M.t = 0; }
}
function demoFim() {
 GV = null; HOLD.A = HOLD.B = HOLD.R = null; S.demo = null; if (!S.esc) return; S.esc.bloq = performance.now() + 1500; const p = S.ctrl, b = S.b, s = Math.sign(goalX(p) - W / 2) || 1;
 setTimeout(() => { if (!S || !S.esc || S.ph !== 'play') return; const q = S.ctrl; q.x = s > 0 ? W * .45 : W * .55; q.y = H / 2; q.vx = q.vy = 0; q.dir = s > 0 ? 0 : Math.PI; S.b.o = q; S.b.want = null; S.b.h = 0; q.prot = 1; S.esc.t0 = performance.now(); setMsg('Agora é a sua vez!', 2, ESC_P[S.esc.i] ? ESC_P[S.esc.i][2] : ''); speak('Agora é a sua vez!'); }, 1300);
}
function escTick(dt) {
 if (!S.demo && !S.esc.ok && (ESC_P[S.esc.i] || [])[0] === 'roubo' && S.b.o && S.b.o.team === 0) { S.esc.rt = (S.esc.rt || 0) + dt; if (S.esc.rt > 2.5) { S.esc.rt = 0; escDaBola(); } } else if (S.esc) S.esc.rt = 0;
 { const o = S.b.o; if (o && S.esc.lastO && S.esc.lastO.team === 1 && o.team === 0) escEv('roubo'); if (o) S.esc.lastO = o; }
 { const v = !S.demo && S.esc.t0 && performance.now() - S.esc.t0 > 12000, e = $('escAj'); if (e.classList.contains('hidden') === v) e.classList.toggle('hidden', !v); }
 if (S.demo) demoTick(dt); const p = S.ctrl, b = S.b; if (p && b.o === p && Math.abs(goalX(p) - p.x) < BXD && Math.abs(p.y - H / 2) < BXW) escEv('area'); }
function escFim() {
 const me = S.me, op = S.op, ctx = S.ctx; S.fim = true; run = false; ambOff(); S.esc = null; escRender(); CL.m += 200; saveCL();
 show(['hud', 'ctl', 'bPause', 'bMute', 'msg', 'card', 'so', 'rpl'], false); document.body.classList.remove('playing', 'replay');
 $('eEmo').textContent = '🎓'; const a2 = ESC_P === ESC_A2; LS.set('ita-esc' + (a2 ? 2 : 1), 1); $('eT').textContent = a2 ? 'AULA DE DRIBLES COMPLETA!' : 'ESCOLINHA COMPLETA!'; $('eM').textContent = (a2 ? 'Você aprendeu elástico, chapéu, puxada, a roubar a bola e a fazer gol driblando!' : 'Você aprendeu a conduzir, cortar, dar o toque longo, passar, chutar forte e fazer gol!') + ` Ganhou ${ESC_P.length * 50 + 200} 🪙 no total.`;
 $('eS').innerHTML = `<div class="trn">${ESC_P.map(x => `<i class="on">${x[1]}</i>`).join('')}</div>`; $('eEst').innerHTML = ''; $('eCoin').innerHTML = ''; $('eExtra').classList.add('hidden'); $('eHl').classList.add('hidden');
 $('eGo').textContent = 'Fazer de novo'; endGo = () => startMatch(me, op, ctx); FIMTXT = $('eT').textContent + '. ' + $('eM').textContent; screen('end'); speak(ESC_P === ESC_A2 ? 'Aula de dribles completa! Você é craque!' : 'Escolinha completa! Você ganhou quinhentas moedas!');
}
function treinoFim() {
 const T = S.treino, g = T.g, n = T.n, me = S.me, op = S.op, ctx = S.ctx; S.fim = true; run = false; ambOff(); S.treino = null;
 if (ctx.mode === 'duelo' && AMG) { show(['hud', 'ctl', 'bPause', 'bMute', 'msg', 'card', 'so'], false); document.body.classList.remove('playing'); const D = AMG.du = AMG.du || { s1: 0, s2: 0 }, G = AMG.j[ctx.j];
  if (ctx.jog === 1) { D.g1 = g; D.s1 += g; amgSalva(); $('eT').textContent = `JOGADOR 1: ${g} DE ${n}`; $('eM').textContent = 'Agora é a vez do Jogador 2! Passe o celular 📱'; $('eEmo').textContent = '📱'; $('eGo').textContent = 'Jogador 2: bater'; speak('Agora é a vez do jogador 2!'); endGo = () => startMatch(AMG.t[1], AMG.t[3], { mode: 'duelo', jog: 2, j: ctx.j }); }
  else { D.s2 += g; D.g1 = null; if (D.s1 === D.s2) { D.r = 1; amgSalva(); $('eT').textContent = `EMPATE: ${D.s1} x ${D.s2}`; $('eM').textContent = 'Mais uma rodada: 1 pênalti para cada! Começa o Jogador 1.'; $('eEmo').textContent = '😮'; $('eGo').textContent = 'Jogador 1: bater'; speak('Empate! Mais uma rodada!'); endGo = () => startMatch(AMG.t[0], AMG.t[2], { mode: 'duelo', jog: 1, j: ctx.j }); }
   else { G.ga = D.s1; G.gb = D.s2; G.du = 1; AMG.du = null; amgSalva(); const w = G.ga > G.gb ? 1 : 2; $('eT').textContent = `JOGADOR ${w} VENCEU O DUELO!`; $('eM').textContent = `Pênaltis: ${G.ga} x ${G.gb}.`; $('eEmo').textContent = '🏆'; $('eGo').textContent = 'Ver a Copa'; speak(`Jogador ${w} venceu o duelo!`); endGo = () => openAmg(); } }
  $('eS').innerHTML = `<div class="trn">${Array.from({ length: n }, (_, i) => `<i class="${T.hit && T.hit[i] ? 'on' : ''}">🥅</i>`).join('')}</div>`; $('eEst').innerHTML = ''; $('eCoin').innerHTML = ''; FIMTXT = $('eT').textContent + '. ' + $('eM').textContent; screen('end'); return; }
 if (T.gk) { const d = T.def, bb = LS.get('ita-gk', 0); if (d > bb) LS.set('ita-gk', d); conquista('treino1'); if (d >= 7) conquista('pegou');
  show(['hud', 'ctl', 'bPause', 'bMute', 'msg', 'card', 'so'], false); document.body.classList.remove('playing');
  $('eEmo').textContent = d >= 7 ? '🧤' : d >= 4 ? '👏' : '💪'; $('eT').textContent = `DEFENDEU ${d} DE ${n}`; $('eGo').textContent = 'Defender de novo';
  $('eM').textContent = (d >= 7 ? 'Paredão! Você é um goleiraço!' : d >= 4 ? 'Muito bem! Olhe o batedor e escolha o canto.' : 'Continue tentando: segure o direcional para o lado antes do chute.') + ` Recorde: ${Math.max(d, bb)} defesas.`;
  $('eS').innerHTML = `<div class="trn">${(T.res || []).map(x => `<i class="${x ? 'on' : ''}">${x ? '🧤' : '⚽'}</i>`).join('')}</div>`; $('eEst').innerHTML = ''; $('eCoin').innerHTML = '';
  speak(`Você defendeu ${d} pênaltis!${d > bb ? ' É o seu novo recorde!' : ''}`);
  endGo = () => startMatch(me, op, ctx); FIMTXT = `Desafio do goleiro: ${d} defesas de ${n}.`; screen('end'); return; }
 if (T.bp) { const tot = T.est.reduce((x, y) => x + (y || 0), 0), mx = n * 3, bb = LS.get('ita-treinoBP', 0); if (tot > bb) LS.set('ita-treinoBP', tot); conquista('treino1');
  show(['hud', 'ctl', 'bPause', 'bMute', 'msg', 'card', 'so'], false); document.body.classList.remove('playing');
  $('eEmo').textContent = tot >= 18 ? '🌟' : tot >= 10 ? '⭐' : '💪'; $('eT').textContent = `${tot} DE ${mx} ESTRELAS`; $('eGo').textContent = 'Treinar de novo';
  $('eM').textContent = (tot >= 18 ? 'Que pontaria! Você é o rei da bola parada!' : tot >= 10 ? 'Muito bem! Mire no cantinho para ganhar 3 estrelas.' : 'Continue treinando: mova o alvo amarelo para o canto do gol.') + ` Recorde: ${Math.max(tot, bb)} estrelas.`;
  $('eS').innerHTML = `<div class="trn trbp">${T.est.map((e, i) => `<i class="${e ? 'on' : ''}"><span>${i % 2 ? '🚩' : '🎯'}</span>${'⭐'.repeat(e || 0) || '–'}</i>`).join('')}</div>`; $('eEst').innerHTML = ''; $('eCoin').innerHTML = '';
  speak(`Você fez ${tot} estrelas de ${mx}!${tot > bb ? ' É o seu novo recorde!' : ''}`);
  endGo = () => startMatch(me, op, ctx); FIMTXT = `Treino de bola parada: ${tot} de ${mx} estrelas.`; screen('end'); return; }
 if (ctx.cj && CJ) { CJ.trR = CJ.jogos; CJ.fol = Math.max(0, (CJ.fol == null ? 100 : CJ.fol) - 8); let pr = '';
  if (g >= 7) { const o0 = CJ.ovr; CJ.ovr = Math.min(96, CJ.ovr + 1); CJ.din = (CJ.din || 0) + 100; pr = `${CJ.ovr > o0 ? '+1 de força e ' : ''}+100 🪙`; } else if (g >= 4) { CJ.din = (CJ.din || 0) + 60; pr = '+60 🪙'; } else pr = 'nada desta vez';
  cjSalva(); CJMSG = `🏋️ Treino: ${g} de ${n}. Prêmio: ${pr}. Treinar cansa um pouco: fôlego ${CJ.fol}%.`; }
 const best = LS.get('ita-treino', 0); if (g > best) LS.set('ita-treino', g);
 conquista('treino1'); if (g >= 7) conquista('treino'); if (g === n) conquista('treino10');
 show(['hud', 'ctl', 'bPause', 'bMute', 'msg', 'card', 'so'], false); document.body.classList.remove('playing');
 $('eEmo').textContent = g >= 8 ? '🎯' : g >= 5 ? '👏' : '💪'; $('eT').textContent = `TREINO: ${g} DE ${n}`; $('eGo').textContent = 'Treinar de novo';
 $('eM').textContent = (g >= 8 ? 'Que pontaria! Você é cobrador oficial!' : g >= 5 ? 'Mandou bem! Mais um treino e vira craque.' : 'Continue treinando: na falta, força média passa por cima da barreira.') + ` Recorde: ${Math.max(g, best)} de ${n}.`;
 $('eS').innerHTML = `<div class="trn">${Array.from({ length: n }, (_, i) => `<i class="${T.hit && T.hit[i] ? 'on' : ''}">${i % 2 ? '🥅' : '🎯'}</i>`).join('')}</div>`; $('eEst').innerHTML = ''; $('eCoin').innerHTML = '';
 if (ctx.cj && CJ) { $('eM').textContent = CJMSG; $('eGo').textContent = 'Ver carreira'; endGo = () => openCj(); speak(CJMSG.replace(/[^\wÀ-ú ,.!%-]/g, ' ')); } else endGo = () => startMatch(me, op, ctx); FIMTXT = `Treino: você fez ${g} de ${n}.`; screen('end');
}
const recRef = () => S.rec && S.rec.length ? S.rec[S.rec.length - 1] : null;
function startVar(v) {
 const b = S.b; v.F = S.rec || []; S.rec = []; S.var = v; S.ph = 'var'; S.pt = 2.4; S.aim = null; S.cel = null; S.restart = null; $('celP').classList.add('hidden');
 if (v.kind === 'pen') Object.assign(b, { o: null, vx: 0, vy: 0, vh: 0, want: null });
 sWhistle(1); sCrowd(.3);
 const SUBV = { pen: v.v && v.v.mao ? 'Possível mão na bola dentro da área...' : 'O juiz foi rever um possível pênalti...', anula: 'Checando o gol...', anulaFalta: 'Checando o gol...', valida: 'Checando o impedimento...', confirma: 'Checando o gol...', foraArea: 'O pênalti foi mesmo dentro da área?', dentroArea: 'Essa falta foi dentro da área?', vermelho: 'Possível cartão vermelho...', amarelo: 'Revendo o cartão vermelho...' };
 setMsg('📺 VAR', 2.3, SUBV[v.kind] || 'Revendo o lance...');
 speak(['anula', 'anulaFalta', 'valida', 'confirma'].includes(v.kind) ? 'Calma! O VAR está checando o gol!' : 'Atenção! O VAR chamou o juiz!');
}
function varStep(dt) {
 S.pt -= dt; for (const p of S.P) { if (p.stun > 0) p.stun -= dt; if (p.fall > 0) p.fall -= dt; steer(p, 0, 0, dt, 4); } move(dt);
 const r = S.ref; r.vx = r.vy = 0;
 if (S.pt > 0) return;
 const v = S.var, F = v.F; S.var = null;
 if (F && F.length > 20) { /* mostra o lance em câmera lenta antes de decidir */
  const vt = v.kind === 'pen' ? (v.v.mao ? v.v.team : v.v.vi.team) : v.side != null ? v.side : v.team != null ? v.team : v.fl ? 1 - v.fl.team : 0, gx = vt === 0 ? W : 0;
  let fr = v.kind === 'confirma' ? -1 : F.indexOf(v.kind === 'pen' ? v.v.fr : v.fr); if (fr < 0) fr = v.kind === 'confirma' ? null : F.length - 1; if (fr != null) fr = Math.min(fr, F.length - 2);
  const i0 = fr != null ? Math.max(0, fr - 50) : Math.max(0, F.length - RGOL);
  startReplay({ f: F, v, i0, i1: F.length - 1, fr, gx, sp: .55 }); return;
 }
 if (v.kind === 'confirma') { v.semRp = true; }
 varDecide(v);
}
function varDecide(v) {
 if (v.kind === 'confirma') { S.ph = 'goal'; S.pt = 1.9; S.rec = []; setMsg('GOL CONFIRMADO! ✅', 1.8, 'O VAR checou: tudo certo'); sCrowd(v.side === 0 ? .9 : .4); if (v.side === 0) confetti(); return; }
 if (v.kind === 'anula') {
  S.score[v.side]--; if (v.side === 0 && !NET.on) rec.g = Math.max(0, rec.g - 1); if (S.gols) { for (let i = S.gols.length - 1; i >= 0; i--) if (S.gols[i].side === v.side) { S.gols.splice(i, 1); break; } } hud();
  Object.assign(S.b, { o: null, vx: 0, vy: 0, vh: 0, h: 0, want: null, net: false });
  S.sp = { type: 'fk', team: 1 - v.side, x: cl(v.pos[0], 30, W - 30), y: cl(v.pos[1], 20, H - 20), off: null }; S.ph = 'foul'; S.pt = 2.4; S.lnF = { i: v.side, t: 2.6 };
  S.st.imp[v.side]++; setMsg('GOL ANULADO! ❌', 2.4, 'O VAR viu impedimento'); speak('Gol anulado! Estava impedido!'); sCrowd(v.side === 0 ? .3 : .9); sWhistle(2); return;
 }
 const tomba = () => Object.assign(S.b, { o: null, vx: 0, vy: 0, vh: 0, h: 0, want: null, net: false });
 if (v.kind === 'valida') { S.score[v.side]++; hud(); S.ph = 'goal'; S.pt = 1.9; S.rec = []; S.lnF = null; setMsg('GOL VALIDADO! ✅', 1.9, 'Não estava impedido: o bandeirinha errou'); speak('Gol validado! Não estava impedido!'); sCrowd(v.side === 0 ? 1 : .4); if (v.side === 0) confetti(); return; }
 if (v.kind === 'anulaFalta') {
  S.score[v.side]--; if (v.side === 0 && !NET.on) rec.g = Math.max(0, rec.g - 1); if (S.gols) { for (let i = S.gols.length - 1; i >= 0; i--) if (S.gols[i].side === v.side) { S.gols.splice(i, 1); break; } } hud(); tomba();
  S.sp = { type: 'fk', team: 1 - v.side, x: cl(v.pos[0], 30, W - 30), y: cl(v.pos[1], 20, H - 20), off: null }; S.ph = 'foul'; S.pt = 2.4; S.st.fal[v.side]++;
  setMsg('GOL ANULADO! ❌', 2.4, 'O VAR viu falta no começo da jogada'); speak('Gol anulado! Teve falta no ataque!'); sCrowd(v.side === 0 ? .3 : .9); sWhistle(2); return;
 }
 if (v.kind === 'foraArea' || v.kind === 'dentroArea') {
  const pen = v.kind === 'dentroArea'; tomba(); S.sp = Object.assign({}, S.sp || {}, { type: pen ? 'pen' : 'fk', team: v.team, x: cl(v.x, 30, W - 30), y: cl(v.y, 20, H - 20) }); S.ph = 'foul'; S.pt = 2.2;
  setMsg(pen ? 'É PÊNALTI! ✅' : 'NÃO É PÊNALTI! ❌', 2.2, pen ? 'O VAR viu: a falta foi dentro da área' : 'O VAR viu: foi fora da área, falta na entrada'); speak(pen ? 'É pênalti! Foi dentro da área!' : 'Não é pênalti! Foi fora da área!'); sCrowd(.6); sWhistle(1); return;
 }
 if (v.kind === 'vermelho' || v.kind === 'amarelo') {
  const fl = v.fl, verm = v.kind === 'vermelho'; tomba(); S.ph = 'foul'; S.pt = 2.6;
  if (!S.P.includes(fl)) { S.pt = .5; return; }
  if (verm) { fl.d.y = Math.max(0, fl.d.y - 1); fl.d.red = true; if (S.sp) S.sp.off = fl; S.cards = (S.cards || 0) + 1; S.ref.cardT = 2.4; S.ref.col = '#e3001b'; showCard('red', fl); setMsg('CARTÃO VERMELHO! 🟥', 2.6, 'O VAR viu: era o último homem'); speak('Cartão vermelho! O VAR mudou a decisão!'); }
  else { let col = 'yellow'; fl.d.red = false; if (++fl.d.y >= 2) col = 'red2'; if (col === 'red2') fl.d.red = true; else if (S.sp) S.sp.off = null; S.ref.cardT = 2.4; S.ref.col = col === 'yellow' ? '#ffd400' : '#e3001b'; showCard(col, fl); setMsg(col === 'yellow' ? 'Vermelho cancelado' : 'Segundo amarelo!', 2.6, col === 'yellow' ? 'O VAR trocou por cartão amarelo' : 'Era só amarelo, mas ele já tinha um'); speak('O VAR trocou o cartão!'); }
  sCrowd(.6); return;
 }
 if (v.kind === 'pen' && v.v.mao) { const q = v.v; tomba(); S.st.fal[1 - q.team]++; S.sp = { type: 'pen', team: q.team, x: q.x, y: q.y, off: null }; S.ph = 'foul'; S.pt = 2.2; setMsg('PÊNALTI! ✋', 2.2, '📺 O VAR viu mão na bola'); speak('Pênalti! Mão na bola!'); sCrowd(.6); sWhistle(1); return; }
 if (v.kind === 'pen') { const q = v.v; if (S.P.includes(q.fl) && S.P.includes(q.vi)) { S.ph = 'play'; q.vi.x = q.x; q.vi.y = q.y; foul(q.fl, q.vi, q.slide, q.behind, true); speak('Pênalti! O VAR mostrou a falta!'); } else { S.ph = 'play'; } }
}
/* ================= disputa de pênaltis ================= */
// pênalti: fraco = rasteiro, médio = meia altura, forte = alto; forte demais passa por cima do travessão ou sai torto
function penKick(p, ly, pw) {
 if (S.sp && S.sp.type === 'pen' && p.ru > 2 && !S.cor) { S.cor = { p, alvo: 0, fim: () => penKick(p, ly, pw) }; return; } p.ru = 0; p.ruV = 0;
 const b = S.b, gx = goalX(p), c = p.d.at.chu, sp = 480 + pw * 420, t = Math.abs(gx - b.x) / sp;
 const hT = pw < .3 ? 0 : pw < .62 ? (pw - .3) / .32 * 30 : pw < .88 ? 30 + (pw - .62) / .26 * 26 : 56 + (pw - .88) / .12 * 62;
 const h = Math.max(0, hT + rnd(-5, 5)), vh = h < 3 ? 0 : (h + 475 * t * t) / t;
 const erro = GW * (.05 * (1.3 - c / 100) + (pw > .85 ? (pw - .85) * 1.1 : 0)) * (S.parGk != null || S.parNao ? 1.8 : 1);
 kick(p, gx, H / 2 + ly * GW * .44 + rnd(-1, 1) * erro, sp, vh);
}
function needSO() { if (S.pk) return false; const c = S.ctx; if (c.mode === 'tor') { if (!c.decisivo) return false; const g = c.agg || [0, 0]; return S.score[0] + g[0] === S.score[1] + g[1]; } return S.score[0] === S.score[1] && (c.mode === 'online' || c.mode === 'amis' || c.mode === 'pen' || c.mode === 'copaest' || (c.mode === 'cj' && c.copa != null)); }
/* ================= escolher o batedor de pênalti ================= */
let PKB = null;
const pkbPode = () => S && !NET.on && !S.coach && !S.treino && S.ctx && !['album', 'apres'].includes(S.ctx.mode);
function pkbAbre(multi, fim) {
 const L = S.P.filter(p => p.team === 0 && p.role !== 'gk').sort((a, c) => c.d.at.chu - a.d.at.chu), k = S.k[0];
 PKB = { multi, fim, L, sel: [] }; S.escolhendo = true;
 $('pkbT').textContent = multi ? '🎯 Quem vai bater os pênaltis?' : '🎯 Quem vai bater o pênalti?';
 $('pkbS').textContent = multi ? 'Toque nos 5 batedores, na ordem das cobranças' : 'O ⭐ é quem chuta melhor';
 $('pkbG').innerHTML = L.map((p, i) => `<button data-i="${i}"><i class="pkbn"></i><img src="${rostoURL(Object.assign({}, p.d.look, { cam: k.c1, gola: k.c2 }), 72)}" alt=""><b>${esc(nomeD(p.d) || 'Camisa ' + p.d.n)}${p.d.cj ? ' 🌟' : ''}</b><small>${p.d.n} · ${esc(p.d.pos || '')}</small><span>🎯 Chute ${p.d.at.chu}${i === 0 ? ' ⭐' : ''}</span></button>`).join('');
 $('pkbOk').classList.toggle('hidden', !multi); pkbRender(); $('pkb').classList.remove('hidden'); speak(multi ? 'Escolha quem vai bater os pênaltis!' : 'Quem vai bater o pênalti?');
}
function pkbRender() { if (!PKB) return; [...$('pkbG').children].forEach((b, i) => { const k = PKB.sel.indexOf(i); b.classList.toggle('sel', k >= 0); b.querySelector('.pkbn').textContent = k >= 0 ? k + 1 : ''; }); const need = Math.min(5, PKB.L.length); $('pkbOk').disabled = PKB.sel.length < need; $('pkbOk').textContent = PKB.sel.length < need ? `Escolha mais ${need - PKB.sel.length}` : 'Pronto ✓'; }
function pkbFecha(lista) { const P = PKB; PKB = null; $('pkb').classList.add('hidden'); if (S) S.escolhendo = false; if (P && S) P.fim(lista); }
$('pkbG').onclick = e => { const b = e.target.closest('button'); if (!b || !PKB) return; audio(); const i = +b.dataset.i;
 if (!PKB.multi) { pkbFecha([PKB.L[i]]); return; }
 const k = PKB.sel.indexOf(i); if (k >= 0) PKB.sel.splice(k, 1); else if (PKB.sel.length < 5) PKB.sel.push(i); pkbRender(); };
$('pkbOk').onclick = () => { if (!PKB) return; audio(); const ch = PKB.sel.map(i => PKB.L[i]); pkbFecha(ch.concat(PKB.L.filter(p => !ch.includes(p)))); };
$('pkbAuto').onclick = () => { if (!PKB) return; audio(); pkbFecha(null); };
function startShootout() {
 const ord = t => S.P.filter(p => p.team === t && p.role !== 'gk').sort((a, c) => c.d.at.chu - a.d.at.chu);
 S.so = { g: [[], []], ord: [ord(0), ord(1)] }; S.soT = 1; S.soFim = null; S.aim = null; S.cel = null;
 S.ph = 'soW'; S.pt = 2.6; renderSO(); show(['so'], true);
 if (pkbPode()) setTimeout(() => { if (S && S.so && !S.so.g[0].length && !S.so.g[1].length) pkbAbre(true, L => { if (L && S && S.so) S.so.ord[0] = L; }); }, 900);
 setMsg('Disputa de pênaltis!', 2.4, 'Cinco cobranças para cada time'); speak('Vai ter disputa de pênaltis!'); sWhistle(2); sCrowd(.5);
}
function nextKick() {
 const so = S.so, t = so.g[0].length > so.g[1].length ? 1 : 0, L = so.ord[t].filter(p => S.P.includes(p)), tk = L[so.g[t].length % Math.max(1, L.length)];
 Object.assign(S.b, { net: false, vx: 0, vy: 0, h: 0, vh: 0, saiu: null, defl: false }); S.dive = null;
 S.sp = { type: 'pen', team: t, x: 0, y: 0, off: null, tk }; setupSP(); S.pt = 1.8;
 if (t === 0 && H2() && !NET.coop) S.ctrl2 = S.P.find(p => p.team === 1 && p.role === 'gk') || S.ctrl2;
 S.gkSel = 0; if (t === 1) { const g = S.P.find(p => p.team === 0 && p.role === 'gk'); if (g) S.ctrl = g; setMsg('Defenda!', 1.8, penCamOn() ? 'Joystick para um lado escolhe o pulo' : 'Joystick para cima ou para baixo escolhe o pulo'); }
}
function soResult(r, how) {
 const so = S.so, t = S.soT; so.g[t].push(r); S.ph = 'soW'; S.pt = 2;
 const mine = t === 0;
 if (!r && !mine && how === 'def' && !NET.on) conquista('pegou');
 if (r) { setMsg('GOL!', 1.6, mine ? 'Bateu bem!' : 'Eles marcaram'); sCrowd(mine ? .8 : .3); if (mine) confetti(); }
 else { setMsg(how === 'def' ? 'DEFENDEU!' : how === 'alto' ? 'Por cima!' : 'Pra fora!', 1.6, mine ? (how === 'alto' ? 'Bateu forte demais!' : 'Que pena!') : 'Boa, goleiro!'); sCrowd(mine ? .3 : .8); }
 if (narrate) narrate(r ? (mine ? 'soGol' : 'soGolDeles') : how === 'def' ? (mine ? 'soDefDeles' : 'soDef') : 'soFora');
 renderSO();
 const a = so.g[0].reduce((x, y) => x + y, 0), c = so.g[1].reduce((x, y) => x + y, 0), n0 = so.g[0].length, n1 = so.g[1].length;
 let done = false; if (n0 <= 5 && n1 <= 5) done = a + (5 - n0) < c || c + (5 - n1) < a; if (!done && n0 >= 5 && n0 === n1 && a !== c) done = true;
 if (done) { S.pk = [a, c]; S.ph = 'end'; S.pt = 6.5; S.soFim = { w: a > c ? 0 : 1, t: 0, msg: false }; }
}
function renderSO() {
 const so = S.so; if (!so) return; const n = Math.max(5, so.g[0].length, so.g[1].length);
 const row = t => { const g = so.g[t]; let h = ''; for (let i = 0; i < n; i++) h += `<i class="${g[i] === 1 ? 'y' : g[i] === 0 ? 'n' : ''}"></i>`; return `<div><b>${TB[t ? S.op : S.me].a}</b>${h}<span class="pn">${g.filter(x => x === 1).length}</span></div>`; }; // número de gols ao lado das bolinhas
 $('so').innerHTML = row(0) + row(1);
}
function outOfPlay(type, team, x, y, txt) {
 if (S.varPen) { const v = S.varPen; S.varPen = null; startVar({ kind: 'pen', v }); return; }
 S.varOff = null;
 const b = S.b; Object.assign(b, { o: null, vx: 0, vy: 0, vh: 0, want: null, net: false });
 S.restart = null; S.sp = { type, team, x, y, off: null }; S.ph = 'foul'; S.pt = 1.1; S.aim = null; S.dive = null;
 setMsg(txt, 1.1, type === 'gk' ? '' : team === 0 ? 'Bola sua' : 'Bola deles'); sWhistle(1);
 if (talvez) talvez(type === 'ck' ? .85 : type === 'ti' ? .2 : .3, type === 'ck' ? 'escanteio' : type === 'ti' ? 'lateral' : 'tiroMeta');
}
function sideOut() {
 const b = S.b, team = b.last ? 1 - b.last.team : (b.x < W / 2 ? 1 : 0);
 outOfPlay('ti', team, cl(b.x, 40, W - 40), b.y < H / 2 ? BR + 1 : H - BR - 1, 'Lateral!');
}
function endOut(side) {
 const b = S.b, l = b.last; if (b.shot && b.shot.team !== side && onMiss) onMiss(b.shot); b.shot = null;
 if (l && l.team === side) { outOfPlay('ck', 1 - side, side ? W - BR - 1 : BR + 1, b.y < H / 2 ? BR + 1 : H - BR - 1, 'Escanteio!'); if (side === 1) sCrowd(.3); }
 else outOfPlay('gk', side, 0, 0, 'Tiro de meta');
}
// falta direta: a força decide a altura. Fraca bate na barreira; média passa por cima e cai no gol; forte demais vai por cima do travessão
function fkKick(p, yG, pw) {
 const b = S.b, gx = goalX(p), side = Math.sign(b.y - H / 2) || 1, c = p.d.at.chu;
 let hG = pw < .35 ? 8 : pw <= .85 ? 32 + (pw - .35) / .5 * 32 : 70 + (pw - .85) * 420;
 yG += rnd(-1, 1) * GW * (.04 + (1.2 - c / 100) * .05 + (pw > .85 ? (pw - .85) * 2 : 0)); hG += rnd(-6, 6);
 const dg = hyp(gx - b.x, yG - b.y), v = cl(380 + dg * .65, 520, 760) + (pw > .85 ? 80 : 0), tg = dg / v, vh = (Math.max(2, hG) + 475 * tg * tg) / tg;
 kick(p, gx, yG, v, vh); S.fkT = 1.6; if (pw > .85) setMsg('Bomba!', .7);
}
// escanteio: cruza para o alvo, o companheiro mais perto corre para la e cabeceia quando a bola chega
function ckCross(tk, x, y) {
 const b = S.b, run = S.P.filter(p => p.team === tk.team && p !== tk && p.role !== 'gk').sort((p, q) => hyp(p.x - x, p.y - y) - hyp(q.x - x, q.y - y))[0];
 const d = hyp(x - b.x, y - b.y), v = cl(420 + d * .35, 480, 720), tg = -Math.log(Math.max(.2, 1 - .3 * d / v)) / .3, vh = (40 + 475 * tg * tg) / tg;
 kick(tk, x + rnd(-1, 1) * 14, y + rnd(-1, 1) * 14, v, vh); S.ckAim = null;
 if (run) { S.cab = { p: run, x, y, t: tg + .5, team: tk.team, forte: false }; if (tk.team === 0 && !S.coach) tomaH(run); }
 setMsg('Cruzou!', .7);
}
const CABH = 41; // altura da bola quando bate na testa (pés no chão)
function cabTick(dt) {
 const C = S.cab, p = C.p, b = S.b; C.t -= dt;
 if (C.t < -.3 || b.o || (S.ph !== 'play' && S.ph !== 'sp')) { S.cab = null; return; }
 if (!p.hj) { const dx = C.x - p.x, dy = C.y - p.y, dd = hyp(dx, dy), st = Math.min(dd, 300 * dt); if (dd > 1) { p.x += dx / dd * st; p.y += dy / dd * st; } } p.vx = p.vy = 0; p.dir = Math.atan2(b.y - p.y, b.x - p.x);
 const dB = hyp(b.x - p.x, b.y - p.y), vB = hyp(b.vx, b.vy) || 1;
 // sobe na hora certa: o ponto mais alto do pulo coincide com a chegada da bola
 if (!p.hj && b.h > 4) { const ta = dB / vB; if (ta < .34) { const hA = b.h + b.vh * ta - 475 * ta * ta; p.hj = { t: 0, T: .7, J: cl(hA - CABH, 12, 30) }; } }
 const hc = CABH + (p.jy || 0);
 if (dB > (p.hj ? 26 : 18) || b.h < 6 || b.h > 85 || (p.hj && Math.abs(b.h - hc) > 26)) return;
 S.cab = null; if (!p.hj) p.hj = { t: .3, T: .7, J: cl(b.h - CABH, 12, 30) };
 { const a = p.dir; b.x = p.x + Math.cos(a) * 5; b.y = p.y + Math.sin(a) * 5; b.h = CABH + (p.jy || 0); p.nod = .3; } // a bola encosta na testa
 const def = S.P.filter(q => q.team !== p.team && q.role !== 'gk').sort((q, r) => hyp(q.x - b.x, q.y - b.y) - hyp(r.x - b.x, r.y - b.y))[0];
 if (def && hyp(def.x - b.x, def.y - b.y) < 70 && Math.random() < (p.team === 0 ? .3 * S.D.ai : .3)) { def.hd = .45; b.h = Math.max(b.h, 30); kick(def, W / 2, b.y + rnd(-200, 200), 520, 260); setMsg('Afastou!', .8); return; }
 const gk = S.P.find(q => q.role === 'gk' && q.team !== p.team), gx = goalX(p), sd = gk ? (gk.y > H / 2 ? -1 : 1) : (Math.random() < .5 ? -1 : 1), f = C.forte;
 const noGk = gk && Math.random() < (f ? .3 : .45) * (p.team === 0 ? S.D.gk : 1), ty = noGk ? gk.y + rnd(-14, 14) : H / 2 + sd * GW * rnd(.12, .42) + rnd(-1, 1) * GW * (f ? .1 : .22);
 b.h = Math.max(b.h, 34); kick(p, gx, ty, f ? 650 : 520, f ? -30 : 60); b.tipo = 'cab'; S.cabRec = { ref: recRef(), x: b.x, y: b.y, gx };
 setMsg(f ? 'Cabeçada forte!' : 'Cabeçada!', .8); sCrowd(.5);
}
function spAI(tk) {
 if (S.sp && S.sp.type === 'fk' && S.sp.dir) { const gx = goalX(tk), side = Math.sign(S.sp.y - H / 2) || 1; fkKick(tk, H / 2 + (Math.random() < .65 ? -side : side) * GW * rnd(.25, .42), Math.random() < .1 ? rnd(.88, 1) : Math.random() < .15 ? rnd(.1, .3) : rnd(.45, .8)); return; }
 const sp = S.sp, gx = goalX(tk);
 if (sp.type === 'pen' && S.treino && S.treino.gk) { const k = S.treino.i; penKick(tk, Math.random() < .12 ? rnd(-.12, .12) : (Math.random() < .5 ? -1 : 1) * rnd(.5 + k * .03, 1), rnd(.3, .6 + k * .03)); }
 else if (sp.type === 'pen') penKick(tk, Math.random() < .18 ? rnd(-.15, .15) : (Math.random() < .5 ? -1 : 1) * rnd(.55, 1), Math.random() < .07 ? rnd(.9, 1) : rnd(.15, .86));
 else if (sp.type === 'ck' && Math.random() < .6) ckCross(tk, gx - sgn(tk) * rnd(90, 210), H / 2 + rnd(-130, 130));
 else if (sp.type === 'ck') { const box = S.P.filter(p => p.team === tk.team && p !== tk && p.role !== 'gk').sort((p, q) => hyp(p.x - gx, p.y - H / 2) - hyp(q.x - gx, q.y - H / 2)); const t = box[Math.random() < .6 ? 0 : Math.min(1, box.length - 1)]; if (t) passTo(tk, t, true); else kick(tk, gx - sgn(tk) * 90, H / 2, 520, 200); }
 else if (sp.type === 'ti') { const t = bestPass(tk, sgn(tk), 0) || nearest(tk.team, tk); if (t) passTo(tk, t, hyp(t.x - tk.x, t.y - tk.y) > 200); else kick(tk, tk.x + sgn(tk) * 150, H / 2, 380, 120); }
 else if (hyp(gx - sp.x, H / 2 - sp.y) < 460) shoot(tk, rnd(-1, 1), S.D.err, rnd(90, 170));
 else { const t = bestPass(tk, sgn(tk), 0); if (t) passTo(tk, t, Math.random() < .4); else kick(tk, tk.x + sgn(tk) * 300, H / 2, 560, 150); }
}
function spEnd() {
 const sp = S.sp, b = S.b; for (const p of S.P) p.prot = 0; S.ph = 'play';
 if (sp.type === 'pen') {
  const gk = S.P.find(p => p.role === 'gk' && p.team !== sp.team);
  if (gk && b.vx && S.parGk) { const tg = Math.max(.05, (gk.x - b.x) / b.vx), yAt = b.y + b.vy * tg, hAt = Math.max(0, b.h + b.vh * tg - 475 * tg * tg), dentro = hAt <= BAR + 2 && Math.abs(yAt - H / 2) <= GW / 2 + 4, volta = dentro && Math.sign(yAt - H / 2) !== S.parGk && Math.random() < (Math.abs(yAt - H / 2) < GW * .34 ? .6 : .3);
   if (volta) { S.parGk = -S.parGk; setMsg('Ele voltou!', 1, 'O goleiro se recuperou'); }
   const y = volta ? yAt : H / 2 + S.parGk * GW * .4, errou = !dentro || (!volta && (Math.abs(yAt - y) > 42 || Math.sign(yAt - H / 2) !== S.parGk));
   S.dive = { gk, y, t: .7 }; gk.dv = { t: .7, dur: .7, y, side: S.parGk, fx: errou }; }
  else if (gk && b.vx) { const tg = Math.max(.05, (gk.x - b.x) / b.vx), yAt = b.y + b.vy * tg, hAt = Math.max(0, b.h + b.vh * tg - 475 * tg * tg); let y = Math.random() < gk.d.at.gk / 100 * (S.parNao ? .85 : .6) * (gk.team ? ({ f: .5, m: .8, d: 1 }[opt.d] || .8) : 1) ? yAt : Math.random() < .25 ? H / 2 : H / 2 + (Math.random() < .5 ? -1 : 1) * GW * rnd(.3, .45);
   if (gk.team === 0 || (H2() && gk.team === 1)) { const lat = gk.team ? penLat(NET.rin.v, NET.host) : penLat(inputVec()), sd = Math.abs(lat) > .3 ? Math.sign(lat) : S.gkSel || 0; y = sd ? H / 2 + sd * GW * .4 : H / 2 + rnd(-1, 1) * GW * .06; }
   /* goleiro que foi para o lado errado (ou ficou longe da bola) não defende: a bola entra onde foi chutada */
   const meio = Math.abs(y - H / 2) < 30, fora = hAt > BAR + 2 || Math.abs(yAt - H / 2) > GW / 2 + 4;
   if (meio) { // ficou no meio: só alcança a bola que vem perto do corpo
    const errou = fora || Math.abs(yAt - H / 2) > 36;
    S.dive = { gk, y: errou ? H / 2 : H / 2 + cl(yAt - H / 2, -14, 14), t: .5 }; gk.dv = null;
    gk.sv = { k: hAt < 13 ? 'chao' : hAt < 40 ? 'enc' : 'esp', t: 0, at: tg, fx: errou };
   } else { // pulou para um canto: a bola no meio passa por onde ele estava
    const errou = fora || Math.abs(yAt - y) > 42 || Math.abs(yAt - H / 2) < 32 || Math.sign(yAt - H / 2) !== Math.sign(y - H / 2);
    S.dive = { gk, y, t: .7 }; gk.dv = { t: .7, dur: .7, y, side: Math.sign(y - gk.y) || 1, fx: errou }; } }
  S.gkSel = 0; S.parGk = null; S.parNao = false; S.cor = null; for (const q of S.P) { q.ru = null; q.ruV = 0; }
  if (!S.so) S.penT = 1.8;
 }
 if (S.so) { S.soT = sp.team; S.ph = 'sok'; S.pt = 2.4; }
 S.sp = null;
}
function contacts(dt) {
 const b = S.b, D = S.D;
 if (S.wall && !b.o) { const Wl = S.wall; Wl.t += dt; if (Wl.t > .6) S.wall = null; else for (const [k, p] of Wl.P.entries()) { if (!S.P.includes(p) || hyp(p.x - Wl.Q[k][0], p.y - Wl.Q[k][1]) > 18) continue; const pul = Wl.t < .45 ? Math.sin(Wl.t / .45 * Math.PI) * 8 : 0; // a barreira pula
   if (b.h < 54 + pul && segD(p.x, p.y, b.px, b.py, b.x, b.y) < PR + BR + 2) { b.vx *= -.25; b.vy = rnd(-1, 1) * 160; b.vh = 150; b.shot = null; b.last = p; S.wall = null; sBounce(); setMsg('Na barreira!', 1); sCrowd(.3); break; } } }
 for (const p of S.P) {
  if (p.slide <= 0 || p.slid) continue;
  const o = b.o;
  if (o && o.team !== p.team && !(S.restart && S.restart.p === o) && !o.hands && hyp(p.x - o.x, p.y - o.y) < PR * 2 + 6) { p.slid = true; if (o.burst > 0) continue; resolveSlide(p, o); return; }
  if (!o && b.h < 12 && segD(p.x, p.y, b.px, b.py, b.x, b.y) < PR + BR + 4) { p.slid = true; kick(p, b.x + Math.cos(p.dir) * 100, b.y + Math.sin(p.dir) * 100, 260, 30); return; }
 }
 if (b.o) {
  const o = b.o; if (o.prot > 0) return;
  for (const p of S.P) {
   if (p.team === o.team || busy(p) || p.sc > 0) continue; if (hyp(p.x - o.x, p.y - o.y) > PR * 2 + 8) continue;
   const skill = p.d.at.def / 75 * (1.45 - o.d.at.dri / 100);
   const rate = p.lunge > 0 ? 60 : p.role === 'gk' ? 6 : (p === S.ctrl ? 2.8 : p.team ? 1.4 * D.st : 1.1) * skill;
   const pc = ((p.x - o.x) * Math.cos(o.dir) + (p.y - o.y) * Math.sin(o.dir)) / (hyp(p.x - o.x, p.y - o.y) || 1), prf = pc < -.2 ? (p.lunge > 0 ? .7 : .4) : pc < .3 ? .8 : 1;
   if (Math.random() < rate * dt * prf) {
    const pf = p.role === 'gk' ? 0 : p.lunge > 0 ? .07 * (1.35 - p.d.at.def / 100) * (p.team === 0 ? D.fk : 1) : p.team ? .03 : 0;
    if (Math.random() < pf) { foul(p, o, false, false); return; }
    if (S.varFalta && S.varFalta.team !== p.team) S.varFalta = null; if (S.ph === 'play' && p.role !== 'gk' && (p.x - W / 2) * sgn(p) > 0 && Math.random() < .2) S.varFalta = { team: p.team, pos: [o.x, o.y], fr: recRef() };
    b.o = p; p.prot = p.role === 'gk' ? 99 : .5; p.hold = .9; o.sc = .8; o.stun = p.lunge > 0 ? .6 : .35; if (p.role !== 'gk') { const ca = Math.atan2(o.y - p.y, o.x - p.x); p.dir = ca; p.ka = Math.max(p.ka || 0, .12); } b.want = null; b.shot = null; sTackle(); if (p.team === 0 && talvez) talvez(.45, 'desarme'); if (p.team === 0 && p.role !== 'gk') tomaH(p); break;
   }
  }
  return;
 }
 let best = null, bd = 1e9; const sp = hyp(b.vx, b.vy);
 for (const p of S.P) {
  if (p.kc > 0 || busy(p) || (p.dv && p.dv.fx) || (p.sv && p.sv.fx)) continue; if (b.tl && b.want === b.tl && p !== b.tl && p.team === b.tl.team) continue; const gk = p.role === 'gk';
  if (!gk && !b.o && S.ph === 'play' && !S.cab && b.h > 18 && b.h < 62 && b.last && b.last.team === p.team && b.last !== p && Math.abs(goalX(p) - p.x) < 560 && segD(p.x, p.y, b.px, b.py, b.x, b.y) < PR + BR + 10 && voleioQuer(p)) { voleio(p); return; } if (b.h > (gk ? (p.dv || p.sv ? BAR + 4 : 58) : 20)) continue;
  const r = PR + BR + 3 + (gk ? 14 * (p.team ? D.gk : D.my) * p.d.at.gk / 80 + (p.dv && p.dv.t > -.1 ? 18 : 0) : 0), d = segD(p.x, p.y, b.px, b.py, b.x, b.y);
  if (d < r && d < bd) { if (!gk && sp > 560 && b.last && p.team !== b.last.team) { if (S.ph === 'play' && !S.varPen && b.h > 6 && Math.abs(p.y - H / 2) < BXW && (p.team === 0 ? p.x < BXD : p.x > W - BXD) && Math.random() < .3) S.varPen = { mao: true, team: 1 - p.team, vi: p, x: p.x, y: p.y, t: 1.8, fr: recRef() }; b.vx *= -.35; b.vy *= .6; b.vh = 90; p.kc = .25; sBounce(); continue; } best = p; bd = d; }
 }
 // pênalti no meio, bola alta: o goleiro salta e espalma para cima
 if (best && best.role === 'gk' && best.sv && !b.o && (best.sv.k === 'esp' || b.h > 44)) { b.vx *= .3; b.vy = rnd(-1, 1) * 70; b.vh = 420; b.h = Math.max(b.h, BAR - 10); best.kc = .8; best.sv.pal = true; b.last = best; b.shot = null; b.defl = true; sBounce(); setMsg('Espalmou!', .9); sCrowd(.35); return; }
 // chute forte no goleiro adversário: nem sempre ele segura (espalma ou a bola passa)
 if (best && best.role === 'gk' && b.shot && b.shot.team !== best.team && !b.alvo) { b.alvo = true; S.st.alv[b.shot.team]++; }
 if (best && best.role === 'gk' && !(best.sv && (S.so || S.penT > 0)) && b.shot && (NET.on ? b.shot.team !== best.team : best.team === 1 && b.shot.team === 0) && sp > 420 && !b.rolled) {
  b.rolled = true; const pc = (NET.on ? .65 : { f: .45, m: .65, d: .82 }[opt.d] || .65) * (best.d.at.gk / 80) + (best.sv ? .25 : 0); // bola no corpo: segura mais
  if (Math.random() > pc) {
   if (best.sv) best.sv.pal = true; if (best.sv || Math.random() < .5) { b.vx *= -.3; b.vy = rnd(-1, 1) * 260; b.vh = 120; b.h = Math.max(b.h, 4); best.kc = .45; sBounce(); setMsg('Espalmou!', .9); sCrowd(.3); }
   else best.kc = .6;
   best = null;
  }
 }
 if (best && S.offs) { const i = S.offs.ids.indexOf(best); if (best.team === S.offs.team && i >= 0) { if (S.offs.mg[i] < 45 && Math.random() < .4) { S.varOff = { team: best.team, pos: S.offs.pos[i], L: S.offs.L, fr: S.offs.fr }; S.offs = null; } else { offside(best, S.offs.pos[i]); return; } } S.offs = null; }
 if (best && S.offs && S.offs.q) { const j = S.offs.q.indexOf(best); if (j >= 0 && best.team === S.offs.team) S.quase = { team: best.team, pos: S.offs.qp[j], L: S.offs.L, fr: S.offs.fr }; }
 if (best && S.varOff && best.team !== S.varOff.team) S.varOff = null;
 if (best && S.varFalta && best.team !== S.varFalta.team) S.varFalta = null;
 if (best && S.quase && best.team !== S.quase.team) S.quase = null;
 if (best) {
  if (b.pasT === 0 && best.team === 0) escEv('passe'); if (best.runA > 0 && b.last && b.last.team === best.team && b.last !== best && b.pasT != null && talvez) talvez(.6, 'lancamento');
  if (b.pasT != null) { if (best.team === b.pasT) S.st.pac[best.team]++; b.pasT = null; }
  toque(best); b.o = best; b.want = null; best.prot = .35; b.h = 0; b.vh = 0;
  if (best.role !== 'gk') { best.dom = cl(sp / 900, .1, .6) * (1.3 - best.d.at.dri / 100); if (best.team === 0 && best === S.ctrl && !S.coach) { const v = inputVec(), mm = hyp(v.x, v.y); if (mm > .5) { best.dir = Math.atan2(v.y, v.x); best.burst = Math.max(best.burst || 0, .3); } } }
  if (best.role === 'gk') { if (best.team === 0 && S.penT > 0 && sp > 380 && !NET.on) conquista('pegou'); best.hold = .9; best.prot = 99; best.hands = true; S.restart = { team: best.team, p: best, x: best.x, y: best.y, t: 0, box: true }; if (sp > 380 && b.last && b.last.team !== best.team) { setMsg('Defesa!', 1.1); sCrowd(.35); hlMark('defesa'); if (onSave) onSave(best); } }
  else if (best.team === 0) { tomaH(best); if (b.last && b.last.team === 1 && talvez) talvez(.3, 'posse', { P: nomeP(best) }); }
  b.shot = null;
 }
}
function goalKick(team) {
 const b = S.b, gk = S.P.find(p => p.team === team && p.role === 'gk'); if (!gk) return;
 gk.x = team ? W - 45 : 45; gk.y = H / 2; gk.vx = gk.vy = 0; gk.dir = team ? Math.PI : 0;
 Object.assign(b, { o: gk, vx: 0, vy: 0, h: 0, vh: 0, want: null }); gk.hold = 1.3; gk.prot = 99; S.restart = { team, p: gk, x: gk.x, y: gk.y, t: 0, box: true };
}
const _hA = new THREE.Vector3(), _hB = new THREE.Vector3();
function ballPhys(dt) {
 const b = S.b; b.px = b.x; b.py = b.y;
 if (b.o) { const o = b.o, hd = o.hands; if (!hd && S.ph === 'play' && o.role !== 'gk') { const sp = hyp(o.vx, o.vy), T2 = 2 * Math.PI, u = (((o.ph || 0) % T2) + T2) % T2 / T2; if (o.uAnt != null && u < o.uAnt - .5 && sp > 50) o.toqT = .14; o.uAnt = u; const ad = (sp > 50 ? Math.min(1, sp / 260) * (o.spr ? 24 : 9) * Math.pow(1 - u, 1.6) : 0) + (o.dom > 0 ? o.dom * 30 : 0), tx = o.x + Math.cos(o.dir) * (OFF + ad), ty = o.y + Math.sin(o.dir) * (OFF + ad), k = 1 - Math.exp(-18 * dt); b.x += o.vx * dt; b.y += o.vy * dt; b.x += (tx - b.x) * k; b.y += (ty - b.y) * k; if (hyp(b.x - tx, b.y - ty) > 30) { b.x = tx; b.y = ty; } b.rot = (b.rot || 0) + sp * dt; } else { b.x = o.x + Math.cos(o.dir) * (hd ? 9 : OFF); b.y = o.y + Math.sin(o.dir) * (hd ? 9 : OFF); } b.vx = o.vx; b.vy = o.vy; b.h = hd ? 24 : 0; b.vh = 0;
  // goleiro deitado depois do mergulho: a bola fica nas mãos esticadas, perto do chão
  if (hd && o.dv) { const D = o.dv, u = D.t > 0 ? 1 - D.t / D.dur : 1, ang = 1.45 * Math.min(1, u * 2.4), lift = D.t > 0 ? Math.sin(Math.min(1, u * 1.5) * Math.PI) * 18 : 0; b.x = o.x + Math.cos(o.dir) * 4; b.y = o.y + (D.side || 1) * Math.sin(ang) * 48; b.h = Math.max(0, lift + Math.cos(ang) * 48 - 3); } if (b.y < GT + BR || b.y > GB - BR) b.x = cl(b.x, BR, W - BR); b.y = cl(b.y, BR, H - BR); checkGoal(); return; }
 if (b.h > 0 || b.vh > 0) { b.vh -= 950 * dt; b.h += b.vh * dt; if (b.h <= 0) { b.h = 0; if (b.vh < -90) { b.vh = -b.vh * .5; b.vx *= .88; b.vy *= .88; sBounce(); } else b.vh = 0; } }
 if (b.spin) { const r = b.spin * dt, c = Math.cos(r), sn = Math.sin(r), vx = b.vx; b.vx = vx * c - b.vy * sn; b.vy = vx * sn + b.vy * c; b.spin *= Math.exp(-(b.h > 0 ? .6 : 3) * dt); if (Math.abs(b.spin) < .02) b.spin = 0; }
 if (S.vento && b.h > 2) b.vy += S.vento * dt; b.x += b.vx * dt; b.y += b.vy * dt; const poca = b.h <= 0 && POCAS.length && naPoca(b.x, b.y), f = Math.exp(-(b.h > 0 ? .3 : poca ? 7.5 : S.clima === 'chuva' ? .8 : S.clima === 'neve' ? 1.5 : 1.1) * dt);
 if (poca && R) { const sp = Math.hypot(b.vx, b.vy); b.spT = (b.spT || 0) - dt; if (sp > 60 && b.spT <= 0) { b.spT = .12; respingo(b.x, b.y, Math.min(1.4, sp / 400)); } } b.vx *= f; b.vy *= f;
 if (poca && Math.hypot(b.vx, b.vy) < 70) { b.vx = b.vy = 0; b.spin = 0; } // a água segura a bola: ela para na poça
 if (b.x >= BR && b.x <= W - BR) b.net = false;
 const live = S.ph === 'play';
 for (const side of [0, 1]) {
  if (!(side ? b.x > W - BR : b.x < BR)) continue;
  const fromIn = side ? b.px <= W - BR + .01 : b.px >= BR - .01, mouth = b.y >= GT && b.y <= GB;
  if (!b.net && fromIn && mouth && b.h <= BAR - 4) b.net = true;
  if (b.net) {
   if (b.y < GT + BR) { b.y = GT + BR; b.vy = Math.abs(b.vy) * .4; } if (b.y > GB - BR) { b.y = GB - BR; b.vy = -Math.abs(b.vy) * .4; } if (b.h > BAR - 8) { b.h = BAR - 8; b.vh = -Math.abs(b.vh) * .3; }
   const back = side ? W + GD - BR : -GD + BR; if (side ? b.x > back : b.x < back) { b.x = back; b.vx *= -.15; b.vy *= .5; }
  } else if (live) {
   if (side ? b.x > W + BR : b.x < -BR) { if (mouth && b.h > BAR - 4 && b.last && b.last.team !== side) { setMsg('Por cima!', 1); sCrowd(.25); } endOut(side); return; }
  } else if (S.so) { if (!b.saiu) b.saiu = mouth && b.h > BAR - 4 ? 'alto' : 'fora'; const lim = side ? W + GD + 90 : -GD - 90; if (side ? b.x > lim : b.x < lim) { b.x = lim; b.vx = 0; b.vy *= .3; } }
  else { b.x = side ? W - BR : BR; b.vx = -b.vx * .6; sBounce(); }
 }
 if (live && !b.net && (b.y < -BR || b.y > H + BR)) { sideOut(); return; }
 if (!live || b.net) { if (b.y < BR) { b.y = BR; b.vy = Math.abs(b.vy) * .7; } if (b.y > H - BR) { b.y = H - BR; b.vy = -Math.abs(b.vy) * .7; } }
 checkGoal();
}
function checkGoal() { const b = S.b; if (S.ph !== 'play' || b.y < GT || b.y > GB) return; if (b.x < -BR) goal(1); else if (b.x > W + BR) goal(0); }
function goal(side) {
 if (S.b.shot && S.b.shot.team === side && !S.b.alvo) S.st.alv[side]++; S.b.alvo = true;
 const b = S.b, sc = b.last; S.score[side]++; const foiDemo = !!S.demo; if (foiDemo) demoFim(); if (side === 0 && !foiDemo) escEv('gol'); if (S.treino && side === 0) { S.treino.g = S.score[0]; S.treino.gy = b.y; (S.treino.hit = S.treino.hit || [])[S.treino.i - 1] = 1; }
 if (side === 0 && S.fkT > 0 && S.fkC && sc && sc.team === 0) { S.rFk = Object.assign({}, S.fkC); conquista('falta'); }
 if (side === 0 && !NET.guest) { conquista('gol1'); const tg = rec.g + 1; if (tg >= 10) conquista('gol10'); if (tg >= 50) conquista('gol50'); if (tg >= 100) conquista('gol100'); if (tg >= 250) conquista('gol250');
  if (S.rFk && CNT('faltas') >= 3) conquista('falta3'); if (S.penT > 0) conquista('penGol'); if (b.tipo === 'cav') conquista('cavadinha'); if (b.tipo === 'efe') conquista('efeitoGol'); if (b.tipo === 'cab') conquista('cabecaGol');
  if ((S.half || 1) >= 2 && S.t > S.dur * .93) conquista('ultimo'); if (S.score[0] >= 6) conquista('chuvaGol'); }
 { const tid = side === 0 ? S.me : S.op; if (temGrito(tid) && !S.treino) setTimeout(() => { if (S && (S.ph === 'goal' || S.ph === 'replay')) { sCrowd(1); speak(gritoDe(TB[tid]) + ' ' + gritoDe(TB[tid])); } }, 2600); }
 S.golaco = !S.treino && !S.penT && (['cab', 'efe', 'cav'].includes(b.tipo) || (b.shotD || 0) > 360);
 if (S.score[1] > S.score[0]) S.perdeu = true; S.lastGoal = side; S.ph = 'goal'; S.pt = 3.4; b.o = null; S.jump = 3.4; S.dive = null;
 { const q = S.tq, tm = side === 0 ? S.me : S.op; S.abr = q && q.team === side && q.prev && q.prev !== q.cur && q.prev.team === side && q.prev.role !== 'gk' ? q.prev : null; if (!S.gols) S.gols = []; S.gols.push(q && q.team === side && q.cur ? { t: tm, side, i: q.cur.d.ri, a: q.prev && q.prev !== q.cur ? q.prev.d.ri : null } : { t: tm, side, i: null, a: null }); S.tq = null;
  const ug = S.gols[S.gols.length - 1]; if (side === 0 && !NET.guest && !S.treino) { if (ug.a != null) conquista('garcom'); if (ug.i != null) { const n = S.gols.filter(g => g.side === 0 && g.i === ug.i).length; if (n >= 3) conquista('hat'); if (n >= 4) conquista('poker'); } } }
 S.varGol = S.varOff && S.varOff.team === side ? { kind: 'anula', side, pos: S.varOff.pos, vl: [S.varOff.L, S.varOff.pos[0], S.varOff.pos[1]], fr: S.varOff.fr }
  : S.varFalta && S.varFalta.team === side ? { kind: 'anulaFalta', side, pos: S.varFalta.pos, fr: S.varFalta.fr }
  : S.quase && S.quase.team === side && Math.random() < .45 ? { kind: 'valida', side, pos: S.quase.pos, vl: [S.quase.L, S.quase.pos[0], S.quase.pos[1]], fr: S.quase.fr }
  : Math.random() < .12 ? { kind: 'confirma', side } : null;
 S.varOff = null; S.varPen = null; S.varFalta = null; S.quase = null;
 S.cel = null;
 if (S.varGol && S.varGol.kind === 'valida') { S.score[side]--; hud(); setTimeout(() => { if (S && S.ph === 'goal') { setMsg('🚩 Bandeira levantada!', 2.4, 'O bandeirinha marcou impedimento... o VAR vai checar!'); S.lnF = { i: side, t: 2.6 }; } }, 900); }
 celPick(side);
 if (side === 0) {
  const sp0 = sc && sc.team === 0 && sc.role !== 'gk' ? sc : S.P.filter(p => p.team === 0 && p.role !== 'gk').sort((p, q) => hyp(p.x - b.x, p.y - b.y) - hyp(q.x - b.x, q.y - b.y))[0];
  if (sp0) S.cel = { p: sp0, t: 0, k: S.ctx && S.ctx.mode === 'cj' && sp0.d && sp0.d.cj && CJ && CJ.cel ? CJ.cel : celFav(), a: Math.random() < .5 ? 1 : -1, par: S.abr && S.abr !== sp0 ? S.abr : null };
  rec.g++; setTimeout(() => { if (S && run) cantoNome(0, S.cjCanta && CJ ? CJ.nome : 0); }, 3800); telaoGol(sc && sc.team === 0 && nomeD(sc.d) ? nomeD(sc.d) : TB[S.me].n); if (SD.fogos || S.classico || (S.ctx && S.ctx.final)) fogosCeu(7, coresKit(S.k[0])); if (SD.sinal || S.classico) sinalizadores(coresKit(S.k[0]), 14); torcidaGol(); const who = sc && sc.team === 0 && nomeD(sc.d) ? nomeD(sc.d) : TB[S.me].n;
  S.ultQuem = who; S.fotoT = performance.now() + 420; S.fotoQuem = who; S.fotoCj = !!(S.ctx && S.ctx.mode === 'cj' && sc && sc.team === 0 && sc.d && sc.d.cj); S.cjCanta = S.fotoCj && (S.cjGm = (S.cjGm || 0) + 1) >= 2; setMsg('GOOOOL!', 3, `do ${who}!`); confetti(); if (narrate) narrate('golNosso', { P: sc && sc.team === 0 ? nomeP(sc) : TB[S.me].n }); else speak(`Gol do ${who}!`); sCrowd(1);
  if (S.ctx.mode === 'cj' && CJ && sc && sc.d && sc.d.cj) setTimeout(() => { if (S && (S.ph === 'goal' || S.ph === 'replay')) speak(`Gooool do ${CJ.nome}! Camisa ${CJ.n}, o craque do ${TB[S.me].n}!`); }, 1500);
  try { navigator.vibrate && navigator.vibrate([80, 60, 180]); } catch (e) {}
 } else {
  if (H2()) { const sp1 = sc && sc.team === 1 && sc.role !== 'gk' ? sc : S.P.filter(p => p.team === 1 && p.role !== 'gk').sort((p, q) => hyp(p.x - b.x, p.y - b.y) - hyp(q.x - b.x, q.y - b.y))[0], R = CELS.slice(0, 6).map(c => c[0]); if (sp1) S.cel = { p: sp1, t: 0, k: R[Math.floor(Math.random() * 6)], a: Math.random() < .5 ? 1 : -1, par: S.abr && S.abr !== sp1 ? S.abr : null }; }
  setMsg(`Gol do ${TB[S.op].n}`, 2.6, 'Bora virar!'); sCrowd(.45); S.silAte = performance.now() + 9000; telaoGol(sc && sc.team === 1 && nomeD(sc.d) ? nomeD(sc.d) : TB[S.op].n); if (narrate) narrate('golDeles'); }
 hud();
}
// botões de comemoração para quem fez o gol (aparecem por alguns segundos)
function celPick(side) {
 const mine = NET.guest ? side === 1 : side === 0; const el = $('celP'); if (!el) return;
 if (!mine) { el.classList.add('hidden'); return; }
 el.innerHTML = '<b>Escolha a comemoração</b><div>' + CELJ().map(([k, e, n]) => `<button data-c="${k}"><span>${e}</span>${n}</button>`).join('') + '</div>';
 el.classList.remove('hidden'); clearTimeout(S.celT); S.celT = setTimeout(() => el.classList.add('hidden'), 3200);
}
function celApply(k) {
 const c = S && S.cel; if (!c || S.ph !== 'goal') return;
 c.k = k; c.t = 0; c.a = Math.random() < .5 ? 1 : -1; S.pt = Math.max(S.pt, 2.8);
}
$('celP').onclick = e => { const b = e.target.closest('button'); if (!b) return; audio(); const k = b.dataset.c; $('celP').classList.add('hidden'); if (NET.guest) netR({ t: 'cel', k }); else celApply(k); };
function celebrate(dt, now) {
 const b = S.b, s = S.lastGoal;
 for (const p of S.P) {
  if (p.role === 'gk' && p.dv) { p.dv.t = Math.max(-3, p.dv.t - dt); if (p.dv.t > 0) seek(p, p.x, p.dv.y, 300, dt); else steer(p, 0, 0, dt, 10); continue; }
  if (p.role === 'gk' || p.fall > 0) { steer(p, 0, 0, dt); continue; }
  const c = S.cel;
  if (c && p === c.p) { celMove(p, c, dt); continue; }
  if (c && p === c.par) { const lado = p.x < c.p.x ? -1 : 1, tx = c.p.x + lado * 20, ty = c.p.y + 4, d = hyp(tx - p.x, ty - p.y); if (d > 10 && !p.abr) seek(p, tx, ty, 290, dt); else { steer(p, 0, 0, dt, 12); p.dir = Math.atan2(c.p.y - p.y, c.p.x - p.x); p.abr = true; } continue; }
  if (p.team === s) { const fx = c ? c.p.x - (c.p.x > W / 2 ? 1 : -1) * (38 + (p.d.n % 3) * 16) : cl(b.x, 60, W - 60) - (s ? -1 : 1) * (50 + (p.d.n % 3) * 18), fy = c ? c.p.y + (p.d.n - 6) * 11 : b.y + (p.d.n - 6) * 16; seek(p, fx, fy, 170, dt); p.jy = Math.abs(Math.sin(now * 9 + p.d.n)) * 9; }
  else seek(p, p.hx, p.hy, 70, dt);
 }
 move(dt);
}
function celMove(p, c, dt) {
 c.t += dt; const t = c.t, toCam = ((p.team === 1) !== ((S.half || 1) % 2 === 0) ? -1 : 1) * Math.PI / 2; p.jy = 0;
 if (c.k === 'aviao') { if (t < .05) p.dir = Math.atan2(H / 2 - p.y, W / 2 - p.x); p.dir += dt * 2.3 * c.a; p.vx = Math.cos(p.dir) * 200; p.vy = Math.sin(p.dir) * 200; return; }
 if (c.k === 'joelho') { if (t < .45) { const a = Math.atan2(cl(p.y + 120, 0, H) - p.y, (W / 2 - p.x) * .3); p.vx = Math.cos(a) * 300; p.vy = Math.sin(a) * 300; } else { const f = Math.exp(-2.2 * dt); p.vx *= f; p.vy *= f; } return; }
 if (c.k === 'mortal' && t < .5) { const a = Math.atan2(H / 2 - p.y, W / 2 - p.x); steer(p, Math.cos(a) * 190, Math.sin(a) * 190, dt); return; }
 steer(p, 0, 0, dt, 10); if (hyp(p.vx, p.vy) < 30) p.dir = toCam;
}
function celPose(m, c) {
 const t = c.t, A = m.arms, Lg = m.legs, B = m.body;
 if (c.k === 'danca') { const w = Math.sin(t * 9); B.rotation.z = w * .22; B.position.y = Math.abs(w) * 3; A[0].rotation.x = -1.7 + w * 1.1; A[1].rotation.x = -1.7 - w * 1.1; Lg[0].rotation.x = w * .45; Lg[1].rotation.x = -w * .45; m.g.rotation.y += Math.sin(t * 2.2) * .5; }
 else if (c.k === 'aviao') { A[0].rotation.x = A[1].rotation.x = 0; A[0].rotation.z = -1.45; A[1].rotation.z = 1.45; B.rotation.z = -.38 * c.a; }
 else if (c.k === 'mortal' && t >= .5) { const u = ((t - .5) % 1.15) / 1.15, th = -u * Math.PI * 2; B.rotation.set(th, 0, 0); B.position.set(0, 26 - 26 * Math.cos(th) + Math.sin(u * Math.PI) * 30, -26 * Math.sin(th)); A[0].rotation.x = A[1].rotation.x = -2.9; Lg[0].rotation.x = Lg[1].rotation.x = -.5 * Math.sin(u * Math.PI); }
 else if (c.k === 'joelho' && t >= .45) { B.position.y = -8; B.rotation.x = -.38; Lg[0].rotation.x = Lg[1].rotation.x = 1.45; A[0].rotation.x = A[1].rotation.x = -2.7; A[0].rotation.z = -.55; A[1].rotation.z = .55; }
 else if (c.k === 'ninar') { const w = Math.sin(t * 5); A[0].rotation.x = A[1].rotation.x = -1.25; A[0].rotation.z = .75; A[1].rotation.z = -.75; B.rotation.y = w * .4; B.rotation.z = w * .08; Lg[0].rotation.x = Lg[1].rotation.x = 0; }
 else if (c.k === 'arco') { const u = t % 1.6; A[0].rotation.x = -1.57; A[0].rotation.z = -.15; A[1].rotation.x = u < 1.1 ? -1.4 : -1.57; A[1].rotation.z = u < 1.1 ? .9 : .2; B.rotation.y = .55; Lg[0].rotation.x = .25; Lg[1].rotation.x = -.25; }
 else if (c.k === 'soco') { const w = Math.max(0, Math.sin(t * 6)); B.position.y = w * 12; A[1].rotation.x = -2.95; A[1].rotation.z = .1; A[0].rotation.x = .2; Lg[0].rotation.x = Lg[1].rotation.x = -w * .5; }
 else if (c.k === 'contin') { A[1].rotation.x = -2.2; A[1].rotation.z = 1.05; A[0].rotation.x = 0; A[0].rotation.z = -.12; Lg[0].rotation.x = Lg[1].rotation.x = 0; B.rotation.set(0, 0, 0); }
 else if (c.k === 'robo') { const st = Math.floor(t * 3.2); A[0].rotation.x = st % 2 ? -1.57 : 0; A[1].rotation.x = st % 2 ? 0 : -1.57; A[0].rotation.z = -.16; A[1].rotation.z = .16; Lg[0].rotation.x = Lg[1].rotation.x = 0; B.rotation.set(0, ((st % 4) - 1.5) * .4, 0); B.position.y = st % 2 ? 1.5 : 0; }
 else if (c.k === 'coracao') { const w = Math.sin(t * 4); A[0].rotation.x = A[1].rotation.x = -2.75; A[0].rotation.z = .5; A[1].rotation.z = -.5; B.rotation.z = w * .1; B.position.y = Math.abs(w) * 2; Lg[0].rotation.x = Lg[1].rotation.x = 0; if (Math.random() < .12) S.cf.push({ x: .5 + rnd(-1, 1) * .08, y: .45, vx: rnd(-1, 1) * .05, vy: -.12, r: 0, vr: 0, l: 1.6, c: '#ff2d6f', h: 1 }); }
}
function refUpdate(dt) {
 const r = S.ref, b = S.b; let tx, ty;
 if (S.sp && (S.ph === 'foul' || S.ph === 'sp')) { tx = S.sp.x + (S.sp.x < W / 2 ? 60 : -60); ty = S.sp.y + (S.sp.y < H / 2 ? 75 : -75); }
 else { tx = b.x + (b.x < W / 2 ? 70 : -70); ty = b.y + (b.y < H / 2 ? 130 : -130); }
 tx = cl(tx, 30, W - 30); ty = cl(ty, 25, H - 25);
 const dx = tx - r.x, dy = ty - r.y, d = hyp(dx, dy), sp = d < 20 ? 0 : Math.min(190, d * 2), k = Math.min(1, dt * 5);
 r.vx += ((d ? dx / d : 0) * sp - r.vx) * k; r.vy += ((d ? dy / d : 0) * sp - r.vy) * k; r.x += r.vx * dt; r.y += r.vy * dt;
 r.dir = hyp(r.vx, r.vy) > 20 ? Math.atan2(r.vy, r.vx) : Math.atan2(b.y - r.y, b.x - r.x);
 if (r.cardT > 0) r.cardT -= dt;
}
function doSub(team, p, d) {
 const bn = S.bench[team], i = bn.indexOf(d); if (i < 0 || S.subs[team] <= 0) return;
 bn[i] = p.d; p.d = d; S.subs[team]--; p.stun = p.slide = p.fall = 0;
 if (p.m) { pRoot.remove(p.m.g); disposeTree(p.m.g); } p.m = playerMesh(p); pRoot.add(p.m.g);
}
/* ================= replay do gol ================= */
const RHZ = 30, RMAX = 330, RGOL = 135, RSPD = .5;
function recFrame(dt) {
 S.recT = (S.recT || 0) + dt; if (S.recT < 1 / RHZ) return; S.recT = 0;
 const b = S.b, r = S.ref, R = S.rec || (S.rec = []);
 R.push({ b: [b.x, b.y, b.h, b.vx, b.vy], r: [r.x, r.y, r.dir, r.vx, r.vy], p: S.P.map(p => [p, p.x, p.y, p.dir, p.vx, p.vy, p.slide, p.fall, p.ka, p.burst, p.lunge, p.jy, p.dv ? [p.dv.t, p.dv.dur, p.dv.y, p.dv.side, !!p.dv.fx] : 0, p.enc || 0, p.hands ? 1 : 0, p.stun > 0 ? p.stun : 0, p.sv ? [p.sv.k, p.sv.t, p.sv.at, p.sv.fx ? 1 : 0, p.sv.pal ? 1 : 0] : 0, p.ped > 0 ? p.ped : 0, p.pedS || 0, p.cav ? [p.cav.t, p.cav.pulou ? 1 : 0] : 0, p.ru || 0, p.ruS || 0, p.ruV || 0]) });
 if (R.length > RMAX) R.shift();
}
function hlAdd(F, tag) {
 if (!S || S.treino || S.esc || NET.guest || !F || F.length < 20) return; const L = S.hl || (S.hl = []), now = performance.now();
 if (tag === 'gol') { for (let i = L.length - 1; i >= 0; i--) if (L[i].tag !== 'gol' && now - L[i].at < 6000) L.splice(i, 1); }
 else if (L.filter(c => c.tag !== 'gol').length >= 3) return;
 L.push({ f: F.slice(), tag, at: now }); while (L.length > 7) { const i = L.findIndex(c => c.tag !== 'gol'); L.splice(i >= 0 ? i : 0, 1); }
}
function hlMark(tag) { if (!S || NET.guest || S.treino || S.esc) return; const now = performance.now(); if (S.hlUlt && now - S.hlUlt < 4000) return; S.hlUlt = now; setTimeout(() => { if (S && S.rec && S.ph !== 'replay' && !S.fim) hlAdd(S.rec.slice(-115), tag); }, 1600); }
const HLN = { gol: '⚽ Gol', defesa: '🧤 Defesa', drible: '🪄 Drible', vol: '💥 Voleio', bic: '🚲 Bicicleta' };
function hlPlay() {
 if (!S || !S.hl || !S.hl.length) return; audio(); S.hlI = 0; screen(null); show(['hud'], true); document.body.classList.add('playing'); run = true; paused = false; last = performance.now(); speak('Os melhores momentos do jogo!'); hlNext();
}
function hlNext() {
 const c = S && S.hl[S.hlI++]; if (!c) return hlFim();
 startReplay({ f: c.f, sp: c.tag === 'gol' ? .55 : .7, hl: 1 }); const el = $('rpl'); el.dataset.vr = 'h'; el.innerHTML = `<b>🎬 MELHORES MOMENTOS</b><span>${HLN[c.tag] || ''} · ${S.hlI} de ${S.hl.length} · toque para pular</span>`;
}
function hlFim() { if (!S) return; run = false; S.ph = 'end'; S.rp = null; show(['rpl', 'hud', 'msg', 'card'], false); document.body.classList.remove('playing', 'replay'); screen('end'); }
function rplTxt(vr) { const el = $('rpl'); if (el.dataset.vr === String(!!vr)) return; el.dataset.vr = String(!!vr); el.innerHTML = vr ? '<b>📺 VAR</b><span>revendo o lance</span>' : '<b>⏪ REPLAY</b><span>toque para pular</span>'; }
function startReplay(o) {
 o = o || {}; if (!o.v && !o.hl && !o.f && !S.treino && S.rec) hlAdd(S.rec.slice(Math.max(0, S.rec.length - RGOL)), 'gol'); const F = o.f || S.rec;
 S.ph = 'replay'; S.rp = { fk: o.fk || null, f: F, t: (o.v ? o.i0 : o.cab ? Math.max(0, Math.min(F.length - RGOL, o.cab.fr - 55)) : Math.max(0, F.length - RGOL)) / RHZ, cab: o.cab || null, passe: 1, end: o.i1 != null ? o.i1 : F.length - 1, v: o.v || null, fr: o.fr, frT: 0, sp: o.sp || RSPD, gx: o.gx, gol: o.gol || 0, hl: o.hl || 0 }; S.vr = !!o.v; S.vl = null;
 S.rec = []; S.cf = []; S.aim = null; S.ref.cardT = 0;
 show(['msg', 'card'], false); rplTxt(S.vr); if (o.gol) { const el = $('rpl'); el.dataset.vr = 'g'; el.innerHTML = '<b>⭐ GOLAÇO</b><span>câmera lenta · toque para pular</span>'; } show(['rpl'], true); document.body.classList.add('replay'); if (talvez && !o.v && !o.hl) talvez(.6, 'replay'); replayStep(0); camSnap();
}
function endReplay() {
 if (S.rp && S.rp.hl) { for (const p of S.P) { p.ru = 0; p.ruV = 0; p.cav = null; } S.rp = null; return hlNext(); }
 for (const p of S.P) { if (p.cav && p.cav.rp) p.cav = null; p.ru = 0; p.ruV = 0; }
 const v = S.rp && S.rp.v; S.rp = null; S.vr = false; S.vl = null; show(['rpl'], false); document.body.classList.remove('replay');
 if (v) { varDecide(v); return; }
 if (S.treino) { camSnap(); treinoProx(); return; }
 if (S.ctx && S.ctx.mode === 'album') { stopMatch(); openTrof(); return; }
 kickoff(S.lastGoal === 0 ? 1 : 0);
}
function replayStep(dt) {
 const rp = S.rp, F = rp.f;
 if (rp.t > 1e8) { endReplay(); return; }
 /* VAR: congela no momento do lance e mostra a linha / a falta */
 if (rp.fr != null && rp.t * RHZ >= rp.fr && rp.frT < (rp.ang2 ? 1.6 : 2.2)) { if (rp.frT === 0) { rp.t = rp.fr / RHZ; const v = rp.v; rp.foco = v.foco || (v.kind === 'pen' ? [v.v.x, v.v.y] : v.pos); if (v.vl) S.vl = v.vl;
  const MV = { anula: ['Olha a linha!', 'O atacante estava na frente do penúltimo defensor'], valida: ['Olha a linha!', 'O atacante estava atrás do penúltimo defensor'], anulaFalta: ['Olha a falta!', 'Teve falta no começo da jogada'], pen: v.v && v.v.mao ? ['Mão na bola! ✋', 'O braço do defensor bloqueou a bola'] : ['Olha a falta!', 'Ele foi derrubado dentro da área'], foraArea: ['Olha a linha da área!', 'A falta foi fora da área'], dentroArea: ['Olha a linha da área!', 'A falta foi dentro da área'], vermelho: ['Último homem!', 'Ele impediu um gol claro'], amarelo: ['Olha o lance', 'Foi só uma falta comum'] }[v.kind];
  if (MV) setMsg(rp.ang2 ? '📺 Outro ângulo' : MV[0], 2.1, MV[1]); } rp.frT += dt;
  if (rp.frT >= 2.2 && !rp.ang2 && varGente(rp.v) && !S.vl) { rp.ang2 = true; rp.frT = 0; rp.t = Math.max(0, rp.fr - 40) / RHZ; return; } for (const p of S.P) { p.vx = p.vy = 0; } S.b.vx = S.b.vy = 0; return; }
 S.vl = null; { const f0 = rp.t * RHZ, perto = (rp.fr != null && Math.abs(f0 - rp.fr) < 30) || (rp.cab && Math.abs(f0 - rp.cab.fr) < 28); rp.t += dt * rp.sp * (perto ? .5 : 1); } const fi = rp.t * RHZ;
 if (fi >= rp.end) { if (rp.fr != null && rp.frT === 0) { rp.t = rp.fr / RHZ; return; } if (rp.cab && rp.passe !== 2) { rp.passe = 2; rp.t = Math.max(0, rp.cab.fr - 36) / RHZ; rp.end = Math.min(F.length - 1, rp.cab.fr + 30); setMsg('🗣️ Olha o cabeceio!', 2, 'De trás do gol'); return; } endReplay(); return; }
 const i = Math.floor(fi), u = fi - i, A = F[i], B = F[i + 1], L = (x, y) => x + (y - x) * u, b = S.b, r = S.ref;
 b.o = null; b.x = L(A.b[0], B.b[0]); b.y = L(A.b[1], B.b[1]); b.h = L(A.b[2], B.b[2]); b.vx = A.b[3] * rp.sp; b.vy = A.b[4] * rp.sp;
 r.x = L(A.r[0], B.r[0]); r.y = L(A.r[1], B.r[1]); r.dir = A.r[2]; r.vx = A.r[3] * rp.sp; r.vy = A.r[4] * rp.sp;
 A.p.forEach((e, k) => { const p = e[0], n = B.p[k] && B.p[k][0] === p ? B.p[k] : e;
  p.x = L(e[1], n[1]); p.y = L(e[2], n[2]); p.dir = e[3]; p.vx = e[4] * rp.sp; p.vy = e[5] * rp.sp; p.slide = e[6]; p.fall = e[7]; p.ka = e[8]; p.burst = e[9]; p.lunge = e[10]; p.jy = e[11]; p.dv = e[12] ? { t: L(e[12][0], n[12] ? n[12][0] : e[12][0]), dur: e[12][1], y: e[12][2], side: e[12][3], fx: e[12][4] } : null; p.enc = e[13] || 0; p.hands = !!e[14]; p.stun = e[15] || 0; p.sv = e[16] ? { k: e[16][0], t: L(e[16][1], n[16] ? n[16][1] : e[16][1]), at: e[16][2], fx: !!e[16][3], pal: !!e[16][4] } : null; p.ped = e[17] || 0; p.pedS = e[18] || 0; p.cav = e[19] ? { t: e[19][0], pulou: !!e[19][1], rp: 1 } : null; p.ru = n[20] != null ? L(e[20] || 0, n[20] || 0) : e[20] || 0; p.ruS = e[21] || 0; p.ruV = e[22] || 0; });
}
addEventListener('pointerdown', () => { if (S && S.ph === 'replay' && S.rp && !paused) S.rp.t = 1e9; }, true);
addEventListener('keydown', e => { if (S && S.ph === 'replay' && S.rp && !paused && e.code !== 'KeyP') S.rp.t = 1e9; }, true);
// fim de tempo: o juiz não apita no meio de um ataque perigoso (espera no máximo 5 segundos)
function apitoOk(dt) {
 const b = S.b; S.apEx = (S.apEx || 0) + dt; if (S.ph !== 'play' || S.apEx > 5) { S.apEx = 0; return true; }
 const perigo = (b.x < 620 || b.x > W - 620) && (b.o ? b.o.role !== 'gk' : hyp(b.vx, b.vy) > 120 || b.h > 5);
 if (perigo) return false; S.apEx = 0; return true;
}
function update(dt, now) { if (S && S.slCd > 0) S.slCd -= dt;
 const b = S.b; S.press = press; S.rels = rels; press = []; rels = [];
 if (H2()) { const R = NET.rin; R.press = R.pq; R.rels = R.rq; R.pq = []; R.rq = []; }
 if (S.ph === 'replay') { replayStep(dt); return; }
 if (S.ph === 'hino') { hinoStep(dt); return; }
 if (S.esc && S.ph === 'play') escTick(dt);
 if (S.ph === 'play' || S.ph === 'sp' || (S.ph === 'goal' && S.pt > 2.5)) recFrame(dt);
 if (S.msgT > 0) { S.msgT -= dt; if (S.msgT <= 0) show(['msg'], false); }
 if (S.cardT > 0) { S.cardT -= dt; if (S.cardT <= 0) show(['card'], false); }
 if (S.jump > 0) S.jump -= dt;
 if (S.dive) { S.dive.t -= dt; if (S.dive.t <= 0) S.dive = null; }
 for (const f of S.cf) { f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; f.l -= dt; } S.cf = S.cf.filter(f => f.l > 0);
 for (const p of S.P) {
  if (p.ka > 0) p.ka -= dt; if (p.fall > 0) p.fall -= dt; if (p.burst > 0) p.burst -= dt; if (p.bc > 0) p.bc -= dt; if (p.hd > 0) { p.hd -= dt; p.jy = Math.sin(Math.max(0, p.hd) / .45 * Math.PI) * 16; if (p.hd <= 0) p.jy = 0; } if (p.hj) { p.hj.t += dt; const u = Math.min(1, p.hj.t / p.hj.T); p.jy = p.hj.J * Math.sin(Math.PI * u); if (u >= 1) { p.hj = null; p.jy = 0; } } if (p.nod > 0) p.nod -= dt; if (p.cav && !p.cav.rp) cavTick(p, dt); if (p.ped > 0) { const pa = p.ped; p.ped -= dt; if (pa > .15 && p.ped <= .15) { /* elástico: no meio do gesto sai de verdade para o outro lado, com arrancada */ p.dir += p.pedS * .95; const sp = Math.max(hyp(p.vx, p.vy), 240); p.vx = Math.cos(p.dir) * sp; p.vy = Math.sin(p.dir) * sp; p.burst = .5; } if (p.ped <= 0) p.ped = 0; }
  if (p.slide > 0) { p.slide -= dt; if (p.slide <= 0) { p.fall = .45; p.vx = p.vy = 0; } }
  if (p.dv) { p.dv.t -= dt; if (p.dv.t < -.45) p.dv = null; }
  if (p.sv) { p.sv.t += dt; if ((!p.hands && p.sv.t > p.sv.at + .9) || (S.ph === 'play' && p.sv.t > p.sv.at + 1.6)) p.sv = null; }
  if (p.hands && S.b.o !== p) p.hands = false;
 }
 refUpdate(dt); if (S.penT > 0) S.penT -= dt; if (S.fkT > 0) { S.fkT -= dt; if (S.fkT <= 0) S.fkC = null; }
 if (S.ph === 'ko') { S.pt -= dt; if (S.pt <= 0) { S.ph = 'play'; sWhistle(1); } return; }
 if (S.ph === 'goal') { S.pt -= dt; celebrate(dt, now); ballPhys(dt); if (S.pt <= 0) { if (S.varGol) { const v = S.varGol; S.varGol = null; startVar(v); } else posGol(); } return; }
 if (S.ph === 'var') { varStep(dt); return; }
 if (S.ph === 'volta') { // 2º tempo: os times voltam do vestiário para as posições, a torcida recebe com festa
  if (paused) return;
  if (S.pt === 5) { sCrowd(1); setTimeout(() => S && canto(), 300); S.fadeOn = false; $('fade').classList.remove('on'); } S.pt -= dt; let ok = 0;
  S.P.forEach((p, i) => { if (5 - S.pt < (i % 11) * .1) { steer(p, 0, 0, dt); return; } const d = hyp(p.vtx - p.x, p.vty - p.y); if (d < 6) { ok++; p.x = p.vtx; p.y = p.vty; p.vx = p.vy = 0; p.dir = p.team ? Math.PI : 0; } else seek(p, p.vtx, p.vty, 185, dt); });
  move(dt); if (S.restart && S.restart.p) { const k = S.restart.p; b.x = S.restart.x + Math.cos(k.team ? Math.PI : 0) * OFF; }
  if (ok === S.P.length || S.pt <= 0) { for (const p of S.P) { p.x = p.vtx; p.y = p.vty; p.vx = p.vy = 0; p.dir = p.team ? Math.PI : 0; } S.ph = 'ko'; S.pt = 1.4; setMsg('Começa o 2º tempo!', 1.6, 'Os times trocaram de lado'); if (narrate) narrate('segundo'); }
  return; }
 if (S.ph === 'ht') { S.pt -= dt;
  if (S.vest) { // intervalo: todos andam devagar para o túnel do vestiário, no meio da lateral, e somem ao chegar
   const vt = 9 - S.pt; b.o = null; { const f = Math.exp(-1.6 * dt); b.vx *= f; b.vy *= f; b.x = cl(b.x + b.vx * dt, BR, W - BR); b.y = cl(b.y + b.vy * dt, BR, H - BR); if (b.h > 0 || b.vh > 0) { b.vh -= 950 * dt; b.h = Math.max(0, b.h + b.vh * dt); if (b.h === 0) b.vh = 0; } }
   S.P.forEach((p, i) => { if (p.htOut) { p.vx = p.vy = 0; return; } if (vt < 1.4 + (i % 11) * .13 + p.team * .25) { steer(p, 0, 0, dt, 2.2); return; } seek(p, W / 2 + (p.team ? 30 : -30) + ((i % 3) - 1) * 14, PR, 95 + (i % 4) * 8, dt); if (p.y < PR + 30 && Math.abs(p.x - W / 2) < 110) p.htOut = true; });
   if (S.pt < 1.3 && !S.fadeOn) { S.fadeOn = true; $('fade').classList.add('on'); }
  } else for (const p of S.P) steer(p, 0, 0, dt);
  move(dt); if (S.pt <= 0) { for (const p of S.P) { p.d.sta = Math.min(1, p.d.sta + .35); p.htOut = false; } const h = S.half, vest = S.vest; S.vest = false; kickoff(h === 3 ? 0 : 1); camSnap();
   if (vest) { S.P.forEach((p, i) => { p.vtx = p.x; p.vty = p.y; p.x = W / 2 + (p.team ? 30 : -30) + ((i % 3) - 1) * 14; p.y = PR + 4; }); S.ph = 'volta'; S.pt = 5; if (!NET.on) pauseGame(); } else if (h === 2) { setMsg('Começa o 2º tempo!', 1.6, 'Os times trocaram de lado'); if (narrate) narrate('segundo'); } else setMsg(h === 3 ? 'Começa a prorrogação!' : '2º tempo da prorrogação!', 1.8, h === 4 ? 'Os times trocaram de lado' : ''); } return; }
 if (S.ph === 'end' && S.soFim) { // fim da disputa: quem ganhou corre para comemorar junto
  const F = S.soFim, cx = S.penC ? S.penC.bx : W / 2; F.t += dt;
  if (!F.msg && F.t > 1.7) { F.msg = true; const nm = (TB[F.w ? S.op : S.me] || {}).n || ''; setMsg(F.w === 0 ? 'VOCÊS VENCERAM! 🏆' : 'Não foi dessa vez...', 3, nm + ' venceu nos pênaltis'); if (F.w === 0) { confetti(); sCrowd(1); } else sCrowd(.4); }
  S.P.forEach((p, i) => { if (p.team === F.w && F.t > .5) seek(p, cx + Math.cos(i * 2.4) * 34, H / 2 + Math.sin(i * 2.4) * 44, 230, dt); else steer(p, 0, 0, dt, 6); });
  move(dt); if (b.o || b.h > 0) ballPhys(dt); S.pt -= dt; if (S.pt <= 0) { if (needSO()) startShootout(); else finishMatch(); } return; }
 if (S.ph === 'end') { S.pt -= dt; for (const p of S.P) steer(p, 0, 0, dt); move(dt); if (b.o) ballPhys(dt); if (S.pt <= 0) { if (needSO()) startShootout(); else finishMatch(); } return; }
 if (S.ph === 'soW') { S.pt -= dt; for (const p of S.P) steer(p, 0, 0, dt); move(dt); if (b.o || b.h > 0 || hyp(b.vx, b.vy) > 1) ballPhys(dt); if (S.pt <= 0 && !S.escolhendo) nextKick(); return; }
 if (S.ph === 'sok') {
  S.pt -= dt;
  for (const p of S.P) { if (S.dive && S.dive.gk === p && S.dive.t > 0) seek(p, p.x, S.dive.y, 340, dt); else steer(p, 0, 0, dt, 8); }
  move(dt); ballPhys(dt); if (!b.net && !b.o) contacts(dt);
  if (b.net) soResult(1, 'gol'); else if (b.o) soResult(0, b.o.role === 'gk' ? 'def' : 'fora'); else if (b.saiu) soResult(0, b.defl ? 'def' : b.saiu); else if (S.pt <= 0 || (hyp(b.vx, b.vy) < 30 && b.h <= 0)) soResult(0, b.defl ? 'def' : 'fora');
  return;
 }
 if (S.treino) treinoTick(dt);
 if (S.cab) cabTick(dt);
 if (S.ph === 'foul') { S.pt -= dt; for (const p of S.P) { if (p.stun > 0) p.stun -= dt; steer(p, 0, 0, dt, 4); } move(dt); if (S.pt <= 0) { if (S.varRev) { const v = S.varRev; S.varRev = null; startVar(v); } else if (S.sp && S.sp.type === 'pen' && S.sp.team === 0 && !S.sp.tk && !S.sp.esc && pkbPode()) { const sp = S.sp; sp.esc = 1; pkbAbre(false, L => { if (L && L[0]) sp.tk = L[0]; setupSP(); }); } else if (!S.escolhendo) setupSP(); } return; }
 if (S.ph === 'sp') {
  const tk = S.sp.taker, pen = S.sp.type === 'pen';
  if (pen && tk && tk.ru == null) { tk.ru = 78; tk.ruS = Math.sign(goalX(tk) - S.b.x) || 1; }
  if (S.cor) { for (const p of S.P) if (p !== tk) steer(p, 0, 0, dt, 12); const C = S.cor; C.p.ruV = 1; C.p.ru = Math.max(C.alvo, C.p.ru - 250 * dt); if (C.p.ru <= C.alvo) { C.p.ruV = 0; S.cor = null; C.fim(); } return; }
  for (const p of S.P) if (p !== tk) steer(p, 0, 0, dt, 12);
 if (pen && S.coach && !S.gkSel) S.gkSel = Math.random() < .5 ? -1 : 1;
 if (pen) { const g = S.P.find(q => q.role === 'gk' && q.team !== tk.team); if (g && ((g.team === 0 && !S.coach) || (H2() && g.team === 1))) { const lat = g.team ? penLat(NET.rin.v, NET.host) : penLat(inputVec()); if (Math.abs(lat) > .3) S.gkSel = Math.sign(lat); } }
  if ((tk.team === 0 && !S.coach) || (H2() && !NET.coop && tk.team === 1)) { const spH = () => {
   const { x: mx, y: my } = inputVec(), m = hyp(mx, my);
   const ti = S.sp.type === 'ti', sy = S.sp.y < H / 2 ? 1 : -1;
   const fkA = S.sp.type === 'fk' && S.sp.dir && S.fkAim && S.fkC, ckA = S.sp.type === 'ck' && S.ckAim && tk.team === 0 && !GV;
   if (ckA) { const A = S.ckAim, r = rawVec(), v = { x: -r.y * A.s, y: r.x * A.s }; A.x = cl(A.x + v.x * 300 * dt, Math.min(A.gx - A.s * 40, A.gx - A.s * 320), Math.max(A.gx - A.s * 40, A.gx - A.s * 320)); A.y = cl(A.y + v.y * 300 * dt, H / 2 - 260, H / 2 + 260); if (Math.abs(v.x) + Math.abs(v.y) > .15) S.pt = Math.max(S.pt, -6); tk.dir = Math.atan2(A.y - tk.y, A.x - tk.x); }
   if (fkA) { const u = Math.sign(S.fkC.gx - S.fkC.bx) || 1, v = GV || rawVec(), A = S.fkAim; A.y = cl(A.y + v.x * u * GW * 1.1 * dt, H / 2 - GW * .47, H / 2 + GW * .47); A.h = cl(A.h - v.y * 55 * dt, 6, 60); if (Math.abs(v.x) + Math.abs(v.y) > .15) S.pt = Math.max(S.pt, -10); tk.dir = Math.atan2(A.y - tk.y, S.fkC.gx - tk.x); }
   else if (!ckA && !pen && m > .2 && !(ti && my * sy < .15 * m)) tk.dir = Math.atan2(my, mx);
   for (const r of S.rels) if (r.own && b.o === tk) doRelease(tk, ti ? Object.assign({}, r, { k: 'B' }) : r, ti && my * sy < 0 ? 0 : mx, ti && my * sy < 0 ? 0 : my, m, pen);
   if (b.o === tk && !fkA && !ckA) aimUpdate(tk, mx, my, m, pen); else S.aim = null;
   S.pt -= dt;
   // toda bola parada tem tempo: 8 s para cobrar (aviso nos últimos 3); depois cobra sozinho
   if (b.o === tk) { const left = (fkA ? 20 : ckA ? 15 : 8) + S.pt; if (left < 3 && left > 0 && Math.ceil(left) !== S.spC) { S.spC = Math.ceil(left); setMsg(`Cobre logo! ${S.spC}`, .9); }
    if ((left <= 0 && !HOLD.A && !HOLD.B) || left <= -2.5) { S.spC = 0; spAI(tk); } }
  }; if (tk.team === 1) asGuest(spH); else spH(); } else { S.pt -= dt; if (S.pt <= 0) spAI(tk); }
  if (b.o === tk) { tk.vx = tk.vy = 0; tk.x = S.sp.x - Math.cos(tk.dir) * OFF; tk.y = S.sp.y - Math.sin(tk.dir) * OFF; }
  move(dt); ballPhys(dt);
  if (!b.o) spEnd();
  return;
 }
 if (!S.treino && !S.esc) S.t += dt; { const tm = b.o ? b.o.team : b.last ? b.last.team : -1; if (tm >= 0) S.st.pos[tm] += dt; }
 // dois tempos de 45' + acréscimo que o juiz dá no fim de cada tempo
 const half = S.half || 1, hEnd = S.dur * FIMT[half - 1] / 90, mSec = S.dur / 90;
 if (S.t >= hEnd && S.add == null) {
  const gols = S.score[0] + S.score[1] - (half > 1 ? S.golsHT : 0);
  S.add = cl(Math.round(1 + gols * .6 + (S.cards || 0) * .5 + Math.random() * 2 + (half === 2 ? 1 : 0)), 1, half > 2 ? 3 : 6); S.cards = 0;
  setMsg(`Acréscimo: +${S.add}`, 2.2); if (narrate) narrate('acresc', { N: S.add });
 }
 if (S.add != null && S.t >= hEnd + S.add * mSec && apitoOk(dt)) {
  const vaiProrr = half === 2 && S.prorr && needSO(); if (vaiProrr) S.prDisp = true;
  if (half === 1 || half === 3 || vaiProrr) { S.ph = 'ht'; S.pt = vaiProrr ? 4.2 : half === 3 ? 2.6 : 9; S.vest = half === 1 && !vaiProrr; if (S.vest && !NET.on) S.lento = .7; if (S.vest) setTimeout(() => { if (S && S.ph === 'ht') canto(); }, 1200); S.aim = null; S.half = half + 1; S.add = null; S.t = hEnd; S.golsHT = S.score[0] + S.score[1]; if (half === 1 && !vaiProrr) chuvaTalvez();
   if (vaiProrr) { setMsg('Prorrogação!', 4, 'Empate: mais dois tempos de 15 minutos'); speak('Vai ter prorrogação!'); } else if (half === 3) setMsg('Fim do 1º tempo da prorrogação', 2.4); else { setMsg('Intervalo!', 3.4); if (narrate) narrate('intervalo'); }
   sWhistle(2); hud(); return; }
  S.ph = 'end'; S.pt = 2.6; S.aim = null; setMsg('Fim de jogo!', 2.6); sWhistle(3); hud(); if (narrate) narrate(S.score[0] > S.score[1] ? 'fimVit' : S.score[0] < S.score[1] ? 'fimDer' : 'fimEmp'); return; }
 if (S.varPen) { S.varPen.t -= dt; if (S.varPen.t <= 0) { const v = S.varPen; S.varPen = null; startVar({ kind: 'pen', v }); return; } }
 for (const p of S.P) { p.kc -= dt; p.sc -= dt; p.stun -= dt; p.prot -= dt; p.lc -= dt; p.recv -= dt; if (!p.hj && !(p.hd > 0)) p.jy = 0; if (p.lunge > 0) p.lunge -= dt; if (p.enc > 0) p.enc -= dt; }
 if (b.want && (b.o || b.want.recv <= 0)) b.want = null;
 if (b.o && b.o.team === 0) { if (b.o.role !== 'gk' && !(NET.coop && b.o === S.ctrl2)) S.ctrl = b.o; }
 else if (!(b.want && b.want.team === 0)) { S.swT -= dt; if (S.swT <= 0) { const n = nearest(0, null, NET.coop ? S.ctrl2 : null), df = defTroca(0, S.ctrl); if (n && n !== S.ctrl && (busy(S.ctrl) || dB(n) + df[0] < dB(S.ctrl))) { S.ctrl = n; S.swT = df[1]; } } }
 if (H2()) { const t2 = CT2(); if (b.o && b.o.team === t2) { if (b.o.role !== 'gk' && !(NET.coop && b.o === S.ctrl)) S.ctrl2 = b.o; } else if (!(b.want && b.want.team === t2)) { S.swT2 = (S.swT2 || 0) - dt; if (S.swT2 <= 0) { const n = nearest(t2, null, NET.coop ? S.ctrl : null), df = defTroca(t2, S.ctrl2); if (n && n !== S.ctrl2 && (!S.ctrl2 || busy(S.ctrl2) || dB(n) + df[0] < dB(S.ctrl2))) { S.ctrl2 = n; S.swT2 = df[1]; } } } }
 if (NET.coop && S.ctrl2 && (S.ctrl2 === S.ctrl || S.ctrl2.team !== 0)) S.ctrl2 = nearest(0, S.ctrl) || S.ctrl2; /* juntos: nunca o mesmo jogador */
 S.ch = [nearest(0, S.ctrl), nearest(1)];
 if (ctlOpt().gk === 'eu') { const g = S.P.find(p => p.team === 0 && p.role === 'gk'); if (g) {
  // só com a bola no pé do goleiro (saída de bola); soltou, volta pro time
  if (b.o === g && S.ctrl !== g && S.ctrl2 !== g) { tomaH(g); lastMode = ''; } else if (S.ctrl === g && b.o !== g) { if (!(b.want && b.want.team === 0)) S.ctrl = S.P.filter(q => q.team === 0 && q !== g && !(NET.coop && q === S.ctrl2)).sort((m, n) => hyp(m.x - b.x, m.y - b.y) - hyp(n.x - b.x, n.y - b.y))[0] || S.ctrl; lastMode = ''; } } }
 // goleiro com a bola (na mão ou tiro de meta) tem 6 s para repor; depois repõe sozinho
 if (b.o && b.o.role === 'gk' && b.o === S.ctrl && !S.coach && S.ph === 'play') {
  S.gkT = (S.gkT || 0) + dt; const left = 6 - S.gkT;
  if (left < 3 && Math.ceil(left) !== S.gkC) { S.gkC = Math.ceil(left); setMsg(`Repõe a bola! ${S.gkC}`, .9); }
  if (left <= 0) { const g = b.o, sd = sgn(g), t = bestPass(g, sd, 0); if (t) passTo(g, t); else kick(g, g.x + sd * 420, rnd(150, H - 150), 640, 220); S.gkT = 0; S.gkC = 0; }
 } else { S.gkT = 0; S.gkC = 0; }
 // saída de bola no meio-campo (e outros recomeços com a bola no pé): 6 s para sair jogando, depois toca sozinho
 if (S.restart && !S.restart.box && b.o === S.restart.p && ((b.o === S.ctrl && !S.coach) || b.o === S.ctrl2)) {
  const r = S.restart, left = 6 - (r.t + dt);
  if (left < 3 && left > 0 && Math.ceil(left) !== S.koC) { S.koC = Math.ceil(left); setMsg(r.ko ? `Toque a bola! ${S.koC}` : `Sai com a bola! ${S.koC}`, .9); }
  if (left <= 0) { const g = b.o, sd = sgn(g), t = bestPass(g, sd, 0); S.koC = 0; if (t) passTo(g, t); else kick(g, g.x - sd * 160, g.y + rnd(-120, 120), 420, 0); }
 }
 if (S.restart) { const r = S.restart; r.t += dt; if (b.o !== r.p || hyp(r.p.x - r.x, r.p.y - r.y) > 45 || r.t > 6) { if (r.p.prot > 1 && r.p.role !== 'gk') r.p.prot = .3; S.restart = null; } }
 if (S.ph === 'sp' && S.sp && S.sp.taker && S.sp.type !== 'ck' && S.b.o === S.sp.taker) { if (S.sp.team === 0 && !S.coach) S.ctrl = S.sp.taker; else if (S.sp.team === 1 && H2() && !NET.coop) S.ctrl2 = S.sp.taker; } // na cobrança, quem bate é sempre o batedor
 { let h1 = false, h2 = false; // o controle humano roda uma vez só por quadro: se o passe troca o jogador controlado no meio da volta, o recebedor não reaproveita o mesmo toque
 for (const p of S.P) p === S.ctrl && !S.coach && !h1 ? (h1 = true, human(p, dt)) : H2() && p === S.ctrl2 && !h2 ? (h2 = true, asGuest(() => human(p, dt))) : ai(p, dt); }
 // reposição/saída: nenhum rival (nem o controlado pela criança) chega na bola antes do toque
 if (S.restart && !S.restart.box && b.o === S.restart.p) { const r = S.restart, ko = r.ko, cx = ko ? W / 2 : b.x, cy = ko ? H / 2 : b.y, R0 = ko ? CCR + 14 : 90;
  for (const p of S.P) { if (p.team === r.team || p.role === 'gk') continue;
   if (ko) p.x = p.team ? Math.max(p.x, W / 2 + 10) : Math.min(p.x, W / 2 - 10);
   const d = hyp(p.x - cx, p.y - cy); if (d < R0) { const a = d > 1 ? Math.atan2(p.y - cy, p.x - cx) : (p.team ? 0 : Math.PI); p.x = cx + Math.cos(a) * R0; p.y = cy + Math.sin(a) * R0; p.vx *= .3; p.vy *= .3; } } }
 // saída de bola é com toque: quem bate não pode sair correndo com a bola
 if (S.restart && S.restart.ko && b.o === S.restart.p) { const r = S.restart, k = r.p; k.vx = k.vy = 0; k.x = r.x; k.y = r.y;
  if ((S.coach || k !== S.ctrl) && k !== S.ctrl2 && r.t > 1.1) { const sd = sgn(k), t = bestPass(k, sd, 0); if (t) passTo(k, t); else kick(k, k.x - sd * 160, k.y + rnd(-120, 120), 420, 0); } }
 S.press = []; S.rels = [];
 move(dt); ballPhys(dt); if (S.ph === 'play') contacts(dt);
 if (!NET.on && !S.aiSub && S.t > S.dur * .6 && S.ph === 'play') {
  S.aiSub = true; const tired = S.P.filter(p => p.team === 1 && p.role !== 'gk').sort((a, c) => a.d.sta - c.d.sta).slice(0, 2);
  const bn = S.bench[1].filter(d => d.role !== 'gk'); tired.forEach((p, i) => { if (bn[i]) doSub(1, p, bn[i]); }); setMsg('Substituição', 1.4, `no ${TB[S.op].n}`);
 }
 if (!NET.on && !S.tiredHint && S.subs[0] > 0 && S.P.some(p => p.team === 0 && p.role !== 'gk' && p.d.sta < .5)) { S.tiredHint = true; setMsg('Time cansado!', 2.4, 'Faça substituições no ⏸'); }
}
function confetti() { netEv('cf'); const c = ['#ffd23f', '#ff4d6d', '#2f8cff', '#3ccf5a', '#fff', '#b07cff']; for (let i = 0; i < 170; i++) S.cf.push({ x: rnd(0, 1), y: rnd(-.4, 0), vx: rnd(-.05, .05), vy: rnd(.12, .3), r: rnd(0, 6), vr: rnd(-8, 8), c: c[i % c.length], l: 3.2 }); }

/* ================= 3D ================= */
let R = null, scene, cam, ballM, ringM, ring2M, coneM, tgtM, arrowG, arrowS, arrowH, pRoot = null, refM = null;
const CAM = { x: 0, y: 300, z: 500, lx: 0, lz: 0 }, FM = 100;
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
function fieldCanvas(tipo) {
 const S2 = Math.min(2, 4096 / (W + FM * 2)), [c, g] = cnv((W + FM * 2) * S2, (H + FM * 2) * S2); g.scale(S2, S2); g.translate(FM, FM);
 g.fillStyle = '#2a8a40'; g.fillRect(-FM, -FM, W + FM * 2, H + FM * 2);
 if (tipo === 'circulos') { for (let r = 14; r > 0; r--) { g.fillStyle = r % 2 ? '#2c9447' : '#35a552'; g.beginPath(); g.ellipse(W / 2, H / 2, r * 70 * K, r * 52 * K, 0, 0, 7); g.fill(); } }
 else if (tipo === 'xadrez') { for (let i = 0; i < 14; i++) for (let j = 0; j < 10; j++) { g.fillStyle = (i + j) % 2 ? '#2c9447' : '#37a854'; g.fillRect(i * W / 14, j * H / 10, W / 14 + .5, H / 10 + .5); } }
 else if (tipo === 'terra') { g.fillStyle = '#3f8a3a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { const x = rnd(0, W), y = rnd(0, H), r = rnd(20, 70), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(150,105,60,.75)'); gr.addColorStop(1, 'rgba(150,105,60,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (const [x, y, r] of [[60, H / 2, 140], [W - 60, H / 2, 140], [W / 2, H / 2, CCR + 25]]) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(140,95,55,.95)'); gr.addColorStop(1, 'rgba(140,95,55,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } }
 else { for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#2c9447' : '#35a552'; g.fillRect(i * W / 14, 0, W / 14 + .5, H); }
  for (let j = 0; j < 10; j++) { g.fillStyle = j % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.04)'; g.fillRect(0, j * H / 10, W, H / 10); } }
 for (let i = 0; i < 9000 * K * K; i++) { g.fillStyle = `rgba(${Math.random() < .3 ? 60 : 0},${Math.random() < .5 ? 40 : 110},0,.07)`; g.fillRect(rnd(-FM, W + FM), rnd(-FM, H + FM), 2, 2); }
 for (const [x, y, r] of [[45, H / 2, 70], [W - 45, H / 2, 70], [W / 2, H / 2, 55], [PSP, H / 2, 30], [W - PSP, H / 2, 30]]) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(150,130,70,.28)'); gr.addColorStop(1, 'rgba(150,130,70,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
 g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.6; g.strokeRect(0, 0, W, H);
 g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); g.beginPath(); g.arc(W / 2, H / 2, CCR, 0, 7); g.stroke();
 g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2, H / 2, 4, 0, 7); g.fill();
 const a = Math.acos((BXD - PSP) / ARC);
 for (const s of [0, 1]) {
  const x0 = s ? W - BXD : 0, sx = s ? W - PSP : PSP;
  g.strokeRect(x0, H / 2 - BXW, BXD, BXW * 2); g.strokeRect(s ? W - SBD : 0, H / 2 - SBW, SBD, SBW * 2);
  g.beginPath(); g.arc(sx, H / 2, 3.5, 0, 7); g.fill();
  g.beginPath(); s ? g.arc(sx, H / 2, ARC, Math.PI - a, Math.PI + a) : g.arc(sx, H / 2, ARC, -a, a); g.stroke();
 }
 for (const [x, y, s0] of [[0, 0, 0], [W, 0, Math.PI / 2], [W, H, Math.PI], [0, H, -Math.PI / 2]]) { g.beginPath(); g.arc(x, y, 12, s0, s0 + Math.PI / 2); g.stroke(); }
 return c;
}
function pintaCrowd(g, layer, cols) {
 g.clearRect(0, 0, 1024, 512);
 if (!layer) { g.fillStyle = SD.seat[0]; g.fillRect(0, 0, 1024, 512); for (let y = 0; y < 512; y += 22) { g.fillStyle = y % 44 ? SD.seat[1] : SD.seat[0]; g.fillRect(0, y, 1024, 11); } }
 const pal = ['#d6001c', '#ffffff', '#111111', '#ffd200', '#0a3fa8', '#006437', '#ff8a00', '#8a1538', '#0d80bf'];
 for (let i = 0; i < (SD.gente || 2300); i++) { const row = (Math.random() * 11 | 0) * 2 + (layer ? 1 : 0), x = rnd(0, 1024), y = 12 + row * 22 + rnd(-4, 4), cor = cols && Math.random() < .74 ? cols[Math.random() * cols.length | 0] : pal[Math.random() * pal.length | 0];
  if (Math.random() < .18) { g.strokeStyle = SKIN[Math.random() * SKIN.length | 0]; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - 6, y - 11); g.moveTo(x + 3, y); g.lineTo(x + 6, y - 11); g.stroke(); } g.fillStyle = cor; g.beginPath(); g.arc(x, y + 4, 5, 0, 7); g.fill(); g.fillStyle = SKIN[Math.random() * SKIN.length | 0]; g.beginPath(); g.arc(x, y - 2, 3.4, 0, 7); g.fill(); }
}
function crowdTex(layer, cols) { const [c, g] = cnv(1024, 512); pintaCrowd(g, layer, cols); const t = tex(c); t.wrapS = THREE.RepeatWrapping; t._g = g; return t; }
// pinta a torcida da casa com as cores do time da casa e o setor visitante com as do visitante
function pintaTorcida(kc, kv) {
 if (!SG || !SG.userData.torc) return; const T0 = SG.userData.torc, cs = k => [k.c1, k.c1, k.c2, cdist(k.c1, '#ffffff') > 80 && cdist(k.c2, '#ffffff') > 80 ? '#ffffff' : k.c1];
 T0.h.forEach((t, L) => pintaCrowd(t._g, L, cs(kc))); T0.a.forEach((t, L) => pintaCrowd(t._g, L, cs(kv)));
 for (const t of CROWD) t.needsUpdate = true; SG.userData.kc = kc;
 pintaBandeirao(kc);
}
function pintaBandeirao(kc) {
 const bd = SG && SG.userData.bandeirao; if (bd) { const g = bd.g; g.fillStyle = kc.c1; g.fillRect(0, 0, 512, 256); g.fillStyle = kc.c2; for (let i = 0; i < 4; i++) g.fillRect(0, 32 + i * 64, 512, 28); g.fillStyle = kc.c1; g.beginPath(); g.arc(256, 128, 92, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.stroke(); g.fillStyle = cdist(kc.c1, '#ffffff') < 160 ? '#111' : '#fff'; g.font = '900 72px Nunito,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((TB[SG.userData.dono || (S && S.me)] || {}).a || (SD.boardTxt || 'ITA'), 256, 132); bd.t.needsUpdate = true; }
}
// mosaico do hino: a arquibancada inteira vira um desenho com as cores do time
function pintaMosaico(k, sig) {
 const M = SG && SG.userData.mos; if (!M) return; const g = M.g; k = cdist(k.c1, '#000000') < 110 ? { c1: cdist(k.c2, '#000000') < 110 ? '#ffffff' : k.c2, c2: k.c1 } : k; g.fillStyle = k.c1; g.fillRect(0, 0, 1024, 512);
 g.fillStyle = k.c2; for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(i * 110, 512); g.lineTo(i * 110 + 55, 512); g.lineTo(i * 110 + 255, 0); g.lineTo(i * 110 + 200, 0); g.fill(); }
 g.fillStyle = k.c1; g.fillRect(250, 90, 524, 330); g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.strokeRect(250, 90, 524, 330);
 g.fillStyle = cdist(k.c1, '#ffffff') < 160 ? k.c2 : '#ffffff'; g.font = '900 210px Nunito,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sig || 'ITA', 512, 268);
 // cartões nas mãos da torcida: cada quadradinho com um brilho diferente e um vão entre eles
 for (let y = 0; y < 512; y += 16) for (let x = 0; x < 1024; x += 16) { const v = Math.random(); g.fillStyle = v < .5 ? `rgba(255,255,255,${(v * .16).toFixed(3)})` : `rgba(0,0,0,${((v - .5) * .14).toFixed(3)})`; g.fillRect(x, y, 16, 16); }
 g.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 0; i < 1024; i += 16) g.fillRect(i, 0, 2, 512); for (let j = 0; j < 512; j += 16) g.fillRect(0, j, 1024, 2); M.t.needsUpdate = true;
}
function boardTex() {
 const [c, g] = cnv(1024, 32), cols = SD.board;
 g.font = '900 20px Nunito,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
 for (let i = 0; i < 4; i++) { g.fillStyle = cols[i]; g.fillRect(i * 256, 0, 256, 32); g.fillStyle = cdist(cols[i], '#ffffff') < 200 ? '#222' : '#fff'; g.fillText(SD.boardTxt && i % 2 ? SD.boardTxt : 'ITA FC27', i * 256 + 128, 17); }
 const t = tex(c); t.wrapS = THREE.RepeatWrapping; return t;
}
function netTex() { const [c, g] = cnv(64, 64); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
/* bolas: desenhos inspirados no estilo de cada época (sem marcas nem nomes oficiais) */
const BOLAS = [{ id: 'classica', n: 'Clássica' }, { id: 'c70', n: 'Copa 1970' }, { id: 'c78', n: 'Copa 1978' }, { id: 'c02', n: 'Copa 2002' }, { id: 'c10', n: 'Copa 2010' }, { id: 'c14', n: 'Copa 2014' }, { id: 'c22', n: 'Copa 2022' }, { id: 'ouro', n: 'Dourada' }, { id: 'laranja', n: 'Laranja' }];
function bolaCanvas(id) {
 const [c, g] = cnv(256, 128), pent = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); };
 const linha = (col, w, f) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let x = 0; x <= 256; x += 4) g.lineTo(x, f(x)); g.stroke(); };
 g.fillStyle = id === 'ouro' ? '#f2c230' : id === 'laranja' ? '#ff7a1a' : id === 'c70' ? '#f4f4f4' : '#fff'; g.fillRect(0, 0, 256, 128);
 const P13 = [[32, 64], [96, 64], [160, 64], [224, 64], [0, 20], [64, 20], [128, 20], [192, 20], [256, 20], [32, 108], [96, 108], [160, 108], [224, 108]];
 if (id === 'c70') for (const [x, y] of P13) pent(x, y, 17, '#111');
 else if (id === 'c78') { // tríades: três "gotas" pretas em volta de um ponto
  for (const [x, y] of [[32, 40], [96, 88], [160, 40], [224, 88], [-32, 88], [288, 40]]) for (let k = 0; k < 3; k++) { const a = k * 2.094 + (y > 60 ? 1.05 : 0); g.save(); g.translate(x + Math.cos(a) * 15, y + Math.sin(a) * 15); g.rotate(a + 1.57); g.fillStyle = '#111'; g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(0, -14, 12, 0); g.quadraticCurveTo(0, 6, -12, 0); g.fill(); g.restore(); } }
 else if (id === 'c02') { // chamas douradas com fio vermelho
  for (const [x, y, r] of [[32, 32, 0], [96, 96, 3.14], [160, 32, 0], [224, 96, 3.14], [-32, 96, 3.14], [288, 32, 0]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#d9a514'; g.beginPath(); g.moveTo(-28, 18); g.quadraticCurveTo(0, -38, 28, 18); g.quadraticCurveTo(0, 2, -28, 18); g.fill(); g.strokeStyle = '#c8202a'; g.lineWidth = 2.5; g.stroke(); g.restore(); } }
 else if (id === 'c10') { // faixas curvas
  linha('#1a1a1a', 7, x => 64 + Math.sin(x / 256 * Math.PI * 4) * 30); linha('#d82828', 3, x => 64 + Math.sin(x / 256 * Math.PI * 4) * 30 + 9); linha('#1a1a1a', 4, x => 64 - Math.sin(x / 256 * Math.PI * 4 + 1) * 46); linha('#2a8a3a', 3, x => 22 + Math.sin(x / 256 * Math.PI * 6) * 8); linha('#2a6ad8', 3, x => 106 - Math.sin(x / 256 * Math.PI * 6) * 8); }
 else if (id === 'c14') { // hélices coloridas
  for (const [x, y, k] of [[32, 64, 0], [96, 64, 1], [160, 64, 2], [224, 64, 0], [0, 64, 0], [64, 16, 2], [128, 112, 1], [192, 16, 1], [256, 64, 0]]) { const col = ['#1e66d0', '#f07a12', '#1e9a4a'][k]; g.save(); g.translate(x, y); for (let j = 0; j < 4; j++) { g.rotate(1.5708); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(18, -4, 22, -16); g.quadraticCurveTo(10, -10, 0, 0); g.fill(); } g.restore(); } }
 else if (id === 'c22') { // painéis em diagonal, vinho e azul
  for (let k = -2; k < 9; k++) { g.fillStyle = k % 2 ? '#7a1430' : '#1d4fa8'; g.beginPath(); g.moveTo(k * 36, 0); g.lineTo(k * 36 + 14, 0); g.lineTo(k * 36 + 40, 128); g.lineTo(k * 36 + 26, 128); g.fill(); } g.fillStyle = '#f2c230'; for (let k = 0; k < 8; k++) g.fillRect(k * 32 + 10, 60, 6, 6); }
 else if (id === 'ouro') for (const [x, y] of P13) pent(x, y, 12, '#a87a10');
 else if (id === 'laranja') for (const [x, y] of P13) pent(x, y, 12, '#222');
 else for (const [x, y] of P13) pent(x, y, 13, '#151515');
 return c;
}
const bolaDaPartida = () => { const b = opt.bola || 'classica'; return BOLAS.some(x => x.id === b) ? b : BOLAS[Math.random() * BOLAS.length | 0].id; };
function aplicaBola(id) { if (!ballM || ballM.userData.bola === id) return; const m = ballM.material, old = m.map; m.map = tex(bolaCanvas(id)); m.needsUpdate = true; if (old) old.dispose(); ballM.userData.bola = id; }
function ballTex() { return tex(bolaCanvas(opt.bola && opt.bola !== 'sorteio' ? opt.bola : 'classica')); }
function ballTexAntiga() {
 const [c, g] = cnv(256, 128); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#151515';
 const pent = (x, y, r) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); };
 for (const [x, y] of [[32, 64], [96, 64], [160, 64], [224, 64], [0, 20], [64, 20], [128, 20], [192, 20], [256, 20], [32, 108], [96, 108], [160, 108], [224, 108]]) pent(x, y, 13);
 return tex(c);
}
function buildStadium(def) {
 const T = THREE; SD = def; SDid = def.id;
 if (SG) { scene.remove(SG); disposeTree(SG); }
 SG = new T.Group(); SG.userData.leds = []; SG.userData.tick = null; SG.userData.N = []; SG.userData.S = []; scene.add(SG); R.localClippingEnabled = true;
 CROWD.length = 0; FLAGS.length = 0; LIGHT.lamps = []; LIGHT.glows = []; LIGHT.standM = []; LIGHT.mode = '';
 const ft = tex(fieldCanvas(def.grama)); ft.anisotropy = R.capabilities.getMaxAnisotropy();
 const field = new T.Mesh(new T.PlaneGeometry(W + FM * 2, H + FM * 2), new T.MeshLambertMaterial({ map: ft })); field.rotation.x = -Math.PI / 2; field.receiveShadow = true; SG.add(field); SG.userData.campoM = field.material;
 const ground = new T.Mesh(new T.PlaneGeometry(5000 * K, 4000 * K), new T.MeshLambertMaterial({ color: def.chao })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.5; SG.add(ground);
 STADIO_PARTES(T);
 estExtra(def);
 LIGHT.standM.forEach(m => m.side = T.DoubleSide); // arquibancadas aparecem também na vista aérea
 scene.fog.near = (def.nevoa ? def.nevoa[0] : 1900) * K; scene.fog.far = (def.nevoa ? def.nevoa[1] : 4200) * K;
}
/* ================= cidade em volta do estádio ================= */
const CID_ESTILOS = { predios: 'Prédios modernos', casinhas: 'Casinhas coloridas', morro: 'Morro com casinhas', historico: 'Centro histórico', tijolos: 'Casas de tijolo' };
// cidade de cada estádio famoso: [estilo, quantidade]
const CID_EST = { maracana: ['morro', 300], mineirao: ['predios', 260], morumbi: ['predios', 320], palestra: ['predios', 340], saojanuario: ['casinhas', 300], vila: ['casinhas', 260], beirario: ['predios', 200], amazonia: ['casinhas', 90], barradao: ['morro', 220], wembley: ['tijolos', 300], anfield: ['tijolos', 320], campnou: ['predios', 300], bernabeu: ['predios', 360], sansiro: ['historico', 280], bombonera: ['casinhas', 340], azteca: ['casinhas', 260], lujniki: ['predios', 240], varzea: ['casinhas', 70] };
function semente(str) { let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
function estiloDe(id) { return ['predios', 'casinhas', 'morro', 'historico', 'tijolos'][Math.floor(semente(id)() * 5)]; }
let CIDTX = null;
function cidTex() {
 if (CIDTX) return CIDTX; const mk = (w, h, f) => { const [c, g] = cnv(w, h); f(g); const t = tex(c); return t; };
 const predio = (luz) => g => { g.fillStyle = luz ? '#000' : '#fff'; g.fillRect(0, 0, 64, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++) { g.fillStyle = luz ? (Math.random() < .45 ? '#ffe7a8' : '#000') : '#7f93a8'; g.fillRect(5 + i * 15, 5 + j * 12, 10, 8); } };
 const casa = (luz) => g => { g.fillStyle = luz ? '#000' : '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = luz ? '#ffe2a0' : '#6d8fb0'; g.fillRect(8, 16, 14, 14); g.fillRect(42, 16, 14, 14); g.fillStyle = luz ? '#000' : '#7a5232'; g.fillRect(26, 34, 12, 30); };
 CIDTX = { p: mk(64, 128, predio(0)), pl: mk(64, 128, predio(1)), c: mk(64, 64, casa(0)), cl: mk(64, 64, casa(1)) }; return CIDTX;
}
function cidade(def, T, add, fora, xb, zb, ex, estilo, n) {
 const R = semente(def.id + estilo), r = (a, b) => a + R() * (b - a), B = [], tel = [], ocup = new Set(), cel = 150;
 const livre = (x, z) => { const k = Math.round(x / cel) + ',' + Math.round(z / cel); if (ocup.has(k)) return false; ocup.add(k); return true; };
 const agua = ex('praia') || ex('rio'), cores = { predios: ['#9aa7b5', '#c9d3dc', '#6f8191', '#d8d2c4', '#8fa9c4', '#b8c2cc', '#e6e1d6'], casinhas: ['#ff6b6b', '#ffd166', '#06d6a0', '#4cc9f0', '#f78c6b', '#c77dff', '#ffffff', '#90be6d', '#ff9ec7'], historico: ['#efe3c8', '#e8c9a0', '#f4f1ea', '#d9b38c', '#cfd8c4'], tijolos: ['#8a4b3a', '#9c5a45', '#7a3f31', '#a86a50'] };
 // morros verdes (Morro com casinhas): as casinhas sobem pela encosta
 const morros = estilo === 'morro' ? [0, 1, 2].map(i => { const a = r(0, Math.PI * 2), p = fora(a, r(900, 1200)); return { x: p[0], z: p[1], R: r(550, 760), h: r(240, 380) }; }) : [];
 { const chao = add(new T.Mesh(new T.PlaneGeometry(2 * xb + 3600, 2 * zb + 3600), new T.MeshLambertMaterial({ color: { predios: '#3a3e44', historico: '#5a5248', tijolos: '#3f3a36', casinhas: '#4b4a3c', morro: '#3f4a38' }[estilo] }))); chao.rotation.x = -Math.PI / 2; chao.position.y = -.3; if (agua) chao.scale.y = .6, chao.position.z = zb * .5; }
 for (const m of morros) { const c = add(new T.Mesh(new T.ConeGeometry(m.R, m.h, 24, 1), new T.MeshLambertMaterial({ color: '#4f7a3a', flatShading: true }))); c.position.set(m.x, m.h / 2 - 2, m.z); }
 for (let i = 0, tent = 0; i < n && tent < n * 6; tent++) {
  const a = r(0, Math.PI * 2), naMorro = morros.length && R() < .6, mo = naMorro ? morros[Math.floor(R() * morros.length)] : null;
  let x, z, y = 0; if (mo) { const aa = r(0, Math.PI * 2), d = Math.sqrt(R()) * mo.R * .92; x = mo.x + Math.cos(aa) * d; z = mo.z + Math.sin(aa) * d; y = mo.h * (1 - d / mo.R) - 4; } else { const p = fora(a, r(430, 1650)); x = p[0]; z = p[1]; }
  if (agua && z < -zb - 450) continue; if (def.feat && def.feat.includes('estac') && x < -xb - 90 && x > -xb - 800 && Math.abs(z) < 520) continue; if (def.feat && def.feat.includes('praca') && Math.abs(x) < 640 && z > zb && z < zb + 700) continue; if (!mo && !livre(x, z)) continue; i++;
  const st = mo ? 'casinhas' : estilo === 'morro' ? (R() < .5 ? 'predios' : 'casinhas') : estilo, cs = cores[st];
  const w = st === 'predios' ? r(80, 160) : st === 'tijolos' ? r(110, 190) : st === 'historico' ? r(90, 150) : r(45, 85), d = st === 'predios' ? r(80, 160) : st === 'tijolos' ? r(60, 80) : w * r(.8, 1.2);
  const h = st === 'predios' ? r(160, 720) * (.6 + Math.min(1, Math.hypot(x, z) / 2600) * .6) : st === 'historico' ? r(70, 140) : st === 'tijolos' ? r(60, 90) : r(34, 64);
  const ry = mo ? r(0, Math.PI) : Math.atan2(x, z);
  (st === 'predios' ? tel : B).push({ x, z, y, w, d, h, ry, c: cs[Math.floor(R() * cs.length)], tel: st !== 'predios' && st !== 'casinhas' || R() < .7 ? (st === 'tijolos' ? '#4a4f57' : st === 'casinhas' && mo ? null : '#b5523b') : null });
 }
 const M = [], inst = (L, geo, map, emi) => { if (!L.length) return; const m = new T.MeshLambertMaterial({ map, emissive: '#ffd98a', emissiveMap: emi, emissiveIntensity: .15 }), im = new T.InstancedMesh(geo, m, L.length), o = new T.Object3D();
  L.forEach((b, i) => { o.position.set(b.x, b.y + b.h / 2, b.z); o.rotation.set(0, b.ry, 0); o.scale.set(b.w, b.h, b.d); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new T.Color(b.c)); }); add(im); M.push(m); };
 const TX = cidTex(); inst(tel, new T.BoxGeometry(1, 1, 1), TX.p, TX.pl); inst(B, new T.BoxGeometry(1, 1, 1), TX.c, TX.cl);
 const tj = B.filter(b => b.tel); if (tj.length) { const g = new T.ConeGeometry(.78, 1, 4); g.rotateY(Math.PI / 4); const im = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: '#ffffff' }), tj.length), o = new T.Object3D();
  tj.forEach((b, i) => { const hr = Math.min(b.w, b.d) * .45; o.position.set(b.x, b.y + b.h + hr / 2, b.z); o.rotation.set(0, b.ry, 0); o.scale.set(b.w, hr, b.d); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new T.Color(b.tel)); }); add(im); }
 SG.userData.cidM = M;
}
// detalhes de cada estádio: coqueiros, montanhas, neve, luzes neon
function estExtra(def) {
 const T = THREE, add = m => (SG.add(m), m);
 const ex = k => def.extra === k || (def.extras || []).includes(k), lado = (o, z) => (z > 0 ? SG.userData.S : SG.userData.N).push(o), metades = (geo, mk, y) => [-1, 1].forEach(sd => { const m = mk(); m.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, sd), 0)]; const o = add(new T.Mesh(geo, m)); o.position.y = y; lado(o, sd); });
 const top = Math.cos(def.ang) * def.ht + 8, zb = H / 2 + 90 + def.dd + Math.sin(def.ang) * def.ht, xb = W / 2 + 95 + def.dd + Math.sin(def.ang) * def.ht, ft = def.feat || [];
 if (ex('rio')) { const rio = new T.Mesh(new T.PlaneGeometry(9000, 2600), new T.MeshLambertMaterial({ color: '#2a7fb0', emissive: '#0a2a40' })); rio.rotation.x = -Math.PI / 2; rio.position.set(0, .2, -zb - 1700); add(rio); }
 // cobertura em anel (oval) por cima das arquibancadas
 if (ft.includes('anel')) {
  // retângulo de cantos bem redondos acompanhando as arquibancadas
  const rr = (sh, hx, hz, r, hole) => { const p = hole ? new T.Path() : sh; p.moveTo(-hx + r, -hz); p.lineTo(hx - r, -hz); p.quadraticCurveTo(hx, -hz, hx, -hz + r); p.lineTo(hx, hz - r); p.quadraticCurveTo(hx, hz, hx - r, hz); p.lineTo(-hx + r, hz); p.quadraticCurveTo(-hx, hz, -hx, hz - r); p.lineTo(-hx, -hz + r); p.quadraticCurveTo(-hx, -hz, -hx + r, -hz); if (hole) sh.holes.push(p); };
  const sh = new T.Shape(); rr(sh, xb + 44, zb + 44, 70); rr(sh, xb - 190, zb - 190, 150, true);
  const g = new T.ShapeGeometry(sh, 16); g.rotateX(Math.PI / 2);
  metades(g, () => new T.MeshLambertMaterial({ color: def.anelC || '#f2f4f7', side: T.DoubleSide }), top + 34);
  const bsh = new T.Shape(); rr(bsh, xb - 186, zb - 186, 152); rr(bsh, xb - 194, zb - 194, 148, true); const bg = new T.ShapeGeometry(bsh, 16); bg.rotateX(Math.PI / 2);
  metades(bg, () => new T.MeshBasicMaterial({ color: '#8f97a3', side: T.DoubleSide }), top + 33);
  const pm = new T.MeshLambertMaterial({ color: '#d9dde3' }), pts = new T.Shape(); rr(pts, xb + 36, zb + 36, 60);
  pts.getSpacedPoints(44).forEach(q => { const p = add(new T.Mesh(new T.CylinderGeometry(5, 7, top + 34, 6), pm)); p.position.set(q.x, (top + 34) / 2, q.y); lado(p, q.y); });
 }
 // pilares de concreto em volta (Mineirão, Morumbi)
 if (ft.includes('pilares')) {
  const pm = new T.MeshLambertMaterial({ color: '#a7abb2' }), o = 62, hp = top + 44, rq = (sh, hx, hz, r, hole) => { const q = hole ? new T.Path() : sh; q.moveTo(-hx + r, -hz); q.lineTo(hx - r, -hz); q.quadraticCurveTo(hx, -hz, hx, -hz + r); q.lineTo(hx, hz - r); q.quadraticCurveTo(hx, hz, hx - r, hz); q.lineTo(-hx + r, hz); q.quadraticCurveTo(-hx, hz, -hx, hz - r); q.lineTo(-hx, -hz + r); q.quadraticCurveTo(-hx, -hz, -hx + r, -hz); if (hole) sh.holes.push(q); };
  const ln = new T.Shape(); rq(ln, xb + o, zb + o, 90); const P = ln.getSpacedPoints(72);
  for (let i = 0; i < 72; i++) { const q = P[i], q2 = P[(i + 1) % 72], q0 = P[(i + 71) % 72], p = add(new T.Mesh(new T.BoxGeometry(14, hp, 26), pm)); p.position.set(q.x, hp / 2, q.y); p.rotation.y = -Math.atan2(q2.y - q0.y, q2.x - q0.x); lado(p, q.y); }
  // viga de concreto ligando o topo dos pilares (acompanha o contorno do estádio)
  const vg = new T.Shape(); rq(vg, xb + o + 15, zb + o + 15, 105); rq(vg, xb + o - 15, zb + o - 15, 75, true); const vgeo = new T.ShapeGeometry(vg, 12); vgeo.rotateX(Math.PI / 2);
  metades(vgeo, () => new T.MeshLambertMaterial({ color: '#b9bdc4', side: T.DoubleSide }), hp);
 }
 // o arco gigante (Wembley)
 if (ft.includes('arco')) {
  const arc = new T.Mesh(new T.TorusGeometry(820 * K, 11, 10, 64, Math.PI), new T.MeshLambertMaterial({ color: '#f4f6f8', emissive: '#555' })); arc.position.set(0, 0, -zb + 40); arc.rotation.x = -.22; add(arc); lado(arc, -1);
  for (let i = 1; i < 16; i++) { const a = i / 16 * Math.PI, c = add(new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 300, 4), new T.MeshLambertMaterial({ color: '#c9ced8' }))); c.position.set(Math.cos(a) * 820 * K, Math.sin(a) * 820 * K * Math.cos(.22) - 150, -zb + 40 - Math.sin(a) * 820 * K * Math.sin(.22) + 90); }
 }
 // torres redondas nos cantos e vigas vermelhas no teto (San Siro)
 if (ft.includes('torres')) {
  const tm = new T.MeshLambertMaterial({ color: '#8f949c' }), vm = new T.MeshLambertMaterial({ color: '#c8102e' });
  const tX = xb + 50, tZ = zb + 50;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const t = add(new T.Mesh(new T.CylinderGeometry(55, 55, top + 120, 16), tm)); t.position.set(sx * tX, (top + 120) / 2, sz * tZ); lado(t, sz);
   for (let k = 0; k < 6; k++) { const r = add(new T.Mesh(new T.TorusGeometry(57, 3, 4, 24), new T.MeshLambertMaterial({ color: '#6c7178' }))); r.rotation.x = Math.PI / 2; r.position.set(t.position.x, 30 + k * (top + 80) / 6, t.position.z); lado(r, sz); } }
  for (const z of [-tZ, tZ]) { const v = add(new T.Mesh(new T.BoxGeometry(tX * 2, 22, 22), vm)); v.position.set(0, top + 130, z); lado(v, z); }
  for (const x of [-tX, tX]) for (const sz of [-1, 1]) { const v = add(new T.Mesh(new T.BoxGeometry(22, 22, tZ), vm)); v.position.set(x, top + 130, sz * tZ / 2); lado(v, sz); }
 }
 // São Januário: fachada branca com arcos atrás da arquibancada do fundo
 if (ft.includes('fachada')) {
  const g = new T.Group(), branco = new T.MeshLambertMaterial({ color: '#f6f3ec' }), escuro = new T.MeshBasicMaterial({ color: '#2a2a2a' }), w = 2 * xb + 80, h = top + 190;
  const parede = new T.Mesh(new T.BoxGeometry(w, h, 30), branco); parede.position.y = h / 2; g.add(parede);
  const arco = new T.Shape(); arco.moveTo(-22, 0); arco.lineTo(22, 0); arco.lineTo(22, 60); arco.absarc(0, 60, 22, 0, Math.PI, false); arco.lineTo(-22, 0); const ag = new T.ShapeGeometry(arco, 10);
  for (let k = 0; k < 2; k++) for (let i = 0; i < 22; i++) { const a = new T.Mesh(ag, escuro); a.position.set(-w / 2 + 50 + i * (w - 100) / 21, top + 8 + k * 92, 16); g.add(a); }
  for (const x of [-w / 2, w / 2, 0]) { const t = new T.Mesh(new T.BoxGeometry(70, h + 70, 40), branco); t.position.set(x, (h + 70) / 2, 0); g.add(t); }
  const faixa = new T.Mesh(new T.BoxGeometry(w + 20, 10, 34), new T.MeshLambertMaterial({ color: '#111' })); faixa.position.y = h - 8; g.add(faixa);
  g.position.z = -zb - 30; add(g); lado(g, -1);
 }
 // La Bombonera: a arquibancada do fundo é reta, alta e com camarotes
 if (ft.includes('caixa')) {
  const c = add(new T.Mesh(new T.BoxGeometry(2 * xb + 40, top + 160, 40), new T.MeshLambertMaterial({ color: def.wall || '#0a3fa8' }))); c.position.set(0, (top + 160) / 2, -zb - 10);
  const jan = new T.MeshBasicMaterial({ color: '#ffe680' }); for (let k = 0; k < 3; k++) for (let i = 0; i < 18; i++) { const w = add(new T.Mesh(new T.PlaneGeometry(50, 18), jan)); w.position.set(-xb + 60 + i * ((2 * xb - 120) / 17), top + 40 + k * 38, -zb + 11); }
  lado(c, -1);
 }
 // telão atrás da arquibancada do fundo: placar, gol e nome de quem marcou
 if (ft.includes('telao')) { const [tc, tg] = cnv(512, 256), tt = tex(tc), g = new T.Group(); const tela = new T.Mesh(new T.PlaneGeometry(440, 220), new T.MeshBasicMaterial({ map: tt, fog: false })); tela.position.z = 9; g.add(tela);
  const moldura = new T.Mesh(new T.BoxGeometry(470, 250, 16), new T.MeshLambertMaterial({ color: '#1b1f27' })); g.add(moldura);
  for (const x of [-150, 150]) { const pe = new T.Mesh(new T.BoxGeometry(18, top + 60, 18), new T.MeshLambertMaterial({ color: '#59606b' })); pe.position.set(x, -(top + 60) / 2 - 110, 0); g.add(pe); }
  g.position.set(0, top + 175, -zb - 40); add(g); lado(g, -1); SG.userData.telao = { g: tg, t: tt }; telaoDesenha(); }
 // ponto fora das arquibancadas (contorno retangular do estádio + margem): árvores, palmeiras e morros nunca entram no campo
 const fora = (a, m) => { const c = Math.cos(a), sn = Math.sin(a), t = Math.min((xb + 60 + m) / Math.max(Math.abs(c), 1e-3), (zb + 60 + m) / Math.max(Math.abs(sn), 1e-3)); return [c * t, sn * t]; };
 const sx0 = xb + 60;
 // cidade em volta (estádios famosos têm a sua; o time criado compra e faz crescer)
 { const cc = def.cid || CID_EST[def.id]; if (cc && cc[1] > 0) cidade(def, T, add, fora, xb, zb, ex, cc[0], cc[1]); }
 // entrada do estádio (lado de fora, do lado da câmera): praça, bilheterias e letreiro
 if (ft.includes('praca')) { const pr = add(new T.Mesh(new T.PlaneGeometry(1100, 420), new T.MeshLambertMaterial({ color: '#c9c2b3' }))); pr.rotation.x = -Math.PI / 2; pr.position.set(0, .5, zb + 300); lado(pr, 1);
  const fo = add(new T.Mesh(new T.CylinderGeometry(70, 76, 16, 24), new T.MeshLambertMaterial({ color: '#e9e6df' }))); fo.position.set(-300, 8, zb + 300); lado(fo, 1); const ag = add(new T.Mesh(new T.CylinderGeometry(62, 62, 2, 24), new T.MeshLambertMaterial({ color: '#4cc9f0', emissive: '#0a3a55' }))); ag.position.set(-300, 16, zb + 300); lado(ag, 1);
  const bz = new T.MeshLambertMaterial({ color: '#a8743a' }), est = new T.Group(); [[new T.BoxGeometry(46, 50, 46), 25], [new T.CylinderGeometry(9, 11, 46, 8), 73], [new T.SphereGeometry(10, 10, 8), 104]].forEach(([g, y]) => { const m = new T.Mesh(g, y === 25 ? new T.MeshLambertMaterial({ color: '#7d828a' }) : bz); m.position.y = y; est.add(m); });
  const br = new T.Mesh(new T.CylinderGeometry(3, 3, 34, 6), bz); br.position.set(10, 100, 0); br.rotation.z = -.5; est.add(br); est.position.set(300, 0, zb + 300); add(est); lado(est, 1);
  for (let i = 0; i < 6; i++) { const po = add(new T.Mesh(new T.CylinderGeometry(2.5, 3, 100, 6), new T.MeshLambertMaterial({ color: '#40454d' }))); po.position.set(-500 + i * 200, 50, zb + 480); lado(po, 1); const lu = add(new T.Mesh(new T.SphereGeometry(9, 8, 6), new T.MeshBasicMaterial({ color: '#fff4cc' }))); lu.position.set(po.position.x, 103, po.position.z); lado(lu, 1); } }
 if (ft.includes('bilhet')) for (let i = 0; i < 6; i++) { const x = -330 + i * 132, b = add(new T.Mesh(new T.BoxGeometry(70, 60, 50), new T.MeshLambertMaterial({ color: '#f4efe6' }))); b.position.set(x, 30, zb + 150); lado(b, 1); const tt = add(new T.Mesh(new T.BoxGeometry(84, 8, 64), new T.MeshLambertMaterial({ color: def.wall || '#c8102e' }))); tt.position.set(x, 64, zb + 150); lado(tt, 1); const j = add(new T.Mesh(new T.PlaneGeometry(36, 20), new T.MeshBasicMaterial({ color: '#2a3a55' }))); j.position.set(x, 36, zb + 176); lado(j, 1); }
 if (ft.includes('letreiro')) { const [lc, lg] = cnv(1024, 160), c1 = def.wall || '#c8102e'; lg.fillStyle = c1; lg.fillRect(0, 0, 1024, 160); lg.strokeStyle = '#ffffff'; lg.lineWidth = 10; lg.strokeRect(6, 6, 1012, 148); lg.fillStyle = cdist(c1, '#ffffff') < 160 ? '#111' : '#fff'; lg.font = '900 92px Nunito,Arial'; lg.textAlign = 'center'; lg.textBaseline = 'middle'; lg.fillText((def.n || 'ESTÁDIO').toUpperCase().slice(0, 20), 512, 84);
  const g = new T.Group(), pl = new T.Mesh(new T.PlaneGeometry(760, 120), new T.MeshBasicMaterial({ map: tex(lc), side: T.DoubleSide })); pl.position.y = 150; g.add(pl); for (const x of [-300, 300]) { const pe = new T.Mesh(new T.BoxGeometry(14, 150, 14), new T.MeshLambertMaterial({ color: '#59606b' })); pe.position.set(x, 75, -4); g.add(pe); } g.position.set(0, 0, zb + 560); add(g); lado(g, 1); }
 if (ft.includes('ouro')) { const ou = new T.MeshStandardMaterial({ color: '#ffcf3a', metalness: .85, roughness: .25, emissive: '#5a3c00' }), g = new T.Group(), pd = new T.Mesh(new T.BoxGeometry(90, 60, 90), new T.MeshLambertMaterial({ color: '#2b2f38' })); pd.position.y = 30; g.add(pd);
  const co = new T.Mesh(new T.CylinderGeometry(16, 20, 80, 10), ou); co.position.y = 100; g.add(co); const ca = new T.Mesh(new T.SphereGeometry(16, 12, 10), ou); ca.position.y = 156; g.add(ca);
  for (const sx of [-1, 1]) { const br = new T.Mesh(new T.CylinderGeometry(5, 6, 56, 8), ou); br.position.set(sx * 22, 150, 0); br.rotation.z = sx * -.5; g.add(br); }
  const bo = new T.Mesh(new T.SphereGeometry(13, 14, 10), ou); bo.position.set(0, 210, 0); g.add(bo); g.position.set(-xb - 230, 0, -zb - 230); add(g); lado(g, -1); }
 if (ft.includes('ct')) { const cx = xb + 420, cz = -zb - 330, gm = add(new T.Mesh(new T.PlaneGeometry(460, 300), new T.MeshLambertMaterial({ color: '#3f9a3c' }))); gm.rotation.x = -Math.PI / 2; gm.position.set(cx, 1, cz); lado(gm, -1);
  const li = add(new T.Mesh(new T.PlaneGeometry(4, 300), new T.MeshBasicMaterial({ color: '#ffffff' }))); li.rotation.x = -Math.PI / 2; li.position.set(cx, 1.5, cz); lado(li, -1);
  for (const sx of [-1, 1]) { const tr = new T.Group(), bm = new T.MeshLambertMaterial({ color: '#ffffff' }); for (const z of [-40, 40]) { const pp = new T.Mesh(new T.BoxGeometry(4, 34, 4), bm); pp.position.set(0, 17, z); tr.add(pp); } const tt = new T.Mesh(new T.BoxGeometry(4, 4, 84), bm); tt.position.y = 34; tr.add(tt); tr.position.set(cx + sx * 226, 0, cz); add(tr); lado(tr, -1); }
  const ca = add(new T.Mesh(new T.BoxGeometry(160, 60, 80), new T.MeshLambertMaterial({ color: '#f1eee6' }))); ca.position.set(cx, 30, cz - 210); lado(ca, -1); }
 // rampas de acesso em espiral nos quatro cantos
 if (ft.includes('rampas')) { const cm = new T.MeshLambertMaterial({ color: '#d9dde3' }), rm = new T.MeshLambertMaterial({ color: '#b9bdc4' }), hr = top * .85;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const cx = sx * (xb + 160), cz = sz * (zb + 160), nu = add(new T.Mesh(new T.CylinderGeometry(38, 42, hr, 12), cm)); nu.position.set(cx, hr / 2, cz); lado(nu, sz);
   for (let k = 0; k < 28; k++) { const a = k * .55, rp = add(new T.Mesh(new T.BoxGeometry(48, 5, 26), rm)); rp.position.set(cx + Math.cos(a) * 66, 10 + k / 28 * (hr - 10), cz + Math.sin(a) * 66); rp.rotation.y = -a + Math.PI / 2; rp.rotation.z = .18; lado(rp, sz); } } }
 if (ft.includes('estac')) { const est = add(new T.Mesh(new T.PlaneGeometry(620, 900), new T.MeshLambertMaterial({ color: '#4a4f57' }))); est.rotation.x = -Math.PI / 2; est.position.set(-sx0 - 380, .4, 0);
  const cores = ['#c8102e', '#1e66ff', '#f2f2f2', '#111111', '#ffcc00', '#2a9a3a', '#8a8f98']; for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) { if (Math.random() < .2) continue; const c = add(new T.Mesh(new T.BoxGeometry(46, 22, 24), new T.MeshLambertMaterial({ color: cores[Math.random() * cores.length | 0] }))); c.position.set(-sx0 - 640 + i * 100, 11, -380 + j * 95); const tp = add(new T.Mesh(new T.BoxGeometry(26, 12, 22), c.material)); tp.position.set(c.position.x, 27, c.position.z); } }
 if (ft.includes('loja')) { const lj = add(new T.Mesh(new T.BoxGeometry(260, 110, 170), new T.MeshLambertMaterial({ color: '#f2f2ee' }))); lj.position.set(sx0 + 260, 55, -zb * .45); const tl = add(new T.Mesh(new T.BoxGeometry(290, 14, 200), new T.MeshLambertMaterial({ color: def.wall || '#c8102e' }))); tl.position.set(lj.position.x, 117, lj.position.z);
  const [lc, lg] = cnv(256, 64); lg.fillStyle = def.wall || '#c8102e'; lg.fillRect(0, 0, 256, 64); lg.fillStyle = '#fff'; lg.font = '900 40px Nunito,Arial'; lg.textAlign = 'center'; lg.textBaseline = 'middle'; lg.fillText('LOJA', 128, 34); const pl = add(new T.Mesh(new T.PlaneGeometry(150, 38), new T.MeshBasicMaterial({ map: tex(lc) }))); pl.rotation.y = -Math.PI / 2; pl.position.set(lj.position.x - 131, 80, lj.position.z); }
 if (ft.includes('lanche')) { const tol = ['#ff4d4d', '#ffcc00', '#2f8cff', '#3ccf5a']; for (let i = 0; i < 10; i++) { const p = fora(i / 10 * Math.PI * 2 + .3, 30), q = add(new T.Mesh(new T.BoxGeometry(46, 40, 40), new T.MeshLambertMaterial({ color: '#f4efe6' }))); q.position.set(p[0], 20, p[1]); const tt = add(new T.Mesh(new T.ConeGeometry(40, 26, 4), new T.MeshLambertMaterial({ color: tol[i % 4] }))); tt.position.set(p[0], 53, p[1]); tt.rotation.y = Math.PI / 4; } }
 if (ex('praia')) {
  const tronco = new T.MeshLambertMaterial({ color: '#8a6234' }), folha = new T.MeshLambertMaterial({ color: '#2f9a3a', side: T.DoubleSide });
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + rnd(-.1, .1), p = fora(a, rnd(80, 450)), g = new T.Group(); g.position.set(p[0], 0, p[1]);
   const h = rnd(260, 380), t = new T.Mesh(new T.CylinderGeometry(7, 11, h, 7), tronco); t.position.y = h / 2; t.rotation.z = rnd(-.12, .12); g.add(t);
   for (let k = 0; k < 6; k++) { const f = new T.Mesh(new T.ConeGeometry(16, 150, 4, 1, true), folha); f.position.set(0, h, 0); f.rotation.set(Math.PI / 2 - .6, k / 6 * Math.PI * 2, 0); f.translateY(60); g.add(f); } add(g); }
  const mar = new T.Mesh(new T.PlaneGeometry(9000, 2400), new T.MeshLambertMaterial({ color: '#1f8fc4', emissive: '#08324a' })); mar.rotation.x = -Math.PI / 2; mar.position.set(0, .2, -2800); add(mar);
 }
 if (ex('serra')) {
  const cores = ['#3d5a3a', '#4a6a44', '#5a6672', '#34513a'];
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, p = fora(a, rnd(900, 1500)), h = rnd(500, 1000) * 1.3, m = new T.Mesh(new T.ConeGeometry(rnd(380, 620) * 1.3, h, 7), new T.MeshLambertMaterial({ color: cores[i % 4], flatShading: true })); m.position.set(p[0], h / 2 - 20, p[1]); add(m);
   if (h > 800) { const n = new T.Mesh(new T.ConeGeometry(rnd(110, 150), h * .22, 7), new T.MeshLambertMaterial({ color: '#f4f6fa', flatShading: true })); n.position.set(m.position.x, h - 20 - h * .11 + 4, m.position.z); add(n); } }
 }
 if (ex('varzea')) {
  const madeira = new T.MeshLambertMaterial({ color: '#7a5532' }), arv = new T.MeshLambertMaterial({ color: '#2d6a2a', flatShading: true });
  for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + rnd(-.06, .06), p = fora(a, rnd(90, 500)), g = new T.Group(); g.position.set(p[0], 0, p[1]);
   const t = new T.Mesh(new T.CylinderGeometry(9, 13, 130, 6), madeira); t.position.y = 65; g.add(t); const c = new T.Mesh(new T.IcosahedronGeometry(rnd(80, 120), 0), arv); c.position.y = 190; g.add(c); add(g); }
 }
 if (ex('neve')) {
  const n = 2600, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = rnd(-1100, 1100) * K; pos[i * 3 + 1] = rnd(0, 700); pos[i * 3 + 2] = rnd(-800, 800) * K; }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = add(new T.Points(geo, new T.PointsMaterial({ color: '#ffffff', size: 4, transparent: true, opacity: .9, depthWrite: false })));
  SG.userData.tick = (dt, now) => { const p = pts.geometry.attributes.position; for (let i = 0; i < n; i++) { p.array[i * 3 + 1] -= dt * (55 + (i % 7) * 6); p.array[i * 3] += Math.sin(now + i) * dt * 12; if (p.array[i * 3 + 1] < 0) p.array[i * 3 + 1] += 700; } p.needsUpdate = true; };
 }
 if (ex('neon')) {
  const cores = ['#7b2cff', '#00e5ff', '#ff2d95'];
  for (const [x, z, len, ry] of [[0, -(H / 2 + 75), W + 160, 0], [0, H / 2 + 75, W + 160, 0], [-(W / 2 + 85), 0, H + 160, Math.PI / 2], [W / 2 + 85, 0, H + 160, Math.PI / 2]]) { const m = add(new T.Mesh(new T.BoxGeometry(len, 1.5, 1.5), new T.MeshBasicMaterial({ color: '#00e5ff' }))); m.position.set(x, 1, z); m.rotation.y = ry; SG.userData.leds.push(m.material); }
  SG.userData.tick = (dt, now) => SG.userData.leds.forEach((m, i) => m.color.set(cores[(Math.floor(now * 1.5) + i) % 3]));
 }
}
function STADIO_PARTES(T) {
 const bt = boardTex(), bm = (len) => { const t = bt.clone(); t.needsUpdate = true; t.repeat.set(len / 300, 1); SG.userData.boards = (SG.userData.boards || []).concat(t); return new T.MeshLambertMaterial({ map: t, emissive: SD.ledB ? '#777' : '#222', emissiveMap: t }); };
 for (const [x, z, len, ry] of [[0, -(H / 2 + 62), W + 140, 0], [0, H / 2 + 62, W + 140, Math.PI], [-(W / 2 + 70), 0, H + 124, Math.PI / 2], [W / 2 + 70, 0, H + 124, -Math.PI / 2]]) { const m = new T.Mesh(new T.BoxGeometry(len, 11, 2), bm(len)); m.position.set(x, 5.5, z); m.rotation.y = ry; m.castShadow = true; SG.add(m); }
 const ct = crowdTex(0), ct2 = crowdTex(1), ca = crowdTex(0), ca2 = crowdTex(1); SG.userData.torc = { h: [ct, ct2], a: [ca, ca2] };
 FLAGM = FLAGM || [0, 1].map(() => [0, 1].map(() => new T.MeshLambertMaterial({ color: '#ffffff', side: T.DoubleSide })));
 // pedaço da arquibancada: base de x0 a x1, topo proporcional (as fatias juntas formam o trapézio)
 const trap = (x0, x1, a, b, ht, uv01) => { const g = new T.BufferGeometry(), k = b / a; g.setAttribute('position', new T.Float32BufferAttribute([x0, -ht / 2, 0, x1, -ht / 2, 0, x1 * k, ht / 2, 0, x0 * k, ht / 2, 0], 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv01 ? [(x0 + a) / (2 * a), 0, (x1 + a) / (2 * a), 0, (x1 * k + b) / (2 * b), 1, (x0 * k + b) / (2 * b), 1] : [(x0 + b) / 520, 0, (x1 + b) / 520, 0, (x1 * k + b) / 520, 1, (x0 * k + b) / 520, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; };
 // a: metade da base (encosta na base da arquibancada vizinha), b: metade do topo — as quatro se encontram na diagonal dos cantos
 const stand = (a0, dist, ry, ext, vis) => { const g = new T.Group(); const ang = SD.ang, ht = SD.ht; dist += SD.dd; const a = a0 + SD.dd, b = a + Math.sin(ang) * ht, len = 2 * a, NS = Math.max(3, Math.round(len / 300)), py = Math.cos(ang) * ht / 2 + 8, pz = -dist - Math.sin(ang) * ht / 2;
  for (let k = 0; k < NS; k++) { const x0 = -a + len * k / NS, x1 = -a + len * (k + 1) / NS, geo = trap(x0, x1, a, b, ht), fora = vis && k < 2, xc = (x0 + x1) / 2, ang0 = Math.atan2(-xc * Math.sin(ry) + pz * Math.cos(ry), xc * Math.cos(ry) + pz * Math.sin(ry));
   const t = (fora ? ca : ct).clone(); t.needsUpdate = true; const pl = new T.Mesh(geo, new T.MeshLambertMaterial({ map: t })); LIGHT.standM.push(pl.material); pl.rotation.x = -ang; pl.position.set(0, py, pz); g.add(pl);
   const t2 = (fora ? ca2 : ct2).clone(); t2.needsUpdate = true; const p2 = new T.Mesh(geo, new T.MeshLambertMaterial({ map: t2, transparent: true, alphaTest: .4 })); LIGHT.standM.push(p2.material); p2.rotation.x = -ang; p2.position.copy(pl.position); p2.position.y += Math.sin(ang) * 1.5; p2.position.z += Math.cos(ang) * 1.5; g.add(p2);
   t.userData = { L: 0, k, ang: ang0, fora }; t2.userData = { L: 1, k, ang: ang0, fora }; CROWD.push(t, t2); }
  // parede de fora: fecha o estádio por trás da arquibancada (as quatro se encontram nos cantos)
  { const tp = Math.cos(ang) * ht + 8, bw = new T.Mesh(new T.PlaneGeometry(2 * b, tp), new T.MeshLambertMaterial({ color: SD.paredeFora || '#c3c8cf', side: T.DoubleSide })); bw.position.set(0, tp / 2, -dist - Math.sin(ang) * ht - 1); g.add(bw);
   const fx = new T.Mesh(new T.BoxGeometry(2 * b + 4, 10, 6), new T.MeshLambertMaterial({ color: SD.wall || '#2b3550' })); fx.position.set(0, tp - 5, -dist - Math.sin(ang) * ht - 3); g.add(fx); }
  // mosaico (só aparece no hino) e bandeirão: cobrem a arquibancada do fundo
  if (ext && !ry) { const [mc, mg] = cnv(1024, 512), mt = tex(mc), mm = new T.Mesh(trap(-a, a, a, b, ht, 1), new T.MeshLambertMaterial({ map: mt })); mm.rotation.x = -ang; mm.position.set(0, py + Math.sin(ang) * 2.5, pz + Math.cos(ang) * 2.5); mm.visible = false; g.add(mm); SG.userData.mos = { m: mm, g: mg, t: mt };
   if (SD.bandeirao) { const [bc, bg] = cnv(512, 256), btx = tex(bc), bd = new T.Mesh(new T.PlaneGeometry(430, 215, 12, 1), new T.MeshLambertMaterial({ map: btx, side: T.DoubleSide })); bd.rotation.x = -ang; bd.position.set(-a * .45, py + Math.sin(ang) * 3, pz + Math.cos(ang) * 3); g.add(bd); SG.userData.bandeirao = { m: bd, g: bg, t: btx, p0: bd.geometry.attributes.position.array.slice() }; pintaBandeirao({ c1: SD.seat[0], c2: SD.seat[1] !== SD.seat[0] ? SD.seat[1] : '#ffffff' }); } }
  for (let i = 0; i < Math.round(len / (SD.bandeiras || 160)); i++) { const u = rnd(.12, .8) * ht, hl = a + (b - a) * u / ht - 30, fl = new T.Group(), team = Math.random() < .65 ? 0 : 1, stick = new T.Mesh(new T.CylinderGeometry(.8, .8, 34, 5), new T.MeshLambertMaterial({ color: '#ddd' })); stick.position.y = 17; fl.add(stick);
   for (const k of [0, 1]) { const st = new T.Mesh(new T.PlaneGeometry(26, 8), FLAGM[team][k]); st.position.set(13, 30 - k * 8, 0); fl.add(st); }
   fl.position.set(rnd(-hl, hl), 8 + Math.cos(ang) * u, -dist - Math.sin(ang) * u + 3); fl.userData.ph = rnd(0, 6); g.add(fl); FLAGS.push(fl); } const wall = new T.Mesh(new T.BoxGeometry(len + 8, 10, 8), new T.MeshLambertMaterial({ color: SD.wall })); wall.position.set(0, 5, -dist); g.add(wall); if (SD.roof) { const roof = new T.Mesh(new T.BoxGeometry(ext ? 2 * (b + 30) : 2 * (b - 110) + 2, 8, 140), new T.MeshLambertMaterial({ color: SD.roof, emissive: SD.neon ? '#3a1a8a' : '#000' })); roof.position.set(0, Math.cos(ang) * ht + 70, -dist - Math.sin(ang) * ht + 40); g.add(roof); if (SD.neon) { const led = new T.Mesh(new T.BoxGeometry(ext ? 2 * (b + 30) : 2 * (b - 110) + 2, 3, 3), new T.MeshBasicMaterial({ color: '#00e5ff' })); led.position.set(0, roof.position.y - 5, roof.position.z + 70); g.add(led); SG.userData.leds.push(led.material); } } g.rotation.y = ry; SG.add(g); return g; };
 STANDS.n = stand(W / 2 + 95, H / 2 + 90, 0, 1); STANDS.s = stand(W / 2 + 95, H / 2 + 90, Math.PI, 1); STANDS.s.visible = false; stand(H / 2 + 90, W / 2 + 95, Math.PI / 2); stand(H / 2 + 90, W / 2 + 95, -Math.PI / 2, 0, 1);
 const glowT = glowTex(), poleM = new T.MeshLambertMaterial({ color: '#8a93a6' });
 const sh0 = Math.sin(SD.ang) * SD.ht + SD.dd, tx = W / 2 + 95 + sh0 + 110, tz = H / 2 + 90 + sh0 + 110;
 if (SD.torres) for (const [x, z] of [[-tx, -tz], [tx, -tz], [-tx, tz], [tx, tz]]) {
  const pole = new T.Mesh(new T.CylinderGeometry(5, 8, 620, 8), poleM); pole.position.set(x, 310, z); SG.add(pole);
  const lamp = new T.Mesh(new T.BoxGeometry(110, 60, 10), new T.MeshBasicMaterial({ color: SD.ledLuz ? '#eaf6ff' : '#fffbe6' })); lamp.position.set(x, 640, z); lamp.lookAt(0, 0, 0); SG.add(lamp); LIGHT.lamps.push(lamp);
  const gl = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: '#fff3d0', transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); gl.scale.setScalar(SD.ledLuz ? 560 : 420); gl.position.set(x * .985, 640, z * .985); SG.add(gl); LIGHT.glows.push(gl);
 }
}
let WX = null; const POCAS = [];
// a bola está dentro de alguma poça?
function naPoca(x, y) { for (const p of POCAS) { const dx = x - p.x, dy = y - p.y, c = Math.cos(p.giro), s = Math.sin(p.giro), u = dx * c - dy * s, v = dx * s + dy * c; if ((u / p.rx) ** 2 + (v / p.rz) ** 2 < 1) return true; } return false; }
// respingo de água quando a bola passa pela poça
let SPL = null;
function respingo(x, y, forca) {
 const T = THREE; if (!SPL) { const n = 120, geo = new T.BufferGeometry(), pos = new Float32Array(n * 3).fill(-999); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); const o = new T.Points(geo, new T.PointsMaterial({ color: '#dceaf7', size: 6, transparent: true, opacity: .85, depthWrite: false })); o.frustumCulled = false; scene.add(o);
  const v = new Float32Array(n * 3), vida = new Float32Array(n); let k = 0;
  SPL = { o, add(x, y, f) { for (let i = 0; i < 10; i++) { const j = k++ % n, a = Math.random() * Math.PI * 2, s = (40 + Math.random() * 90) * f; pos.set([x - W / 2, 2, y - H / 2], j * 3); v.set([Math.cos(a) * s, 80 + Math.random() * 120 * f, Math.sin(a) * s], j * 3); vida[j] = .6; } },
   tick(dt) { for (let j = 0; j < n; j++) { if (vida[j] <= 0) continue; vida[j] -= dt; const q = j * 3; v[q + 1] -= 600 * dt; pos[q] += v[q] * dt; pos[q + 1] += v[q + 1] * dt; pos[q + 2] += v[q + 2] * dt; if (pos[q + 1] < 0 || vida[j] <= 0) { pos[q + 1] = -999; vida[j] = 0; } } geo.attributes.position.needsUpdate = true; } };
 }
 SPL.add(x, y, forca);
}
/* ---------- climas especiais: neblina, vento e calorão ---------- */
const CLIMA_NOVO = ['neblina', 'vento', 'calor'];
function climaSorteia() {
 if (S.clima !== 'auto' || NET.on || S.treino || (S.ctx && ['pen', 'album', 'duelo', 'esc'].includes(S.ctx.mode))) return; const r = Math.random();
 if (r < .07) S.clima = 'neblina'; else if (r < .14) S.clima = 'vento'; else if (r < .2) S.clima = 'calor';
}
function climaLuz() { const base = SD.luz === 'auto' ? lightFor(S.me, S.op) : SD.luz; if (S.clima === 'neblina') return base === 'noite' ? 'noite' : 'chuva'; if (S.clima === 'calor') return 'dia'; if (S.clima === 'vento') return base; return S.clima && S.clima !== 'auto' ? S.clima : base; }
function climaExtra() {
 S.vento = 0; scene.fog.near = (SD.nevoa ? SD.nevoa[0] : 1900) * K; scene.fog.far = (SD.nevoa ? SD.nevoa[1] : 4200) * K;
 if (S.clima === 'neblina') { scene.fog.near = 0; scene.fog.far = 1050 * K; scene.fog.color.set(LIGHT.mode === 'noite' ? '#56606e' : '#b7c0c9'); if (LIGHT.mode !== 'noite') scene.background = new THREE.Color('#b7c0c9'); }
 if (S.clima === 'calor') R.toneMappingExposure = 1.22;
 if (S.clima === 'vento') S.vento = (Math.random() < .5 ? -1 : 1) * rnd(55, 85);
 const av = { neblina: ['Que neblina! 🌫️', 'Quase não dá para ver o outro lado do campo', 'Que neblina! Mal dá para ver o gol!'], vento: ['Vento forte! 💨', `A bola alta vai para ${S.vento > 0 ? 'baixo' : 'cima'} da tela`, 'Cuidado com o vento! A bola no alto faz curva!'], calor: ['Calorão! 🥵', 'O fôlego acaba mais rápido: troque os cansados', 'Que calor! Os jogadores vão cansar mais rápido!'] }[S.clima];
 if (av) { const ms = S, avisa = () => { if (S !== ms || !run) return; if (S.ph !== 'play' || S.koC) return void setTimeout(avisa, 700); setTimeout(() => { if (S === ms && run) { setMsg(av[0], 3, av[1]); speak(av[2]); } }, 1800); }; setTimeout(avisa, 1500); }
}
function chuvaTalvez() {
 if (NET.on || S.treino || S.esc || (S.clima && S.clima !== 'auto') || LIGHT.mode === 'chuva' || LIGHT.mode === 'neve' || Math.random() > .3) return;
 S.clima = 'chuva'; S.chuva2 = true; try { wxBuild('chuva'); setLight('chuva'); } catch (e) {}
 S.chuvaAviso = true;
}
function wxBuild(kind) {
 const T = THREE; POCAS.length = 0; if (WX) { if (WX.poc) scene.remove(WX.poc); scene.remove(WX.o); WX.o.geometry.dispose(); WX.o.material.dispose(); WX = null; } if (SG && SG.userData.campoM) { const m = SG.userData.campoM; m.color.set(kind === 'chuva' ? '#c8d4cc' : '#ffffff'); m.emissive.set(kind === 'neve' ? '#55605a' : '#000000'); } if (!kind) return;
 const chuva = kind === 'chuva', n = chuva ? 3000 : 1600, Y = 800, pos = new Float32Array(n * (chuva ? 6 : 3));
 for (let i = 0; i < n; i++) { const x = chuva ? rnd(-1350, 1450) : rnd(-1100, 1100), y = rnd(0, Y), z = chuva ? rnd(-950, 950) : rnd(-800, 800);
  if (chuva) pos.set([x, y, z, x + 4, y + 22, z + 2], i * 6); else pos.set([x, y, z], i * 3); }
 const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
 const o = chuva ? new T.LineSegments(geo, new T.LineBasicMaterial({ color: '#dfe8f2', transparent: true, opacity: .6, depthWrite: false }))
  : new T.Points(geo, new T.PointsMaterial({ color: '#ffffff', size: 11, transparent: true, opacity: .92, depthWrite: false }));
 o.frustumCulled = false; scene.add(o);
 // poças d'água espalhadas no gramado (sempre nos mesmos lugares), com anéis de pingos
 let poc = null; POCAS.length = 0;
 if (chuva) {
  poc = new T.Group(); scene.add(poc); let sd = 7; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const agua = new T.MeshBasicMaterial({ color: '#7d9cb8', transparent: true, opacity: .55, depthWrite: false }), brilho = new T.MeshBasicMaterial({ color: '#dfeaf5', transparent: true, opacity: .35, depthWrite: false });
  const anelM = new T.MeshBasicMaterial({ color: '#e8f0f8', transparent: true, opacity: .6, depthWrite: false }), anelG = new T.RingGeometry(.8, 1, 20); anelG.rotateX(-Math.PI / 2);
  for (let i = 0; i < 14; i++) {
   const x = 90 + rr() * (W - 180), y = 60 + rr() * (H - 120), rx = 28 + rr() * 34, rz = rx * (.45 + rr() * .4), giro = rr() * Math.PI;
   const g = new T.CircleGeometry(1, 28); g.rotateX(-Math.PI / 2);
   const m = new T.Mesh(g, agua); m.scale.set(rx, 1, rz); m.rotation.y = giro; m.position.set(x - W / 2, .7, y - H / 2); m.renderOrder = 2; poc.add(m);
   const r = new T.Mesh(g, brilho); r.scale.set(rx * .5, 1, rz * .3); r.rotation.y = giro; r.position.set(x - W / 2 + rx * .2, .8, y - H / 2 - rz * .2); r.renderOrder = 3; poc.add(r);
   const aneis = []; for (let k = 0; k < 3; k++) { const a = new T.Mesh(anelG, anelM.clone()); a.position.set(x - W / 2, .9, y - H / 2); a.renderOrder = 4; a.userData.t = rr(); poc.add(a); aneis.push(a); }
   POCAS.push({ x, y, rx, rz, giro, aneis });
  }
 }
 WX = { o, tick(dt, now) { const a = geo.attributes.position.array;
  if (chuva) { const dd = Math.min(dt, .05); for (let i = 0; i < n; i++) { const k = i * 6, d = dd * (820 + (i % 9) * 30); a[k + 1] -= d; a[k + 4] -= d; a[k] -= dd * 160; a[k + 3] -= dd * 160; if (a[k + 1] < 0) { const x = rnd(-1350, 1450), y = ((a[k + 1] % Y) + Y) % Y; a[k] = x; a[k + 1] = y < 1 ? Y - rnd(0, 40) : y; a[k + 2] = rnd(-950, 950); a[k + 3] = x + 4; a[k + 4] = a[k + 1] + 22; a[k + 5] = a[k + 2] + 2; } } }
  else for (let i = 0; i < n; i++) { const k = i * 3; a[k + 1] -= Math.min(dt, .05) * (50 + (i % 7) * 6); a[k] += Math.sin(now + i) * dt * 14; if (a[k + 1] < 0) a[k + 1] += Y; }
  geo.attributes.position.needsUpdate = true;
  for (const p of POCAS) for (const r of p.aneis) { let t = r.userData.t + dt * .9; if (t > 1) { t -= 1; const q = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * .7; r.position.x = p.x - W / 2 + Math.cos(q) * d * p.rx; r.position.z = p.y - H / 2 + Math.sin(q) * d * p.rz; } r.userData.t = t; r.scale.setScalar(2 + t * 14); r.material.opacity = .6 * (1 - t); }
  if (SPL) SPL.tick(dt); } };
 WX.poc = poc;
}
function useStadium(id) {
 const def = ESTB[id] || ESTADIOS[0]; if (def.id !== SDid) buildStadium(def); if (S && S.bola) aplicaBola(S.bola);
 if (S && S.k && SG) { SG.userData.dono = def.id === 'e_' + S.op ? S.op : S.me; const dk = def.id === 'e_' + S.op; pintaTorcida(dk ? S.k[1] : S.k[0], dk ? S.k[0] : S.k[1]); TEL.ate = 0; }
 FLAGM && S && S.k.forEach((k, t) => { FLAGM[t][0].color.set(k.c1); FLAGM[t][1].color.set(cdist(k.c2, k.c1) > 60 ? k.c2 : '#ffffff'); });
}
function init3D() {
 const T = THREE, mob = matchMedia('(pointer:coarse)').matches, gq = opt.gq || 'auto';
 R = new T.WebGLRenderer({ canvas: $('c'), antialias: gq !== 'leve', powerPreference: 'high-performance' });
 GQ.mob = mob; R.setPixelRatio(gqPR(gq === 'auto' ? (LS.get('ita-gqa', 0) ? 'leve' : 'normal') : gq)); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.1; R.shadowMap.enabled = gq !== 'leve' && !(gq === 'auto' && LS.get('ita-gqa', 0) > 1); R.shadowMap.type = T.PCFSoftShadowMap;
 scene = new T.Scene(); scene.background = new T.Color('#0b1322'); scene.fog = new T.Fog('#0b1322', 1900, 4200);
 cam = new T.PerspectiveCamera(40, 1, 10, 5000 * K);
 const hemi = new T.HemisphereLight('#e4f0ff', '#2f5a35', 1.25); scene.add(hemi);
 const sun = new T.DirectionalLight('#fff6e8', 2.3); LIGHT.hemi = hemi; LIGHT.sun = sun; sun.position.set(-350, 800, 450); sun.castShadow = true;
 Object.assign(sun.shadow.camera, { left: -W / 2 - 160, right: W / 2 + 160, top: H / 2 + 200, bottom: -H / 2 - 200, near: 100, far: 3000 }); sun.shadow.mapSize.set(mob ? 1024 : 2048, mob ? 1024 : 2048); sun.shadow.bias = -.0006; scene.add(sun);
 buildStadium(SD);
 
 const white = new T.MeshLambertMaterial({ color: '#ffffff' }), nt = netTex();
 const netM = (w, h) => { const t = nt.clone(); t.needsUpdate = true; t.repeat.set(w / 7, h / 7); return new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide, depthWrite: false }); };
 for (const side of [-1, 1]) {
  const sx = side * W / 2, g = new T.Group();
  for (const z of [-GW / 2, GW / 2]) { const p = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, BAR, 10), white); p.position.set(sx, BAR / 2, z); p.castShadow = true; g.add(p); }
  const cb = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, GW + 4, 10), white); cb.rotation.x = Math.PI / 2; cb.position.set(sx, BAR, 0); cb.castShadow = true; g.add(cb);
  const bg = new T.PlaneGeometry(GW, BAR, 16, 8), back = new T.Mesh(bg, netM(GW, BAR)); back.rotation.y = Math.PI / 2; back.position.set(sx + side * GD, BAR / 2, 0); g.add(back);
  NETS.push({ m: back, side, base: Float32Array.from(bg.attributes.position.array), t: 9, z: 0, y: 20 });
  const top = new T.Mesh(new T.PlaneGeometry(GD, GW), netM(GD, GW)); top.rotation.x = -Math.PI / 2; top.position.set(sx + side * GD / 2, BAR, 0); g.add(top);
  for (const z of [-GW / 2, GW / 2]) { const sd = new T.Mesh(new T.PlaneGeometry(GD, BAR), netM(GD, BAR)); sd.position.set(sx + side * GD / 2, BAR / 2, z); g.add(sd); }
  scene.add(g);
 }
 ballM = new T.Mesh(new T.SphereGeometry(5.5, 24, 16), new T.MeshLambertMaterial({ map: ballTex() })); ballM.castShadow = true; scene.add(ballM);
 const bas = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false });
 const ring = (c) => { const g = new T.RingGeometry(17, 21.5, 40); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, bas(c)); m.renderOrder = 2; scene.add(m); return m; };
 ringM = ring('#ffe14a'); tgtM = ring('#4fb3ff'); ring2M = ring('#5cff8f'); ring2M.visible = false; /* online juntos: jogador do amigo */
 coneM = new T.Mesh(new T.ConeGeometry(5, 10, 4), bas('#ffe14a')); coneM.rotation.x = Math.PI; scene.add(coneM);
 arrowG = new T.Group(); const sg = new T.PlaneGeometry(6, 1); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, .5); arrowS = new T.Mesh(sg, bas('#ffe14a'));
 const hs = new T.Shape(); hs.moveTo(-11, 0); hs.lineTo(11, 0); hs.lineTo(0, 18); hs.closePath(); const hg = new T.ShapeGeometry(hs); hg.rotateX(Math.PI / 2); arrowH = new T.Mesh(hg, bas('#ffe14a'));
 arrowG.add(arrowS, arrowH); scene.add(arrowG);
 addEventListener('resize', resize3D); resize3D();
}
const GEO = {};
// estilo transmissão de TV: quem está com a bola, faixa do gol e vinheta do replay
const ROLEN = { gk: 'Goleiro', def: 'Zagueiro', mid: 'Meia', fwd: 'Atacante' };
function tvHud() {
 const b = S.b, o = b.o && S.ph !== 'hino' && S.ph !== 'replay' ? b.o : null, key = o ? o.team + ':' + o.d.n + ':' + (o.d.lbl || '') : '';
 if (key !== S.tvKey) {
  S.tvKey = key; const w = $('who');
  if (o) { $('whoC').style.background = S.k[o.team].c1; $('whoN').textContent = o.d.n; $('whoL').textContent = nomeD(o.d) || o.d.pos || ROLEN[o.role] || ''; $('whoT').textContent = TB[o.team ? S.op : S.me].a; w.classList.remove('hidden'); }
  else w.classList.add('hidden');
 }
 if (S.ph !== S.tvPh) {
  const was = S.tvPh; S.tvPh = S.ph;
  if (S.ph === 'goal') {
   const sc = b.last, tm = S.lastGoal, own = sc && sc.team !== tm, nm = sc && !own ? (nomeD(sc.d) || ROLEN[sc.role] || '') + ' ' + sc.d.n : own ? 'Gol contra' : '';
   $('gbT').textContent = TB[tm ? S.op : S.me].n; $('gbP').textContent = nm; $('gbM').textContent = clockTxt(); $('gbC').style.background = S.k[tm].c1;
   const g = $('gbar'); g.classList.remove('hidden', 'in'); void g.offsetWidth; g.classList.add('in'); clearTimeout(S.gbT); S.gbT = setTimeout(() => g.classList.add('hidden'), 4200);
  }
  if (S.ph === 'replay' || was === 'replay') { const wp = $('wipe'); wp.classList.remove('go'); void wp.offsetWidth; wp.classList.add('go'); clearTimeout(S.wpT); S.wpT = setTimeout(() => wp.classList.remove('go'), 800); }
 }
}
const LIGHT = { lamps: [], glows: [], standM: [], mode: '' }, NETS = [];
function glowTex() { const [c, g] = cnv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.18, 'rgba(255,245,215,.55)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c); }
function skyTex(top, mid, bot, stars) {
 const [c, g] = cnv(16, 512), gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
 if (stars) { const [c2, g2] = cnv(512, 512); g2.drawImage(c, 0, 0, 512, 512); for (let i = 0; i < 160; i++) { g2.fillStyle = `rgba(255,255,255,${rnd(.25, .9)})`; g2.fillRect(rnd(0, 512), rnd(0, 260), 1.4, 1.4); } return tex(c2); }
 return tex(c);
}
// clima da partida: escolhido pelo confronto, igual nos dois celulares do online
function lightFor(a, b) { let h = 0; for (const ch of a + '|' + b) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const r = h % 10; return r < 5 ? 'noite' : r < 8 ? 'dia' : 'tarde'; }
function setLight(mode) {
 if (!LIGHT.sun || LIGHT.mode === mode) return; LIGHT.mode = mode;
 const L = { dia: { sky: ['#5aa6e8', '#a9d3f2', '#dfe9ee'], fog: '#b9d4e4', hs: '#e4f0ff', hg: '#2f5a35', hi: 1.25, sc: '#fff6e8', si: 2.3, sp: [-350, 800, 450], lamp: .35, exp: 1.05 },
  tarde: { sky: ['#2b3f7a', '#e0875a', '#ffcf8a'], fog: '#c9906c', hs: '#ffd6b0', hg: '#3a4a2a', hi: 1.05, sc: '#ffc48a', si: 2.4, sp: [-800, 420, 260], lamp: .7, exp: 1.08 },
  chuva: { sky: ['#2e3640', '#4d5762', '#6e7984'], fog: '#5a646f', hs: '#c4ccd6', hg: '#26342a', hi: .95, sc: '#d8e0ea', si: 1.15, sp: [-200, 900, 300], lamp: .9, exp: 1.02 },
  neve: { sky: ['#8fa3b8', '#c9d4df', '#e8edf2'], fog: '#d4dce4', hs: '#eef4ff', hg: '#c4ccd4', hi: 1.25, sc: '#ffffff', si: 1.8, sp: [-350, 800, 450], lamp: .45, exp: 1.04 },
  noite: { sky: ['#02040b', '#0a1430', '#16224a'], fog: '#0a1226', hs: '#b9c8ff', hg: '#1c2f22', hi: .62, sc: '#f4f6ff', si: 2.6, sp: [120, 950, 380], lamp: 1, exp: 1.15 } }[mode];
 const proprio = SD.ceu && mode !== 'chuva' && mode !== 'noite', ceu = proprio ? SD.ceu : L.sky; scene.background = skyTex(ceu[0], ceu[1], ceu[2], mode === 'noite'); scene.fog.color.set(proprio ? SD.ceu[1] : L.fog);
 LIGHT.hemi.color.set(L.hs); LIGHT.hemi.groundColor.set(L.hg); LIGHT.hemi.intensity = L.hi;
 LIGHT.sun.color.set(L.sc); LIGHT.sun.intensity = L.si; LIGHT.sun.position.set(...L.sp);
 for (const g of LIGHT.glows) { g.visible = mode !== 'dia'; g.material.opacity = L.lamp; }
 for (const l of LIGHT.lamps) l.material.color.set(mode === 'dia' ? '#d8dde6' : '#fffbe6');
 for (const m of LIGHT.standM) m.color.set(mode === 'noite' ? '#6c7596' : mode === 'tarde' ? '#e8c8a8' : mode === 'chuva' ? '#a9b2bc' : '#ffffff');
 for (const g of LIGHT.glows) if (mode === 'chuva' || mode === 'neve') g.visible = true;
 document.body.dataset.luz = mode;
 R.toneMappingExposure = L.exp;
}
// rede estufando onde a bola entrou
function netAnim(dt) {
 const b = S.b;
 if (S.ph === 'goal' && S.netPh !== 'goal') { const sd = b.x > W / 2 ? 1 : -1, n = NETS.find(q => q.side === sd); if (n) { n.t = 0; n.z = cl(b.y - H / 2, -GW / 2 + 15, GW / 2 - 15); n.y = cl(b.h + 6, 8, BAR - 8); } }
 S.netPh = S.ph;
 for (const n of NETS) {
  if (n.t > 3) continue; n.t += dt; const pos = n.m.geometry.attributes.position, a = pos.array, amp = 16 * Math.exp(-n.t * 2.6) * Math.cos(n.t * 11);
  for (let i = 0; i < a.length; i += 3) { const lx = n.base[i], ly = n.base[i + 1], d2 = ((-lx - n.z) ** 2) / 1400 + ((ly + BAR / 2 - n.y) ** 2) / 500; a[i + 2] = n.base[i + 2] + n.side * amp * Math.exp(-d2); }
  pos.needsUpdate = true;
 }
}
function geos() {
 if (GEO.torso) return GEO; const T = THREE;
 GEO.torso = new T.CylinderGeometry(8, 6.3, 17, 20); GEO.torso.scale(1, 1, .8); GEO.shorts = new T.CylinderGeometry(6.6, 7.3, 7.5, 16); GEO.shorts.scale(1, 1, .85);
 GEO.thigh = new T.CapsuleGeometry(3, 5.2, 4, 10); GEO.shin = new T.CapsuleGeometry(2.45, 5.6, 4, 10);
 GEO.boot = new T.CapsuleGeometry(2.2, 4.2, 4, 8); GEO.boot.rotateX(Math.PI / 2); GEO.sole = new T.BoxGeometry(4.2, 1, 8);
 GEO.sleeve = new T.CapsuleGeometry(2.6, 3.4, 4, 10); GEO.upper = new T.CapsuleGeometry(2, 2.4, 4, 8); GEO.fore = new T.CapsuleGeometry(1.8, 4.6, 4, 8); GEO.hand = new T.SphereGeometry(2, 10, 8);
 GEO.head = new T.SphereGeometry(6, 20, 16); GEO.head.scale(.92, 1.06, 1); GEO.neck = new T.CylinderGeometry(2.4, 2.7, 3.4, 10); GEO.collar = new T.TorusGeometry(3.3, .9, 6, 16); GEO.collar.rotateX(Math.PI / 2);
 GEO.ear = new T.SphereGeometry(1.3, 8, 6); GEO.nose = new T.SphereGeometry(1, 8, 6);
 GEO.hair = new T.SphereGeometry(6.35, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.05); GEO.buzz = new T.SphereGeometry(6.12, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.3);
 GEO.curl = new T.SphereGeometry(2.3, 8, 6); GEO.bun = new T.SphereGeometry(2.6, 10, 8); GEO.band = new T.TorusGeometry(6.1, .7, 6, 20); GEO.band.rotateX(Math.PI / 2);
 GEO.olho = new T.SphereGeometry(.85, 8, 6); GEO.sobr = new T.BoxGeometry(2.2, .55, .5); GEO.boca = new T.BoxGeometry(2.6, .6, .6);
 GEO.moic = new T.BoxGeometry(1.8, 4.2, 9); GEO.afro = new T.SphereGeometry(8.6, 18, 12); GEO.longo = new T.BoxGeometry(10.5, 9, 3);
 GEO.barba = new T.SphereGeometry(6.15, 18, 10, 0, Math.PI * 2, Math.PI / 1.85, Math.PI / 2.4);
 GEO.calf = new T.SphereGeometry(2.6, 12, 10); GEO.calf.scale(1, 1.9, 1); GEO.delt = new T.SphereGeometry(3, 12, 10); GEO.delt.scale(1, .8, 1); GEO.trap = new T.CylinderGeometry(3.2, 7.4, 2.6, 18); GEO.trap.scale(1, 1, .7);
 GEO.card = new T.PlaneGeometry(5, 7); GEO.arm = new T.CylinderGeometry(2.95, 2.95, 2, 14, 1, true);
 return GEO;
}
// estilo Tubarão (desenhado pelo craque da casa): borda clara, moldura branca, painel escuro e um tubarão no peito
function tubSilh(g, x, y, s, flip) {
 g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.strokeStyle = '#0b1b3a'; g.lineWidth = 2.2; g.lineJoin = 'round';
 g.fillStyle = '#8b9aab'; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-4, -8, 10, -3); g.lineTo(14, 0); g.quadraticCurveTo(4, 6, -10, 3); g.lineTo(-18, 7); g.lineTo(-16, 0); g.lineTo(-19, -7); g.closePath(); g.stroke(); g.fill();
 g.beginPath(); g.moveTo(-2, -5); g.lineTo(3, -13); g.lineTo(5, -4); g.closePath(); g.stroke(); g.fill(); g.beginPath(); g.moveTo(1, 3); g.lineTo(-3, 8); g.lineTo(5, 3); g.closePath(); g.stroke(); g.fill();
 g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-10, 2); g.quadraticCurveTo(2, 6, 13, 0); g.quadraticCurveTo(4, 2, -10, 2); g.fill();
 g.fillStyle = '#111'; g.beginPath(); g.arc(8, -2, 1.1, 0, 7); g.fill(); g.restore();
}
const MOLD = () => opt.cam !== 'cl';
const MOLK = () => ({ s: { t: 1.7, br: .3, ac: 1.5 }, r: { t: .8, br: 1.2, ac: .85 } }[opt.mol] || { t: 1, br: 1, ac: 1 }); // camisas no estilo moldura (o padrão) ou clássicas
// escudo genérico do time no peito: formato, cores e desenho escolhidos (nunca o escudo oficial)
function escDraw(g, x, y, s, e) {
 g.save(); g.translate(x, y); g.scale(s, s);
 const path = () => { g.beginPath(); if (e.fm === 'r') g.arc(0, 0, 11, 0, 7); else if (e.fm === 'q') g.rect(-10, -11, 20, 22); else { g.moveTo(-10, -11); g.lineTo(10, -11); g.lineTo(10, 1); g.quadraticCurveTo(9, 9, 0, 13); g.quadraticCurveTo(-9, 9, -10, 1); g.closePath(); } };
 path(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#0b1b3a'; g.stroke();
 g.save(); g.scale(.78, .78); path(); g.clip(); g.fillStyle = e.c1; g.fillRect(-14, -14, 28, 28); g.fillStyle = e.c2; if (e.p === 'v' || e.p === 'v3') { for (let i = -12; i < 14; i += 8) g.fillRect(i, -14, 4, 28); } else g.fillRect(-14, -14, 28, 8); g.restore();
 g.textAlign = 'center'; g.textBaseline = 'middle';
 if (e.ic) { g.font = '13px "Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(e.ic, 0, 1.5); }
 else { const a = String(e.a || '').slice(0, 3); g.font = '900 7px Nunito,Arial Black,Arial'; g.lineWidth = 2; g.strokeStyle = lum(e.c1) > .55 ? '#ffffff' : '#0b1b3a'; g.fillStyle = lum(e.c1) > .55 ? '#0b1b3a' : '#ffffff'; g.strokeText(a, 0, 2); g.fillText(a, 0, 2); }
 g.restore();
}
function moldura(g, c1, c2) {
 g.fillStyle = c2; g.fillRect(0, 0, 256, 128);
 for (const cx of [0, 128, 256]) { g.fillStyle = '#ffffff'; g.fillRect(cx - 46, 10, 92, 112); g.fillStyle = c1; g.fillRect(cx - 35, 28, 70, 86); }
 g.fillStyle = '#ffffff'; g.fillRect(0, 10, 256, 14); // faixa branca no peito, de ombro a ombro
 g.fillStyle = c2; g.fillRect(0, 0, 256, 6);
}
function tubarao(g, c1, c2) {
 moldura(g, c1, c2); tubSilh(g, 128 - 25, 18, 1.1, true); // tubarão no peito, do lado do coração
}
function shirtTex(c1, c2, pat, numCol, n, esc) {
 const [c, g] = cnv(256, 128);
 g.fillStyle = c1; g.fillRect(0, 0, 256, 128);
 if (esc && MOLD() && pat !== 'tub') { moldura(g, c1, c2); escDraw(g, 128 - 30, 30, 1.25, esc); } // escudo no peito, do lado do coração
 else switch (pat) {
  case 'v': g.fillStyle = c2; for (let x = 0; x < 256; x += 32) g.fillRect(x + 16, 0, 16, 128); break;
  case 'h': g.fillStyle = c2; for (let y = 0; y < 128; y += 26) g.fillRect(0, y + 13, 256, 13); break;
  case 'v3': for (let x = 0; x < 256; x += 36) { g.fillStyle = c2; g.fillRect(x + 12, 0, 12, 128); g.fillStyle = '#fff'; g.fillRect(x + 24, 0, 5, 128); } break;
  case 'd': g.strokeStyle = c2; g.lineWidth = 24; g.beginPath(); g.moveTo(-20, 0); g.lineTo(60, 128); g.moveTo(236, 0); g.lineTo(316, 128); g.stroke(); break;
  case 'b': g.fillStyle = c2; g.fillRect(0, 36, 256, 22); break;
  case 'q': g.fillStyle = c2; for (let x = 0; x < 256; x += 32) for (let y = 0; y < 128; y += 32) if ((x + y) / 32 % 2) g.fillRect(x, y, 32, 32); break;
  case 'x': break;
  case 'tub': tubarao(g, c1, c2); break;
  default: g.fillStyle = c2; g.fillRect(0, 0, 256, 10);
 }
 if (n !== '') {
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = lum(numCol) > .5 ? 'rgba(0,0,0,.7)' : 'rgba(255,255,255,.8)';
  g.font = '900 62px Nunito,Arial Black,Arial'; g.lineWidth = 7; g.strokeText(n, 128, 70); g.fillStyle = numCol; g.fillText(n, 128, 70);
  g.font = '900 28px Nunito,Arial Black,Arial'; g.lineWidth = 5; for (const x of [0, 256]) { g.strokeText(n, x, 48); g.fillText(n, x, 48); } // número da frente (atravessa a emenda)
 }
 return tex(c);
}
function labelSprite(txt) { const [c, g] = cnv(256, 64); let fs = 36; g.font = '900 36px Nunito,Arial'; while (g.measureText(txt).width > 236 && fs > 15) { fs -= 2; g.font = `900 ${fs}px Nunito,Arial`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(txt, 128, 34); g.fillStyle = '#fff'; g.fillText(txt, 128, 34); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), depthWrite: false })); s.scale.set(64, 16, 1); return s; }
function faceSprite(img, skin) { const [c, g] = cnv(128, 128); g.beginPath(); g.arc(64, 64, 60, 0, 7); g.closePath(); g.fillStyle = skin; g.fill(); g.save(); g.clip(); g.drawImage(img, 4, 4, 120, 120); g.restore(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c) })); s.scale.set(21, 21, 1); return s; }
const loadImg = src => new Promise(r => { if (!src) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
function disposeTree(o) { o.traverse(m => { if (m.material) { const ms = Array.isArray(m.material) ? m.material : [m.material]; ms.forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); } }); }
// boneco genérico: usado por jogadores e árbitro (quadril, joelho, ombro, cotovelo articulados)
const BOOTS = ['#ff3b6b', '#2fd0ff', '#c6ff3a', '#ff9a1f', '#ffffff', '#111111', '#b46bff', '#ffe14a'];
function mkBody(o) {
 /* proporções mais realistas: pernas mais longas (o corpo sobe um pouco) e cabeça menor */
 const T = THREE, G = geos(), g = new T.Group(), rz = new T.Group(), body = new T.Group(); g.add(rz); rz.add(body); rz.position.y = 3.3;
 const L = c => new T.MeshPhongMaterial({ color: c, shininess: 7, specular: '#1c1c1c' }), skin = new T.MeshPhongMaterial({ color: o.skin, shininess: 22, specular: '#383028' }), add = (geo, mat, x, y, z, par, sh = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; (par || body).add(m); return m; };
 const seed = (parseInt(o.seed, 10) || 0) * 7 + (o.hair || '').length, LK = o.look, hs = LK ? LK.cab : o.hs != null ? o.hs : seed % 5;
 const kitM = new T.MeshPhongMaterial({ map: o.tex, shininess: 9, specular: '#202020' }); add(G.torso, kitM, 0, 31, 0).scale.set(1.07, 1.03, 1.04); add(G.trap, kitM, 0, 39.6, 0, null, false); for (const sd of [-1, 1]) add(G.delt, kitM, sd * 8, 38.2, 0, null, false); add(G.shorts, L(o.shorts), 0, 21.5, 0);
 add(G.neck, skin, 0, 41.2, 0, null, false).scale.set(.9, 1.2, .9); add(G.collar, L(o.collar || o.sleeve), 0, 39.4, 0, null, false);
 const legs = [], arms = [], sock = L(o.sock), boot = new T.MeshPhongMaterial({ color: o.boot || BOOTS[seed % BOOTS.length], shininess: 70, specular: '#777777' }), sole = L('#e8e8e8'), sleeve = L(o.sleeve), shortM = L(o.shorts);
 for (const sd of [-1, 1]) {
  const lp = new T.Group(); lp.position.set(sd * 3.5, 19.5, 0); lp.scale.set(.96, 1.17, .96); body.add(lp);
  add(G.thigh, shortM, 0, -1.2, 0, lp, false); add(G.thigh, skin, 0, -5, 0, lp);
  const kn = new T.Group(); kn.position.y = -9.2; lp.add(kn); lp.knee = kn;
  add(G.shin, sock, 0, -4.6, 0, kn); add(G.calf, sock, 0, -3.2, -.9, kn, false); add(G.boot, boot, 0, -9, 1.6, kn); add(G.sole, sole, 0, -10.1, 1.6, kn, false);
  legs.push(lp);
  const ap = new T.Group(); ap.position.set(sd * 9, 37.6, 0); ap.rotation.z = sd * .16; body.add(ap);
  add(G.sleeve, sleeve, 0, -2.2, 0, ap); add(G.upper, skin, 0, -5.6, 0, ap, false);
  if (o.cap && sd < 0) add(G.arm, new T.MeshLambertMaterial({ color: o.capC || '#ffd400', side: T.DoubleSide }), 0, -3.3, 0, ap, false); // faixa de capitão
  const el = new T.Group(); el.position.y = -7.4; ap.add(el); ap.elbow = el;
  add(G.fore, skin, 0, -3.6, 0, el); ap.hand = add(G.hand, o.glove ? L(o.glove) : skin, 0, -7.4, 0, el, false); if (!o.glove) ap.hand.scale.set(.78, .95, .7);
  arms.push(ap);
 }
 if (o.img) { const f = faceSprite(o.img, o.skin); f.position.y = 48.5; body.add(f); }
 else {
  const hd = new T.Group(); hd.position.y = 46; hd.scale.setScalar(.72); body.add(hd); add(G.head, skin, 0, 0, 0, hd);
  for (const sd of [-1, 1]) add(G.ear, skin, sd * 5.5, -.4, -.3, hd, false);
  add(G.nose, skin, 0, -.9, 5.6, hd, false);
  const hm = L(o.hair);
  if (hs === 0 || hs === 'curto') add(G.hair, hm, 0, .5, -.5, hd, false);
  else if (hs === 1 || hs === 'raspado') add(G.buzz, hm, 0, .5, -.3, hd, false);
  else if (hs === 'careca') {}
  else if (hs === 'moicano') { add(G.buzz, hm, 0, .3, -.3, hd, false).scale.set(.98, .9, .98); const mo = add(G.moic, hm, 0, 5.2, -.6, hd, false); }
  else if (hs === 'black') { add(G.afro, hm, 0, 3, -3.4, hd, false).scale.set(1, .95, .85); }
  else if (hs === 'longo') { add(G.hair, hm, 0, .5, -.5, hd, false); add(G.longo, hm, 0, -3.5, -4.2, hd, false); }
  else if (hs === 'topete') { add(G.hair, hm, 0, .5, -.5, hd, false); add(G.bun, hm, -1.2, 5.6, 3.4, hd, false).scale.set(1.5, .9, 1.2); }
  else if (hs === 2 || hs === 'cacheado') { add(G.buzz, hm, 0, .4, -.3, hd, false); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; add(G.curl, hm, Math.cos(a) * 3.2, 5.3, Math.sin(a) * 3.2 - .5, hd, false); } add(G.curl, hm, 0, 6.4, -.4, hd, false); }
  else if (hs === 3 || hs === 'coque') { add(G.hair, hm, 0, .6, -.6, hd, false); add(G.bun, hm, 0, 2.5, -6.4, hd, false); }
  else { add(G.hair, hm, 0, .5, -.5, hd, false); add(G.band, L(o.sleeve), 0, 2.2, 0, hd, false); }
  if (LK) { // rosto: olhos, boca e barba
   const esc0 = L('#1a1410'), bco = L('#ffffff'), bc = L(LK.cab === 'careca' ? '#3b2414' : o.hair);
   for (const sd of [-1, 1]) {
    if (LK.olho === 'grande') { add(G.olho, bco, sd * 2.2, .9, 5.15, hd, false).scale.setScalar(1.25); add(G.olho, esc0, sd * 2.2, .85, 5.75, hd, false).scale.setScalar(.7); }
    else { const e = add(G.olho, esc0, sd * 2.2, .8, 5.45, hd, false); if (LK.olho === 'feliz') e.scale.set(1.1, .35, .8); }
    const sb = add(G.sobr, bc, sd * 2.3, 2.5, 5.35, hd, false); sb.rotation.z = LK.olho === 'bravo' ? sd * .35 : sd * -.08;
   }
   const bo = add(LK.boca === 'o' ? G.olho : G.boca, L('#7a2a2a'), 0, -2.9, 5.2, hd, false); if (LK.boca === 'sorriso' || LK.boca === 'dentes') bo.scale.set(1.25, 1.4, 1); if (LK.boca === 'o') bo.scale.setScalar(.9);
   if (LK.barba === 'cheia') add(G.barba, bc, 0, -1.3, .4, hd, false);
   if (LK.barba === 'cavanhaque') add(G.bun, bc, 0, -5.4, 3.9, hd, false).scale.set(.7, .7, .6);
   if (LK.barba === 'bigode' || LK.barba === 'cheia') add(G.boca, bc, 0, -1.9, 5.45, hd, false).scale.set(1.5, 1.3, 1);
  }
  body.head = hd;
 }
 let corpo = null;
 if (!o.img && !o.boneco && corpoPrep()) { body.traverse(x => { if (x.isMesh) x.visible = false; }); corpo = mkCorpo(o, body); }
 if (o.lbl) { const l = labelSprite(o.lbl); l.position.y = o.img ? 69 : 63; body.add(l); }
 const res = { g, body, legs, arms, corpo }; if (corpo) corpo.m = res; return res;
}
function playerMesh(p) {
 const k = S.k[p.team], d = p.d, gk = p.role === 'gk';
 return mkBody({ tex: gk ? shirtTex(k.gk, '#111', 's', '#111111', d.n, k.esc) : shirtTex(k.c1, k.c2, k.p, k.t, d.n, k.esc), shorts: gk ? '#151515' : k.sh, sock: gk ? '#151515' : k.c1, sleeve: gk ? k.gk : kitMold(k) ? k.c2 : k.c1, collar: gk ? '#111' : (cdist(k.c2, k.c1) > 60 ? k.c2 : '#ffffff'), glove: gk ? '#f4f4f4' : null, boot: d.boot || undefined, skin: d.skin, alt: altura(d), hair: d.hair, look: d.look, lbl: d.lbl, seed: d.n, cap: d.cap, capC: capCor(k.c1) });
}
// altura de cada jogador (1,70 m a 1,95 m): sempre a mesma para o mesmo jogador; goleiros e zagueiros tendem a ser mais altos
function altura(d) { if (d.look && d.look.alt) return cl(d.look.alt / 181, .92, 1.12); let h = 7; for (const ch of String(d.nome || '') + '#' + d.n + (d.pos || '')) h = Math.imul(h ^ ch.charCodeAt(0), 0x5bd1e995) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2d) >>> 0; h = (h ^ h >>> 13) >>> 0; const r = h / 4294967296, ps = String(d.pos || ''), b = d.role === 'gk' ? .05 : /^ZAG|Zagueiro/.test(ps) ? .03 : /^(PE|PD|MEI)$|Ponta|Meia/.test(ps) ? -.015 : 0; return cl(.94 + r * .11 + b, .94, 1.08); }
const capCor = c1 => cdist(c1, '#ffd400') < 140 ? '#1d4dff' : '#ffd400';
function buildPlayers() {
 if (FLAGM) S.k.forEach((k, t) => { FLAGM[t][0].color.set(k.c1); FLAGM[t][1].color.set(cdist(k.c2, k.c1) > 60 ? k.c2 : '#ffffff'); });
 const T = THREE;
 if (pRoot) { scene.remove(pRoot); disposeTree(pRoot); }
 useStadium(S.est); pRoot = new T.Group(); scene.add(pRoot); climaSorteia(); setLight(climaLuz()); wxBuild(S.clima === 'chuva' || S.clima === 'neve' ? S.clima : null); climaExtra(); vozPreload(); for (const n of NETS) n.t = 9;
 for (const p of S.P) { p.m = playerMesh(p); pRoot.add(p.m.g); }
 refM = mkBody({ tex: shirtTex('#f2e600', '#111', 'b', '#111', ''), shorts: '#111', sock: '#111', sleeve: '#f2e600', collar: '#111', boot: '#111', skin: '#c68642', hair: '#111', hs: 1 });
 const card = new T.Mesh(geos().card, new T.MeshBasicMaterial({ color: '#ffd400', side: T.DoubleSide })); card.position.set(0, -15, 2); refM.arms[1].add(card); refM.card = card;
 pRoot.add(refM.g);
 // bandeirinhas: um em cada metade, cada um num lado do campo, com a bandeira na mão
 S.lns = null; LNS = [0, 1].map(i => {
  const m = mkBody({ tex: shirtTex('#f2e600', '#111', 'b', '#111', ''), shorts: '#111', sock: '#111', sleeve: '#f2e600', collar: '#111', boot: '#111', skin: i ? '#8d5524' : '#e0ac69', hair: '#111', hs: i ? 1 : 0 });
  const f = new T.Group(); f.position.y = -7.6; m.arms[1].elbow.add(f);
  const pole = new T.Mesh(new T.CylinderGeometry(.4, .4, 17, 6), new T.MeshLambertMaterial({ color: '#333' })); pole.position.set(0, -6.5, 1.5); f.add(pole);
  const fl = new T.Mesh(new T.PlaneGeometry(11, 8.5), new T.MeshLambertMaterial({ map: flagTex(), side: T.DoubleSide })); fl.position.set(5.6, -10.5, 1.5); f.add(fl);
  pRoot.add(m.g); return m;
 });
}
let LNS = null;
function flagTex() { const [c, g] = cnv(64, 52); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#ff2a1a' : '#ffe500'; g.fillRect(x * 16, y * 13, 16, 13); } return new THREE.CanvasTexture(c); }
function lnSync(dt) {
 if (!LNS) return; if (S.lnF) S.lnF.t -= dt;
 if (!S.lns) S.lns = [{ x: W * .75, y: -24, vx: 0, vy: 0, dir: 0, ph: 0 }, { x: W * .25, y: H + 24, vx: 0, vy: 0, dir: 0, ph: 0 }];
 S.lns.forEach((l, i) => {
  const so = S.ph === 'soW' || S.ph === 'sok' || (S.sp && S.sp.type === 'pen'), tx = so ? (i ? 30 : W - 30) : i === 0 ? cl(offLine(0), W / 2 + 20, W - 25) : cl(offLine(1), 25, W / 2 - 20);
  const v = cl((tx - l.x) * 3, -240, 240); l.vx = v; l.x += v * dt; const up = S.lnF && S.lnF.i === i && S.lnF.t > 0;
  l.dir = Math.abs(v) > 25 && !up ? (v > 0 ? 0 : Math.PI) : (i ? -Math.PI / 2 : Math.PI / 2);
  const m = LNS[i]; animBody(m, l.x, l.y, l.dir, Math.abs(v), dt, l);
  if (up) { m.arms[1].rotation.x = -2.95; m.arms[1].rotation.z = 0; m.arms[1].elbow.rotation.x = 0; }
 });
}
/* qualidade dos gráficos: Leve / Normal / Bonito; no Automático o jogo mede a fluidez e alivia sozinho */
const GQ = { mob: false, n: 0, t: 0 };
function gqPR(q) { const d = devicePixelRatio || 1; return q === 'leve' ? 1 : q === 'bonito' ? Math.min(GQ.mob ? 1.75 : 2, d) : Math.min(GQ.mob ? 1.4 : 1.75, d); }
function gqSombra(on) { if (R.shadowMap.enabled === on) return; R.shadowMap.enabled = on; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); }
function gqTick(dt) {
 if ((opt.gq || 'auto') !== 'auto' || !S || S.ph !== 'play' || paused || document.hidden) { GQ.n = GQ.t = 0; return; }
 GQ.n++; GQ.t += dt; if (GQ.t < 5) return; const fps = GQ.n / GQ.t; GQ.n = GQ.t = 0; const nv = LS.get('ita-gqa', 0);
 GQ.ruim = fps < 32 ? (GQ.ruim || 0) + 1 : 0; /* só alivia se ficar lento 10 s seguidos */
 if (GQ.ruim >= 2 && nv < 2) { GQ.ruim = 0; const k = nv + 1; LS.set('ita-gqa', k); if (k === 1) { R.setPixelRatio(1); resize3D(); } else gqSombra(false); }
}
function resize3D() { if (!R) return; const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const o = $('ov'), d = Math.min(2, devicePixelRatio || 1); o.width = w * d; o.height = h * d; }
// pênalti visto de trás do batedor
function penCam() {
 if (ctlOpt().pen !== 'frontal' || !S.penC) return null;
 const on = (S.ph === 'sp' && S.sp && S.sp.type === 'pen') || S.ph === 'sok' || (S.ph === 'soW' && S.so && S.so.g[0].length + S.so.g[1].length > 0) || S.penT > 0;
 if (!on) return null; const { bx, by, gx } = S.penC, u = Math.sign(gx - bx) || 1;
 return { x: bx - W / 2 - u * 380, y: 150, z: by - H / 2 + 55, lx: gx - W / 2 + u * 10, lz: 0 };
}
function camTarget() {
 if (S.ph === 'replay') return camReplay();
 if (S.ph === 'hino' && camHino) return camHino();
 if (S.ckCam && ((S.ph === 'sp' && S.sp && S.sp.type === 'ck') || (S.cab && S.cab.team === 0))) { const K = S.ckCam; return { x: K.x - W / 2 - K.s * 430, y: 290, z: K.y - H / 2, lx: K.x - W / 2 + K.s * 60, lz: K.y - H / 2 }; }
 if (S.ph === 'ht' && S.vest && !VF()) { let x = 0, n = 0; for (const p of S.P) if (!p.htOut) { x += p.x; n++; } x = (n ? x / n : W / 2) - W / 2; const u = cl((9 - S.pt) / 4, 0, 1); return { x: x * .6, y: 300 + 160 * u, z: 520 - 60 * u, lx: x * .6, lz: -120 - 140 * u }; }
 if (S.ph === 'volta') { let x = 0, y = 0; for (const p of S.P) { x += p.x; y += p.y; } x = x / S.P.length - W / 2; y = Math.min(y / S.P.length, H / 2) - H / 2; return { x, y: 300, z: y + 420, lx: x, lz: y - 40 }; }
 if (S.ph === 'end' && S.soFim && S.penC) { const u = Math.sign(S.penC.gx - S.penC.bx) || 1, cx = S.penC.bx - u * 110 - W / 2; return { x: cx, y: 175, z: 560, lx: cx, lz: -20 }; }
 const pc = penCam(); if (pc) return pc;
 if (S.camCraque && (S.ph === 'play' || S.ph === 'ko')) { const p = S.P.find(q => q.d && q.d.cj); if (p) { const px = p.x - W / 2, pz = p.y - H / 2, bx = S.b.x - W / 2, bz = S.b.y - H / 2; return { x: px * .7 + bx * .3, y: 175, z: pz * .7 + bz * .3 + 330, lx: px * .55 + bx * .45, lz: pz * .55 + bz * .45 - 20 }; } }
 if (S.fkC && ((S.ph === 'sp' && S.sp && S.sp.dir) || S.fkT > 0)) { const { bx, by, gx } = S.fkC, u = Math.sign(gx - bx) || 1; return { x: bx - W / 2 - u * 330, y: 165, z: by - H / 2 + (H / 2 - by) * .25, lx: gx - W / 2, lz: (H / 2 - by) * .1 }; }
 const b = S.b, asp = innerWidth / innerHeight, cm = ctlOpt().cam, tv = cm === 'tv' || cm === 'tvlonge', k = cl(1.95 / asp, .8, 1.7) * ({ perto: .84, normal: 1.05, alta: 1.3, tvlonge: 1.4, longe: 1.65 }[cm] || 1), bx = b.x - W / 2, bz = b.y - H / 2, gl = S.ph === 'goal', near = gl || (S.ph === 'sp' && S.sp && S.sp.type === 'pen');
 // câmera TV: mais baixa e mais longe, como transmissão
 const vo = b.o && S.ph === 'play' ? b.o : null, ld = vo ? cl(vo.vx * .28, -90, 90) : 0, zo = 1 + (vo ? cl((hyp(vo.vx, vo.vy) - 150) / 150, 0, 1) * .07 : 0);
 const mg = k > 1.5 ? 230 : tv ? 170 : 130, x = cl(bx * .92 + ld, -W / 2 + mg, W / 2 - mg), y = (tv ? (near ? 150 : 178) * k : (near ? 200 : 290) * k) * zo, dz = (tv ? (near ? 400 : 525) * k : (near ? 320 : 420) * k) * zo;
 // o convidado (time 1) vê do outro lado do campo, atacando para a direita da tela
 const lo = tv ? 45 : 10; return VF() ? { x, y, z: bz * .35 - dz, lx: x, lz: bz * .62 + lo } : { x, y, z: bz * .35 + dz, lx: x, lz: bz * .62 - lo };
}

/* ================= festa da torcida: telão, fogos e sinalizadores ================= */
const TEL = { ate: 0, nome: '', pisca: 0 };
function telaoDesenha() {
 const T0 = SG && SG.userData.telao; if (!T0) return; const g = T0.g, now = performance.now(); g.fillStyle = '#05070c'; g.fillRect(0, 0, 512, 256);
 g.textAlign = 'center'; g.textBaseline = 'middle';
 if (TEL.ate > now) { const on = Math.floor(now / 260) % 2; g.fillStyle = on ? '#ffd23f' : '#ff4d6d'; g.fillRect(0, 0, 512, 256); g.fillStyle = on ? '#111' : '#fff'; g.font = '900 104px Nunito,Arial'; g.fillText('GOOOL!', 256, 108); g.font = '900 40px Nunito,Arial'; g.fillText(TEL.nome.slice(0, 20), 256, 200); }
 else if (S && S.k && TB[S.me] && TB[S.op]) {
  for (const [i, x] of [[0, 0], [1, 256]]) { g.fillStyle = S.k[i].c1; g.fillRect(x, 0, 256, 70); g.fillStyle = cdist(S.k[i].c1, '#ffffff') < 160 ? '#111' : '#fff'; g.font = '900 46px Nunito,Arial'; g.fillText(TB[i ? S.op : S.me].a, x + 128, 38); }
  g.fillStyle = '#fff'; g.font = '900 120px Nunito,Arial'; g.fillText(`${S.score[0]} x ${S.score[1]}`, 256, 160); g.fillStyle = '#ffd23f'; g.font = '800 26px Nunito,Arial'; g.fillText(S.ph === 'hino' ? 'BEM-VINDOS AO ' + SD.n.toUpperCase().slice(0, 18) : 'ITA FC27', 256, 232);
 } else { g.fillStyle = '#ffd23f'; g.font = '900 80px Nunito,Arial'; g.fillText('ITA FC27', 256, 128); }
 T0.t.needsUpdate = true;
}
function telaoGol(nome) { TEL.ate = performance.now() + 4800; TEL.nome = nome || ''; telaoDesenha(); }
let FOGOS = null;
function fogosCeu(n, cores) {
 const T = THREE; if (!scene) return;
 if (!FOGOS) { const N = 1600, geo = new T.BufferGeometry(), pos = new Float32Array(N * 3).fill(-9999), col = new Float32Array(N * 3); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Points(geo, new T.PointsMaterial({ size: 11, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.frustumCulled = false; scene.add(m);
  FOGOS = { m, geo, pos, col, v: new Float32Array(N * 3), vida: new Float32Array(N), c0: new Float32Array(N * 3), k: 0, N, q: [] }; }
 if (FOGOS.m.parent !== scene) scene.add(FOGOS.m);
 const now = performance.now(); for (let i = 0; i < n; i++) FOGOS.q.push([now + i * rnd(240, 430), cores]); FOGOS.q.sort((a, b) => a[0] - b[0]);
}
function fogosTick(dt) {
 const F = FOGOS; if (!F) return; const now = performance.now(), c = new THREE.Color();
 while (F.q.length && F.q[0][0] <= now) { const [, cores] = F.q.shift(), lado = Math.random(), cx = lado < .6 ? rnd(-W / 2, W / 2) : (lado < .8 ? -1 : 1) * rnd(W / 2 + 150, W / 2 + 450), cy = rnd(560, 860), cz = lado < .6 ? -rnd(H / 2 + 260, H / 2 + 520) : rnd(-H / 2, H / 4);
  const cor = cores && Math.random() < .7 ? cores[Math.random() * cores.length | 0] : ['#ffd23f', '#ff4d6d', '#2f8cff', '#3ccf5a', '#ffffff', '#b07cff', '#ff8a00'][Math.random() * 7 | 0]; c.set(cor);
  for (let j = 0; j < 80; j++) { const i = F.k++ % F.N, q = i * 3, th = Math.random() * Math.PI * 2, ph = Math.acos(rnd(-1, 1)), sp = rnd(170, 250); F.pos[q] = cx; F.pos[q + 1] = cy; F.pos[q + 2] = cz; F.v[q] = Math.sin(ph) * Math.cos(th) * sp; F.v[q + 1] = Math.cos(ph) * sp; F.v[q + 2] = Math.sin(ph) * Math.sin(th) * sp; F.vida[i] = rnd(1.3, 1.9); F.c0[q] = c.r; F.c0[q + 1] = c.g; F.c0[q + 2] = c.b; }
  if (AC && !muted) { const t = AC.currentTime + .25; try { batida(t, 'bumbo', .22); noise(1, 3800, .6, .05, 'highpass', .05); } catch (e) {} } }
 let vivo = false; const k = Math.exp(-1.1 * dt);
 for (let i = 0; i < F.N; i++) { if (F.vida[i] <= 0) continue; vivo = true; const q = i * 3; F.vida[i] -= dt; F.v[q] *= k; F.v[q + 1] = F.v[q + 1] * k - 95 * dt; F.v[q + 2] *= k; F.pos[q] += F.v[q] * dt; F.pos[q + 1] += F.v[q + 1] * dt; F.pos[q + 2] += F.v[q + 2] * dt;
  const a = Math.max(0, Math.min(1, F.vida[i] / 1.2)) * (.75 + Math.random() * .25); F.col[q] = F.c0[q] * a; F.col[q + 1] = F.c0[q + 1] * a; F.col[q + 2] = F.c0[q + 2] * a; if (F.vida[i] <= 0) F.pos[q + 1] = -9999; }
 if (vivo || F.q.length) { F.geo.attributes.position.needsUpdate = true; F.geo.attributes.color.needsUpdate = true; }
}
let FUMO = null;
function sinalizadores(cores, n) {
 const T = THREE; if (!scene || !SD) return;
 if (!FUMO) { const [c, g] = cnv(128, 128), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.55, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const mt = tex(c), L = []; for (let i = 0; i < 90; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: mt, transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; scene.add(sp); L.push({ sp, vida: 0 }); }
  const fl = []; for (let i = 0; i < 24; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: '#ff3b2f', transparent: true, blending: T.AdditiveBlending, depthWrite: false })); sp.visible = false; scene.add(sp); fl.push({ sp, vida: 0 }); }
  FUMO = { L, fl, k: 0, kf: 0 }; }
 const ang = SD.ang, ht = SD.ht, d0 = H / 2 + 90 + SD.dd;
 for (let i = 0; i < (n || 14); i++) { const u = rnd(.25, .85), x = rnd(-W / 2 - 80, W / 2 + 80), y = 8 + Math.cos(ang) * ht * u, z = -d0 - Math.sin(ang) * ht * u, cor = cores[i % cores.length];
  for (let j = 0; j < 5; j++) { const f = FUMO.L[FUMO.k++ % FUMO.L.length]; if (f.sp.parent !== scene) scene.add(f.sp); f.sp.position.set(x + rnd(-15, 15), y + j * 6, z + rnd(-10, 10)); f.sp.material.color.set(cor); f.sp.scale.setScalar(40); f.sp.visible = true; f.vida = 6.5 + j * .6 + rnd(0, 1); f.vy = rnd(22, 38); f.cr = rnd(45, 70); f.t0 = j * .35; }
  const fl = FUMO.fl[FUMO.kf++ % FUMO.fl.length]; if (fl.sp.parent !== scene) scene.add(fl.sp); fl.sp.position.set(x, y + 4, z + 4); fl.sp.scale.setScalar(70); fl.sp.visible = true; fl.vida = 3.6; }
}
function fumoTick(dt, now) {
 if (!FUMO) return;
 for (const f of FUMO.L) { if (f.vida <= 0) continue; f.vida -= dt; if (f.t0 > 0) { f.t0 -= dt; continue; } f.sp.position.y += f.vy * dt; f.sp.position.x += 14 * dt; f.sp.scale.setScalar(f.sp.scale.x + f.cr * dt); f.sp.material.opacity = Math.min(.72, f.vida / 3.5) * .85; if (f.vida <= 0) f.sp.visible = false; }
 for (const f of FUMO.fl) { if (f.vida <= 0) continue; f.vida -= dt; f.sp.material.opacity = Math.min(1, f.vida) * (.7 + Math.random() * .3); f.sp.scale.setScalar(60 + Math.random() * 25); if (f.vida <= 0) f.sp.visible = false; }
}
const coresKit = k => [k.c1, cdist(k.c2, k.c1) > 60 ? k.c2 : '#ffffff'];
/* ================= festa do campeão: pódio, medalhas e taça ================= */
let CER = null;
function cerRoster(id) {
 if (S && (id === S.me || id === S.op)) { const t = id === S.me ? 0 : 1; return [...S.P.filter(p => p.team === t).map(p => p.d), ...S.bench[t]]; }
 return applyElen(TB[id], mkRoster(TB[id]));
}
function cerBody(id, d) {
 const k = S && id === S.me ? S.k[0] : S && id === S.op ? S.k[1] : kitFor(id);
 if (d.role === 'gk' && k.gk) return mkBody({ tex: shirtTex(k.gk, '#111', 's', '#111111', d.n, k.esc), shorts: '#151515', sock: '#151515', sleeve: k.gk, collar: '#111', skin: d.skin, alt: altura(d), hair: d.hair, look: d.look, lbl: d.lbl, seed: d.n, cap: d.cap, capC: capCor(k.gk) });
 return mkBody({ tex: shirtTex(k.c1, k.c2, k.p, k.t, d.n, k.esc), shorts: k.sh, sock: k.c1, sleeve: kitMold(k) ? k.c2 : k.c1, collar: cdist(k.c2, k.c1) > 60 ? k.c2 : '#ffffff', boot: d.boot || undefined, skin: d.skin, alt: altura(d), hair: d.hair, look: d.look, lbl: d.lbl, seed: d.n, cap: d.cap, capC: capCor(k.c1) });
}
function numTex(n, col) { const [c, g] = cnv(256, 128); g.fillStyle = col; g.fillRect(0, 0, 256, 128); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 100, 256, 28); g.font = '900 96px Nunito,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillText(n, 132, 62); g.fillStyle = '#fff'; g.fillText(n, 128, 58); return new THREE.CanvasTexture(c); }
function emojiSprite(e) { const [c, g] = cnv(128, 128); g.font = '96px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 64, 70); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false })); s.scale.set(13, 13, 1); return s; }
const medAjusta = m => { if (m.corpo) m.med.position.y += (m.corpo.hy - (1.6 * CORPO.ESC - 3.3)) * .9; };
function medalha(col) {
 const T = THREE, g = new T.Group(), m = new T.MeshPhongMaterial({ color: col, specular: '#ffffff', shininess: 90, emissive: col, emissiveIntensity: .25 });
 const d = new T.Mesh(new T.CylinderGeometry(2.7, 2.7, .8, 18), m); d.rotation.x = Math.PI / 2; g.add(d);
 const fm = new T.MeshLambertMaterial({ color: '#1f5fd6' });
 for (const sd of [-1, 1]) { const f = new T.Mesh(new T.BoxGeometry(1.3, 11, .3), fm); f.position.set(sd * 1.9, 5.6, -.4); f.rotation.z = -sd * .3; g.add(f); }
 g.position.set(0, 27.5, 7.4); g.scale.setScalar(.001); return g;
}
function taca() {
 const T = THREE, g = new T.Group(), ouro = new T.MeshPhongMaterial({ color: '#ffcc33', specular: '#fff6c0', shininess: 120, emissive: '#7a5200', emissiveIntensity: .35, side: T.DoubleSide });
 const pts = [[0, 0], [6, 0], [6, 1.8], [4.2, 2.6], [1.7, 4.2], [1.4, 8.5], [2.6, 10.4], [6, 12.2], [8, 16], [8.7, 21.5], [8.2, 22.2], [0, 21]].map(([x, y]) => new T.Vector2(x, y));
 g.add(new T.Mesh(new T.LatheGeometry(pts, 24), ouro));
 for (const sd of [-1, 1]) { const a = new T.Mesh(new T.TorusGeometry(3.6, .75, 8, 16, Math.PI), ouro); a.position.set(sd * 8.1, 16.5, 0); a.rotation.z = -sd * Math.PI / 2; g.add(a); }
 const base = new T.Mesh(new T.CylinderGeometry(5.5, 6.5, 3, 18), new T.MeshLambertMaterial({ color: '#2a1a0a' })); base.position.y = -1.4; g.add(base);
 g.scale.setScalar(.001); return g;
}
function fogos(root, fx) {
 const T = THREE, n = 70, pos = new Float32Array(n * 3), vel = [], x = rnd(-520, 520), y = rnd(230, 330), z = rnd(-560, -420);
 for (let i = 0; i < n; i++) { pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; const a = rnd(0, Math.PI * 2), b = Math.acos(rnd(-1, 1)), v = rnd(70, 130); vel.push([Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v, Math.sin(b) * Math.sin(a) * v]); }
 const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
 const pts = new T.Points(geo, new T.PointsMaterial({ color: new T.Color().setHSL(Math.random(), 1, .62), size: 7, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
 root.add(pts); fx.push({ pts, vel, t: 0 }); if (AC && !muted) noise(.5, 1800, .2, .05, 'bandpass', .3);
}
function cantoCampeao(vezes) {
 if (!AC || muted) return; somInit(); const bt = 60 / 128, t = AC.currentTime + .1, vol = .12;
 const ch = (n, at, d, v, c) => { if (c) consoante(at, vol * .5); coro(n, at, d * bt * .92, vol, v); };
 // "É cam-pe-ão!" (palma, palma)
 for (let r = 0; r < vezes; r++) { const t0 = t + r * 4 * bt; ch(67, t0, .5, 'e'); ch(72, t0 + .5 * bt, .5, 'a', 1); ch(71, t0 + bt, .5, 'e', 1); ch(72, t0 + 1.5 * bt, 1.4, 'a'); ch(72, t0 + 2.4 * bt, .5, 'o'); for (const k of [3, 3.5]) palmas(t0 + k * bt, .11); }
 for (let i = 0; i < vezes * 4; i++) batida(t + i * bt, i % 2 ? 'caixa' : 'bumbo', .14);
 crowdEx = 1;
}
/* tempos da festa: cada pódio tem a fila de medalhas (3º, 2º, 1º) e depois vem a taça */
const CER_T = [.3, 5.7, 11.1], CER_TACA = 16.8;
function mkPresidente() { return mkBody({ tex: shirtTex('#1d2433', '#1d2433', 's', '#1d2433', ''), shorts: '#1d2433', sock: '#1d2433', sleeve: '#1d2433', collar: '#ffffff', boot: '#111', skin: '#e0b48c', hair: '#8a8a8a', look: { pele: '#e0b48c', cab: 'curto', cc: '#9a9a9a', barba: 'nada', bt: 1, olho: 'p', boca: 'p', pr: { pe: 1, cab: 1 } }, alt: 1.01 }); }
// onde o jogador para e recebe a medalha (do lado direito do pódio)
const medPt = P => ({ x: P.x + P.w / 2 + 16, z: 34 });
// ponto entre as duas mãos do modelo 3D (posição real dos ossos), para a taça e a bola ficarem nas mãos
const _mA = new THREE.Vector3(), _mB = new THREE.Vector3();
function maosMeio(m) { const c = m && m.corpo; if (!c || !c.M) return null; const B = c.M.B, a = c.bones[B.hand_l], b = c.bones[B.hand_r]; if (!a || !b) return null; a.getWorldPosition(_mA); b.getWorldPosition(_mB); return _mA.add(_mB).multiplyScalar(.5); }
function startCer(info, fim) {
 const T = THREE; S.ph = 'cer'; S.cf = S.cf || [];
 pRoot.visible = false; ballM.visible = ringM.visible = ring2M.visible = coneM.visible = arrowG.visible = tgtM.visible = false;
 // na festa aparecem todas as arquibancadas e o estádio inteiro (no 2º tempo a do fundo ficava escondida)
 if (STANDS.n) STANDS.n.visible = STANDS.s.visible = true; if (SG) [...SG.userData.N, ...SG.userData.S].forEach(o => o.visible = true);
 const root = new T.Group(); scene.add(root);
 const PL = [{ x: 0, h: 26, w: 156, col: '#e8b923', n: 5, med: '#ffcf33', e: '🥇' }, { x: -168, h: 17, w: 124, col: '#aeb6c2', n: 5, med: '#e3e7ee', e: '🥈' }, { x: 168, h: 10, w: 124, col: '#c27a3a', n: 5, med: '#d08a45', e: '🥉' }];
 const G = info.top.map((id, i) => {
  const P = PL[i], side = new T.MeshLambertMaterial({ color: P.col }), top = new T.MeshLambertMaterial({ color: '#ffffff' });
  const box = new T.Mesh(new T.BoxGeometry(P.w, P.h, 58), [side, side, top, side, new T.MeshLambertMaterial({ map: numTex(i + 1, P.col) }), side]); box.position.set(P.x, P.h / 2, 0); box.castShadow = box.receiveShadow = true; root.add(box);
  const L = cerRoster(id), cap = L.find(d => d.cap && !d.red) || L.find(d => d.role !== 'gk'), rest = L.filter(d => d !== cap && d.role !== 'gk' && !d.red);
  const ds = rest.slice(0, P.n - 1); ds.splice(Math.floor(ds.length / 2), 0, cap);
  const B = ds.map((d, j) => { const m = cerBody(id, d), x = P.x + (j - (ds.length - 1) / 2) * (P.w / P.n) * .96; root.add(m.g); m.med = medalha(P.med); medAjusta(m); m.body.add(m.med); if (i === 1) { m.sad = emojiSprite('😢'); m.sad.position.y = d.lbl ? 76 : 70; m.g.add(m.sad); m.sad.visible = false; } return { m, d, x, j, fr: true, o: { ph: rnd(0, 6) }, cap: d === cap }; });
  // os 11 de cada time na foto: 5 no pódio e os outros 6 num degrau atrás
  {
   const fundo = L.filter(d => !d.red).slice(0, 11).filter(d => !ds.includes(d)), RH = P.h + 36, RZ = -50, SP = 25;
   if (fundo.length) { const rw = fundo.length * SP + 10, rb = new T.Mesh(new T.BoxGeometry(rw, RH, 40), new T.MeshLambertMaterial({ color: P.col })); rb.position.set(P.x, RH / 2, RZ); rb.castShadow = rb.receiveShadow = true; root.add(rb); }
   fundo.forEach((d, j) => { const m = cerBody(id, d), x = P.x + (j - (fundo.length - 1) / 2) * SP; root.add(m.g); m.med = medalha(P.med); medAjusta(m); m.body.add(m.med); if (i === 1) { m.sad = emojiSprite('😢'); m.sad.position.y = d.lbl ? 76 : 70; m.g.add(m.sad); } B.push({ m, d, x, z: RZ, h: RH, o: { ph: rnd(0, 6) }, cap: false }); });
  }
  return { id, i, P, B, t0: [CER_T[2], CER_T[1], CER_T[0]][i], med: false };
 });
 const tr = taca(); root.add(tr);
 const pres = mkPresidente(); root.add(pres.g);
 CER = { root, G, t: 0, st: -1, fim, info, tr, pres, pp: { x: 300, z: 60, o: { ph: 0 } }, fx: [], fog: 0, canto: 0, cam: { x: CAM.x, y: CAM.y, z: CAM.z, lx: CAM.lx, ly: 0, lz: CAM.lz } };
 $('cer').classList.remove('hidden'); ambOn(); sCrowd(.7); palmasLongas(2, .08);
}
function cerCap(st) {
 const C = CER, g = C.G[st === 0 ? 2 : st === 1 ? 1 : 0]; if (!g && st < 3) return;
 const nm = g ? TB[g.id].n : '';
 if (st === 0) { $('cerT').innerHTML = `🥉 3º lugar`; $('cerS').innerHTML = `${shield(TB[g.id])}<span>${esc(nm)}</span>`; speak(`Terceiro lugar: ${nm}`); }
 if (st === 1) { $('cerT').innerHTML = `🥈 2º lugar`; $('cerS').innerHTML = `${shield(TB[g.id])}<span>${esc(nm)} ficou triste... foi quase!</span>`; speak(`Vice-campeão: ${nm}`); }
 if (st === 2) { $('cerT').innerHTML = `🥇 Campeão`; $('cerS').innerHTML = `${shield(TB[g.id])}<span>${esc(nm)}</span>`; }
 if (st === 3) { const id = C.G[0].id; $('cerT').innerHTML = `🏆 É CAMPEÃO! 🏆`; $('cerS').innerHTML = `${shield(TB[id])}<span>${esc(TB[id].n)} — ${esc(C.info.nome)}</span>`; speak(`${TB[id].n} é campeão!`); confetti(); sCrowd(1); C.canto = .3; }
 const el = $('cerT'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
}
function cerTick(dt, now) {
 const C = CER, t = (C.t += dt), T3 = CER_TACA, st = t < CER_T[1] - .3 ? 0 : t < CER_T[2] - .3 ? 1 : t < T3 ? 2 : 3;
 if (st !== C.st) { C.st = st; cerCap(st); }
 if (WX) WX.tick(dt, now);
 // torcida pulando e bandeiras
 for (let i = 0; i < CROWD.length; i++) CROWD[i].offset.y = -Math.max(0, Math.sin(now * 12 + (i % 2) * 2.2 + (i >> 1))) * .015;
 for (const f of FLAGS) f.rotation.z = Math.sin(f.userData.ph + now * 5.4) * .85;
 // câmera
 const K = st === 0 ? [205, 64, 245, 205, 30, 12] : st === 1 ? [-130, 64, 245, -130, 32, 12] : st === 2 ? [40, 74, 265, 40, 40, 12] : (a => [Math.sin(a) * 300, 118, Math.cos(a) * 300, 0, 80, 0])(Math.sin((t - T3) * .33) * .55);
 const c = C.cam, k = Math.min(1, dt * 2.2); ['x', 'y', 'z', 'lx', 'ly', 'lz'].forEach((q, i) => c[q] += (K[i] - c[q]) * k);
 cam.position.set(c.x, c.y, c.z); cam.lookAt(c.lx, c.ly, c.lz);
 // presidente: vai até o lado de cada pódio e entrega as medalhas
 { const gi = st === 0 ? 2 : st === 1 ? 1 : 0, g = C.G[gi] || C.G[0], M = medPt(g.P), pp = C.pp, tx = M.x - 16, tz = M.z + 16, dx = tx - pp.x, dz = tz - pp.z, d = hyp(dx, dz);
   let sp = 0, dir = Math.atan2(M.z - pp.z, M.x - pp.x); if (d > 2) { const v = Math.min(d, 150 * dt); pp.x += dx / d * v; pp.z += dz / d * v; sp = 150; dir = Math.atan2(dz, dx); }
   animBody(C.pres, pp.x + W / 2, H / 2 + pp.z, dir, sp, dt, pp.o); const A = C.pres.arms;
   const dando = g.B.some(b => { if (!b.fr) return false; const u = t - (g.t0 + .45 + b.j * .75); return u > -.1 && u < .6; });
   if (st === 3) { const w = Math.sin(now * 14); A[0].rotation.x = A[1].rotation.x = -1.35; A[0].rotation.z = -.25 - w * .22; A[1].rotation.z = .25 + w * .22; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -.5; }
   else if (dando && d <= 2) { A[0].rotation.x = A[1].rotation.x = -1.45; A[0].rotation.z = -.1; A[1].rotation.z = .1; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -.45; } }
 // jogadores
 for (const g of C.G) {
  if (!g.med && t > g.t0 + 3.6) { g.med = true; g.medT = t; palmasLongas(1.4, .09); sCrowd(.5); }
  const mu = g.med ? Math.min(1, (t - g.medT) / .35) : 0;
  g.B.forEach((b, j) => {
   const m = b.m, o = b.o; let jy = b.h || g.P.h;
   if (b.fr && !b.arr) { // fila: anda até o presidente, recebe a medalha e sobe no pódio
    const M = medPt(g.P), ta = g.t0 + .45 + b.j * .75, qx = M.x + 130, wd = (qx - M.x) / 115, u = t - ta;
    let x = qx, z = M.z, sp = 0, dir = Math.PI; jy = 0; m.g.visible = u >= -wd; // entra andando pela lateral na sua vez
    if (u >= -wd && u < 0) { x = M.x + (qx - M.x) * (-u / wd); sp = 115; }
    else if (u >= 0 && u < .6) { x = M.x; dir = Math.atan2(16, -16); if (u > .15 && !b.dei) { b.dei = 1; palmasLongas(.5, .06); } }
    else if (u >= .6) { const dl = hyp(b.x - M.x, M.z), dur = Math.max(.7, dl / 115), e = Math.min(1, (u - .6) / dur), k = cl((e - .35) / .3, 0, 1);
     x = M.x + (b.x - M.x) * e; z = M.z * (1 - e); sp = e < 1 ? dl / dur : 0; dir = e < 1 ? Math.atan2(-M.z, b.x - M.x) : Math.PI / 2;
     jy = g.P.h * k + Math.sin(k * Math.PI) * 7; if (e >= 1) b.arr = true; }
    o.jy = jy; animBody(m, x + W / 2, H / 2 + z, dir, sp, dt, o);
    const mb = cl((u - .15) / .3, 0, 1); m.med.scale.setScalar(Math.max(.001, mb * (1 + Math.sin(mb * Math.PI) * .4)));
    if (m.sad) m.sad.visible = false; return;
   }
   if (m.sad) m.sad.visible = true;
   if (g.i === 0 && st === 3) jy += Math.max(0, Math.sin(now * 7 + j * 1.3)) * (b.cap ? 3 : 9);
   else if (g.i === 0) jy += Math.max(0, Math.sin(now * 5 + j)) * 2.5;
   o.jy = jy; animBody(m, b.x + W / 2, H / 2 + (b.z || 0), Math.PI / 2, 0, dt, o);
   if (b.fr) m.med.scale.setScalar(1); else m.med.scale.setScalar(Math.max(.001, mu * (1 + Math.sin(mu * Math.PI) * .4)));
   const A = m.arms, B = m.body, Lg = m.legs;
   if (g.i === 1) { // vice: cabisbaixo, um com as mãos na cabeça, outro agachado
    B.rotation.x = .3; if (B.head) B.head.rotation.x = .5; A[0].rotation.x = A[1].rotation.x = -.12; m.sad.position.y = (b.d.lbl ? 76 : 70) + Math.sin(now * 3 + j) * 1.2;
    if (j === 0) { A[0].rotation.x = A[1].rotation.x = -2.55; A[0].rotation.z = -.95; A[1].rotation.z = .95; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -1.9; }
    if (j === 2) { B.position.y = -7; B.rotation.x = .55; Lg[0].rotation.x = Lg[1].rotation.x = 1.3; if (Lg[0].knee) Lg[0].knee.rotation.x = Lg[1].knee.rotation.x = -2; }
   } else if (g.i === 2) { // terceiro: batendo palma
    const w = Math.sin(now * 14 + j); A[0].rotation.x = A[1].rotation.x = -1.35; A[0].rotation.z = -.25 - w * .22; A[1].rotation.z = .25 + w * .22; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -.5;
   } else if (st === 3) { // campeão: festa e taça
    if (b.cap) { const u = cl((t - T3 - .5) / .9, 0, 1); A[0].rotation.x = A[1].rotation.x = -1.2 - u * 1.75; A[0].rotation.z = -.28; A[1].rotation.z = .28; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -.7 * (1 - u);
     C.tr.scale.setScalar(Math.min(1, (t - T3 - .1) / .3) * 1.15 || .001); { const mm = maosMeio(m); if (mm) C.tr.position.set(mm.x, mm.y - 12, mm.z); else C.tr.position.set(b.x, jy + 34 + u * 34, 9 * (1 - u) + 1); } C.tr.rotation.y = Math.sin(now * 2) * .3; }
    else if (j % 2) celPose(m, { k: j === 1 ? 'danca' : 'robo', t: t - T3, a: 1 });
    else { A[0].rotation.x = A[1].rotation.x = -2.8; A[0].rotation.z = -.3 + Math.sin(now * 9) * .2; A[1].rotation.z = .3 - Math.sin(now * 9) * .2; }
   } else { A[0].rotation.x = A[1].rotation.x = -2.6; A[0].rotation.z = -.35; A[1].rotation.z = .35; }
   for (const q of A) if (q.elbow && q.rotation.x < -2 && !(g.i === 1 && j === 0)) q.elbow.rotation.x = -.15;
  });
 }
 // fogos, confete e canto
 if (st === 3) { C.fog -= dt; if (C.fog <= 0) { fogos(C.root, C.fx); C.fog = rnd(.2, .45); } if (C.canto > 0 && (C.canto -= dt) <= 0) { cantoCampeao(4); C.canto = 8.5; } if (t > T3 + 3.2 && !C.cf2) { C.cf2 = 1; confetti(); } }
 C.fx = C.fx.filter(f => { f.t += dt; const p = f.pts.geometry.attributes.position; for (let i = 0; i < f.vel.length; i++) { const v = f.vel[i]; v[1] -= 45 * dt; p.array[i * 3] += v[0] * dt; p.array[i * 3 + 1] += v[1] * dt; p.array[i * 3 + 2] += v[2] * dt; } p.needsUpdate = true; f.pts.material.opacity = Math.max(0, 1 - f.t / 1.7); if (f.t > 1.7) { C.root.remove(f.pts); f.pts.geometry.dispose(); f.pts.material.dispose(); return false; } return true; });
 for (const f of S.cf) { f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; f.l -= dt; } S.cf = S.cf.filter(f => f.l > 0);
 if (t > T3 + 13.6) cerEnd();
}
function cerEnd() {
 const C = CER; if (!C) return; CER = null; scene.remove(C.root); disposeTree(C.root);
 pRoot.visible = true; ballM.visible = true; $('cer').classList.add('hidden'); ambOff(); S.ph = 'end'; S.cf = [];
 try { speechSynthesis.cancel(); } catch (e) {}
 C.fim();
}
$('cerSkip').onclick = () => { audio(); PREM ? premEnd() : cerEnd(); };
/* ================= prêmios em campo: bola do jogo (3 gols) e Bola de Ouro ================= */
// troféu da Bola de Ouro: uma bola dourada (com os gomos da bola) em cima de um pé dourado e uma base escura; segura-se pelo pé
function bolaOuroTrofeu() {
 const T = THREE, g = new T.Group(), ouro = o => new T.MeshPhongMaterial(Object.assign({ color: '#ffc93a', specular: '#fff6c0', shininess: 150, emissive: '#7a4e00', emissiveIntensity: .45 }, o || {}));
 const base = new T.Mesh(new T.CylinderGeometry(3.4, 3.8, 2.6, 24), new T.MeshPhongMaterial({ color: '#16161a', specular: '#555', shininess: 60 })); base.position.y = -6.2; g.add(base);
 const aro = new T.Mesh(new T.CylinderGeometry(3.5, 3.5, .5, 24), ouro()); aro.position.y = -4.8; g.add(aro);
 const pe = new T.Mesh(new T.CylinderGeometry(1.5, 2.9, 4.2, 20), ouro()); pe.position.y = -2.5; g.add(pe);
 const taca = new T.Mesh(new T.CylinderGeometry(3.2, 1.4, 1.6, 20), ouro()); taca.position.y = .3; g.add(taca);
 const b = new T.Mesh(new T.SphereGeometry(5.4, 32, 20), ouro({ map: ballTex(), color: '#ffd24a' })); b.position.y = 5.6; g.add(b);
 return g;
}
function coroaMesh(niv) {
 const T = THREE, g = new T.Group(), cor = COROA_COR[niv] || COROA_COR[3], mt = new T.MeshPhongMaterial({ color: cor, specular: '#ffffff', shininess: 140, emissive: niv === 1 ? '#3a1d05' : niv === 2 ? '#3c4450' : '#7a4e00', emissiveIntensity: .45, side: T.DoubleSide });
 const aro = new T.Mesh(new T.CylinderGeometry(5.2, 4.8, 3, 28, 1, true), mt); g.add(aro);
 const gemas = ['#e0263a', '#2f6bff', '#19c46b', '#e0263a', '#2f6bff'];
 for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, x = Math.cos(a) * 5, z = Math.sin(a) * 5;
  const p = new T.Mesh(new T.ConeGeometry(1.25, 3.8, 10), mt); p.position.set(x, 3.3, z); g.add(p);
  const b = new T.Mesh(new T.SphereGeometry(.65, 10, 8), mt); b.position.set(x, 5.3, z); g.add(b);
  const gm = new T.Mesh(new T.SphereGeometry(.7, 10, 8), new T.MeshPhongMaterial({ color: gemas[i], specular: '#ffffff', shininess: 200, emissive: gemas[i], emissiveIntensity: .35 })); gm.position.set(x * 1.06, 0, z * 1.06); g.add(gm); }
 return g;
}
/* topo da cabeça do jogador (sem contar placas/emojis), para assentar a coroa */
function topoCabeca(m) { const T = THREE, bx = new T.Box3(), tmp = new T.Box3(); m.g.updateMatrixWorld(true); m.g.traverse(o => { if (!o.isMesh || o.isSprite || !o.visible || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); bx.union(tmp); }); return bx.isEmpty() ? null : bx; }
let PREM = null;
/* ================= apresentação de reforço (campo à noite, fogos e torcida) ================= */
function camisaMesh(d) {
 const k = S.k[0], [c, g] = cnv(256, 300), txt = cdist(k.c1, '#ffffff') < 160 ? '#111111' : '#ffffff';
 g.fillStyle = k.c1; g.beginPath(); g.moveTo(84, 18); g.lineTo(28, 44); g.lineTo(4, 112); g.lineTo(46, 128); g.lineTo(62, 96); g.lineTo(62, 292); g.lineTo(194, 292); g.lineTo(194, 96); g.lineTo(210, 128); g.lineTo(252, 112); g.lineTo(228, 44); g.lineTo(172, 18); g.quadraticCurveTo(128, 62, 84, 18); g.closePath(); g.fill();
 g.save(); g.clip(); g.fillStyle = k.c2; if (kitMold(k)) { g.fillRect(0, 0, 256, 300); g.fillStyle = '#fff'; g.fillRect(52, 40, 152, 252); g.fillStyle = k.c1; g.fillRect(74, 76, 108, 206); if (k.p === 'tub') tubSilh(g, 154, 60, 1.7, true); else escDraw(g, 156, 64, 1.9, k.esc); } else { if (k.p === 'listras' || k.p === 'v' || k.p === 'v3') { for (let x = 70; x < 200; x += 44) g.fillRect(x, 0, 18, 300); } g.fillRect(0, 286, 256, 14); } g.restore();
 g.strokeStyle = k.c2; g.lineWidth = 8; g.beginPath(); g.moveTo(86, 20); g.quadraticCurveTo(128, 60, 170, 20); g.stroke();
 g.fillStyle = txt; g.textAlign = 'center'; g.font = '900 30px Nunito,Arial'; g.fillText(String(nomeD(d) || '').toUpperCase().split(' ').pop().slice(0, 11), 128, 120);
 g.font = '900 120px Nunito,Arial'; g.fillText(String(d.n || 10), 128, 240);
 const m = new THREE.Mesh(new THREE.PlaneGeometry(22, 26), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, side: THREE.DoubleSide })); return m;
}
function cantoApres(nome) { const nm = String(nome || 'craque').split(' ')[0]; let k = 0; const um = () => { if (!PREM || k++ > 2) return; cantaPalavras([[nm, [72, 72, 76], 1.5], ['_', 0, .5], [nm, [74, 74, 77], 1.5], ['_', 0, .5], ['👏', 0, .5], ['👏', 0, .5], ['👏', 0, 1]], 60 / 126, .12, true); setTimeout(um, 3100); }; um(); }
function apresenta(o) {
 if (!TB[o.id]) { o.volta(); return; } const op = (TEAMS.find(t => t.id !== o.id && t.g !== 'm') || TEAMS.find(t => t.id !== o.id)).id;
 startMatch(o.id, op, { mode: 'apres', clima: 'noite', est: o.est || undefined, ap: o });
}
function apresentaCarta(c) {
 const mt = MEUS.find(x => x.id === LS.get('ita-last', '')) || MEUS[0], id = mt ? mt.id : c.t; if (!TB[id]) return;
 const R0 = mkRoster(TB[id]), d0 = R0[c.ri] || R0[9], d = Object.assign({}, d0, { nome: c.nome, lbl: c.nome, n: c.n, look: Object.assign({}, c.look), skin: c.look.pele, hair: c.look.cc, img: null, face: '', cap: false });
 setTimeout(() => apresenta({ id, d, nome: c.nome, sub: `novo reforço do ${TB[id].n}`, fala: `Chegou o reforço! Bem-vindo ao ${TB[id].n}, ${c.nome}!`, est: mt ? 'e_' + mt.id : null, volta: () => openMer() }), 600);
}
function cjApresenta(id, fala, sub, titulo) {
 const r0 = applyElen(TB[id], mkRoster(TB[id])); cjInjeta(r0); const d = r0.find(x => x.cj);
 if (!d) { openCj(); return; } apresenta({ id, d, nome: CJ.nome, sub, fala, titulo, volta: () => openCj() });
}
function startPremio(info, fim) {
 const T = THREE; S.ph = 'cer'; S.cf = S.cf || [];
 pRoot.visible = false; ballM.visible = ringM.visible = ring2M.visible = coneM.visible = arrowG.visible = tgtM.visible = false;
 if (STANDS.n) STANDS.n.visible = STANDS.s.visible = true; if (SG) [...SG.userData.N, ...SG.userData.S].forEach(o => o.visible = true);
 const root = new T.Group(); scene.add(root);
 const apres = info.tipo === 'apres', coroa = info.tipo === 'coroa', ouro = info.tipo === 'ouro' || apres || coroa, m = cerBody(info.id, info.d), pr = mkPresidente(); root.add(m.g); root.add(pr.g);
 const bola = apres ? camisaMesh(info.d) : coroa ? coroaMesh(info.niv) : ouro ? bolaOuroTrofeu() : new T.Mesh(ballM.geometry, ballM.material);
 if (!ouro) bola.scale.setScalar(.6); // tamanho de bola de verdade perto do jogador
 root.add(bola);
 PREM = { root, m, pr, bola, ouro, apres, coroa, info, fim, t: 0, o: { ph: 0 }, po: { ph: 0 }, a: altura(info.d), fx: [], fog: 0, cam: { x: CAM.x, y: CAM.y, z: CAM.z, lx: CAM.lx, ly: 0, lz: CAM.lz } };
 $('cerT').innerHTML = ''; $('cerS').innerHTML = ''; $('cer').classList.remove('hidden'); ambOn(); sCrowd(.6);
}
function premTick(dt, now) {
 const C = PREM, t = (C.t += dt), m = C.m, A = m.arms, a = C.a, PA = C.pr.arms, Z = 16, XF = -12, XP = 16;
 if (WX) WX.tick(dt, now);
 for (let i = 0; i < CROWD.length; i++) CROWD[i].offset.y = -Math.max(0, Math.sin(now * 12 + (i % 2) * 2.2 + (i >> 1))) * .015;
 for (const f of FLAGS) f.rotation.z = Math.sin(f.userData.ph + now * 5.4) * .85;
 const K = t < 2.4 ? [-40, 50, 170, -40, 34, Z] : [0, 50, 165, -2, 48, Z], c = C.cam, k = Math.min(1, dt * 2.2);
 ['x', 'y', 'z', 'lx', 'ly', 'lz'].forEach((q, i) => c[q] += (K[i] - c[q]) * k); cam.position.set(c.x, c.y, c.z); cam.lookAt(c.lx, c.ly, c.lz);
 // jogador chega andando, recebe a bola do presidente, vira para a câmera e levanta a bola
 const e = cl(t / 2.4, 0, 1), x = -170 + (XF + 170) * e;
 animBody(m, x + W / 2, H / 2 + Z, t < 3.5 ? 0 : Math.PI / 2, e < 1 ? 68 : 0, dt, C.o);
 animBody(C.pr, XP + W / 2, H / 2 + Z, t < 4.2 ? Math.PI : Math.PI / 2, 0, dt, C.po);
 const B = C.bola, pos = (px, py, pz) => B.position.set(px, py, pz);
 const fr = (o, r, el) => { o[0].rotation.x = o[1].rotation.x = r; o[0].rotation.z = -.12; o[1].rotation.z = .12; if (o[0].elbow) o[0].elbow.rotation.x = o[1].elbow.rotation.x = el; };
 if (t < 2.4) { fr(PA, -1.3, -.6); pos(XP - 11, 36, Z); }
 else if (t < 3.3) { const u = (t - 2.4) / .9; fr(PA, -1.3, -.6); fr(A, -1.3 * Math.min(1, u * 2), -.6); pos(XP - 11 + (XF + 11 - XP + 11) * u, 36 + (36 * a - 36) * u, Z); }
 else if (t < 4.2) { fr(A, -1.3, -.7); const u = cl((t - 3.5) / .4, 0, 1); pos(XF + 11 * (1 - u), 36 * a, Z + 11 * u); }
 else if (!C.ouro) { // bola do jogo: põe a bola debaixo do braço e acena para a torcida
  const u = cl((t - 4.2) / .5, 0, 1), w = Math.sin(now * 7);
  A[0].rotation.x = -1.3 + u * 1.05; A[0].rotation.z = -.12 - u * .2; if (A[0].elbow) A[0].elbow.rotation.x = -.7 - u * .75;
  A[1].rotation.x = -1.3 - u * 1.4; A[1].rotation.z = .12 + u * (.35 + w * .25); if (A[1].elbow) A[1].elbow.rotation.x = -.7 * (1 - u) - .25 * u;
  pos(XF - 8.5 * a * u, (36 - 6 * u) * a, Z + 11 - u * 8);
  const w2 = Math.sin(now * 14); PA[0].rotation.x = PA[1].rotation.x = -1.35; PA[0].rotation.z = -.25 - w2 * .22; PA[1].rotation.z = .25 + w2 * .22; if (PA[0].elbow) PA[0].elbow.rotation.x = PA[1].elbow.rotation.x = -.5; }
 else { const u = cl((t - 4.2) / .6, 0, 1), mm = maosMeio(m); fr(A, C.apres ? -1.3 - u * .35 : -1.3 - u * 1.6, C.apres ? -.5 * (1 - u) : -.7 * (1 - u)); if (mm) pos(mm.x, mm.y + (C.apres ? -11 : 4), mm.z + (C.apres ? 4 : 0)); else pos(XF, 36 * a + u * 30 * a, Z + 11 - u * 9);
  const w = Math.sin(now * 14); PA[0].rotation.x = PA[1].rotation.x = -1.35; PA[0].rotation.z = -.25 - w * .22; PA[1].rotation.z = .25 + w * .22; if (PA[0].elbow) PA[0].elbow.rotation.x = PA[1].elbow.rotation.x = -.5; }
 if (C.coroa) { if (t > 2.1 && t < 2.4 && !C.topo) { const bx = topoCabeca(m); if (bx) C.topo = { y: bx.max.y, x: (bx.min.x + bx.max.x) / 2, z: (bx.min.z + bx.max.z) / 2 }; }
  if (t > 5.4) { const u = cl((t - 5.4) / .8, 0, 1), e = u * u * (3 - 2 * u), hx = XF, hz = Z, hy = (C.topo ? C.topo.y : 62 * a) - 2.2;
   if (!C.de) C.de = B.position.clone(); B.position.set(C.de.x + (hx - C.de.x) * e, C.de.y + (hy - C.de.y) * e + Math.sin(Math.PI * e) * 6, C.de.z + (hz - C.de.z) * e);
   if (u >= 1) { const w = Math.sin(now * 6); A[0].rotation.x = A[1].rotation.x = -2.7; A[0].rotation.z = -.55 - w * .12; A[1].rotation.z = .55 + w * .12; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -.15; if (!C.pos) { C.pos = 1; sCrowd(1); confetti(); fogos(C.root, C.fx); fogos(C.root, C.fx); } } } }
 if (C.coroa) B.rotation.y = t > 5.4 ? 0 : B.rotation.y + dt * 2; else if (C.apres) B.rotation.y = 0; else B.rotation.y += dt * (t > 4.2 && C.ouro ? 2.5 : t > 4.2 ? 0 : .6);
 if (t > 3.3 && !C.fala) { C.fala = 1; const I = C.info;
  $('cerT').innerHTML = C.coroa ? `👑 COROA ${COROA_N[C.info.niv].toUpperCase()} 👑` : C.apres ? (C.info.titulo || '🎉 BEM-VINDO! 🎉') : C.ouro ? '🌟 BOLA DE OURO 🌟' : '⚽ BOLA DO JOGO ⚽'; $('cerS').innerHTML = `${TB[I.id] ? shield(TB[I.id]) : ''}<span>${esc(I.nome)} — ${esc(I.sub)}</span>`;
  const el = $('cerT'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); speak(I.fala); confetti(); sCrowd(1); palmasLongas(2.2, .09); }
 if (C.ouro && t > (C.apres ? 3.3 : 4.2)) { C.fog -= dt; if (C.fog <= 0) { fogos(C.root, C.fx); if (C.apres && Math.random() < .5) fogos(C.root, C.fx); C.fog = C.apres ? rnd(.15, .35) : rnd(.3, .6); } }
 if (C.apres && t > 4.4 && !C.canto) { C.canto = 1; cantoApres(C.info.nome); }
 if (C.apres && t > 3.3) { C.grito = (C.grito || 0) - dt; if (C.grito <= 0) { C.grito = rnd(1.8, 2.8); sCrowd(rnd(.7, 1)); } }
 C.fx = C.fx.filter(f => { f.t += dt; const p = f.pts.geometry.attributes.position; for (let i = 0; i < f.vel.length; i++) { const v = f.vel[i]; v[1] -= 45 * dt; p.array[i * 3] += v[0] * dt; p.array[i * 3 + 1] += v[1] * dt; p.array[i * 3 + 2] += v[2] * dt; } p.needsUpdate = true; f.pts.material.opacity = Math.max(0, 1 - f.t / 1.6); if (f.t > 1.6) { C.root.remove(f.pts); f.pts.geometry.dispose(); f.pts.material.dispose(); return false; } return true; });
 for (const f of S.cf) { f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; f.l -= dt; } S.cf = S.cf.filter(f => f.l > 0);
 if (t > (C.apres ? 12 : C.coroa ? 11 : 10)) premEnd();
}
function premEnd() {
 const C = PREM; if (!C) return; PREM = null; if (!C.ouro) C.root.remove(C.bola);
 scene.remove(C.root); disposeTree(C.root); pRoot.visible = true; ballM.visible = true; $('cer').classList.add('hidden'); ambOff(); S.ph = 'end'; S.cf = [];
 try { speechSynthesis.cancel(); } catch (e) {}
 C.fim();
}
// quem fez 3 gols ou mais no jogo leva a bola
function bolaDoJogo() {
 const c = {}; for (const g of S.gols || []) if (g.i != null) { const k = g.side + ':' + g.i; c[k] = (c[k] || 0) + 1; }
 const best = Object.entries(c).sort((x, y) => y[1] - x[1])[0]; if (!best || best[1] < 3) return null;
 const [sd, i] = best[0].split(':').map(Number), id = sd === 0 ? S.me : S.op, n = best[1];
 const d = cerRoster(id).find(q => q.ri === i) || applyElen(TB[id], mkRoster(TB[id]))[i]; if (!d) return null;
 const nome = nomeD(d) || jogNome(id, i)[0];
 return { tipo: 'jogo', id, d, nome, n, sub: `${n} gols no jogo!`, fala: `${nome} fez ${n} gols e levou a bola do jogo!` };
}
// melhor jogador do campeonato: gols, assistências e bônus para quem foi campeão
function bolaDeOuro(T) {
 let best = null, bs = -1;
 for (const [k, v] of Object.entries(T.est || {})) { const id = k.slice(0, k.lastIndexOf(':')), sc = v[0] * 3 + v[1] * 2 + (id === T.champ ? 4 : 0); if (TB[id] && sc > bs) { bs = sc; best = [id, +k.slice(k.lastIndexOf(':') + 1), v]; } }
 if (!best) return null; const [id, i, v] = best, d = cerRoster(id).find(q => q.ri === i) || applyElen(TB[id], mkRoster(TB[id]))[i]; if (!d) return null;
 const nome = jogNome(id, i)[0] || nomeD(d), gl = v[0] === 1 ? '1 gol' : `${v[0]} gols`, as = v[1] === 1 ? '1 assistência' : `${v[1]} assistências`;
 return { tipo: 'ouro', id, d, nome, sub: `${gl} e ${as}`, fala: `A Bola de Ouro do campeonato vai para ${nome}! Fez ${gl} e deu ${as}.` };
}
function varGente(v) { if (!v) return null; const fl = v.fl || (v.v && v.v.fl), vi = v.vi || (v.v && v.v.vi); return fl || vi ? { fl, vi } : null; }
function camReplay() {
 { const rp = S.rp, v = rp && rp.v, G = v && !S.vl && ['vermelho', 'amarelo', 'foraArea', 'dentroArea', 'pen', 'anulaFalta'].includes(v.kind) ? varGente(v) : null;
  if (G) { // VAR de falta: câmera baixa e perto, seguindo os dois jogadores do lance; no 2º ângulo, por trás de quem sofreu
   const a = G.fl || G.vi, c = G.vi || G.fl, mx = (a.x + c.x) / 2 - W / 2, mz = (a.y + c.y) / 2 - H / 2, sep = hyp(a.x - c.x, a.y - c.y), D = 150 + Math.min(120, sep * .8);
   if (rp.ang2) return { x: mx + 40, y: 92, z: mz - D - 20, lx: mx, lz: mz };
   return { x: mx - 30, y: 98, z: mz + D + 20, lx: mx, lz: mz };
  }
  if (rp && rp.cab && !v) { // gol de cabeça: de lado, na altura do cabeceio; na 2ª vez, de trás do gol
   const C = rp.cab, hx = C.x - W / 2, hz = C.y - H / 2, gq = C.gx - W / 2, sg = Math.sign(gq) || 1, b = S.b, bx = b.x - W / 2, bz = b.y - H / 2, lx = bx * .6 + hx * .4, lz = bz * .6 + hz * .4;
   if (rp.passe === 2) return { x: gq + sg * 150, y: 92, z: hz * .5, lx: hx, lz: hz };
   return { x: hx - sg * 60, y: 135, z: hz + 300, lx, lz };
  }
 }
 const rp = S.rp, v = rp && rp.v;
 // VAR de falta/cartão: a câmera fica no lance desde o começo, mais perto, para ver a entrada
 if (v && !S.vl && ['vermelho', 'amarelo', 'foraArea', 'dentroArea', 'pen'].includes(v.kind)) { const f = v.foco || (v.kind === 'pen' ? [v.v.x, v.v.y] : v.pos || [S.b.x, S.b.y]); return { x: f[0] - W / 2 - 60, y: 190, z: f[1] - H / 2 + 260, lx: f[0] - W / 2, lz: f[1] - H / 2 }; }
 if (rp && rp.fk && !v) { const { bx, by, gx } = rp.fk, u = Math.sign(gx - bx) || 1; return { x: bx - W / 2 - u * 260, y: 120, z: by - H / 2 + (H / 2 - by) * .2, lx: gx - W / 2, lz: (H / 2 - by) * .1 }; }
 if (rp && rp.gol && !v) { const gq = (S.lastGoal === 0 ? W : 0) - W / 2, sg = Math.sign(gq) || 1, b = S.b; return { x: gq + sg * 95, y: 80, z: (b.y - H / 2) * .3, lx: b.x - W / 2, lz: b.y - H / 2 }; }
 const fo = S.vl ? [S.vl[1], S.vl[2]] : rp && rp.foco && rp.frT > 0 && rp.frT < 2.2 ? rp.foco : null;
 if (fo) return { x: fo[0] - W / 2, y: 300, z: fo[1] - H / 2 + 420, lx: fo[0] - W / 2, lz: fo[1] - H / 2 }; /* VAR: câmera de lado, mostra a linha atravessando o campo */
 const b = S.b, gx = (S.rp && S.rp.gx != null ? S.rp.gx : S.lastGoal === 0 ? W : 0) - W / 2, bx = b.x - W / 2, bz = b.y - H / 2;
 const vx = gx - bx, vz = -bz * .6 - bz * .4, d = hyp(vx, vz) || 1, D = Math.min(d + 130, 290);
 return { x: bx + vx / d * D, y: 120, z: bz + vz / d * D + 40, lx: bx, lz: bz };
}
let VLN = null, FKM = null, CKM = null, MASCM = [];
// mascote do time criado: fica na beira do campo, pula nos gols e na vitória
function mascSync(now) {
 if (S && S.chuvaAviso && S.ph === 'play' && S.half === 2) { S.chuvaAviso = false; setTimeout(() => { if (S && S.ph === 'play') { setMsg('Começou a chover! 🌧️', 3.4, 'Gramado molhado: a bola corre mais rápido'); speak('Começou a chover! Com o gramado molhado, a bola corre mais.'); } }, 2600); }
 const ids = S ? [S.me, S.op] : [];
 ids.forEach((id, i) => {
  const t = TB[id], has = !!(t && t.masc), key = has ? [id, t.masc.e, t.masc.n, t.c1, t.c2].join('|') : '';
  let M = MASCM[i]; if (M && M.userData.k !== key) { scene.remove(M); M.material.map.dispose(); M.material.dispose(); M = MASCM[i] = null; }
  if (!has) return;
  if (!M) { const tx = new THREE.CanvasTexture(mascCanvas(t, 256)); tx.colorSpace = THREE.SRGBColorSpace; M = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true })); M.scale.set(84, 126, 1); M.userData.k = key; scene.add(M); MASCM[i] = M; }
  const side = (i === 0) === (MYT === 0) ? -1 : 1, fez = (S.ph === 'goal' || S.ph === 'replay') && S.lastGoal === i, venceu = S.ph === 'end' && S.score[i] > S.score[1 - i], festa = fez || venceu;
  const sofreu = (S.ph === 'goal' || S.ph === 'replay') && S.lastGoal === 1 - i, perdeu = S.ph === 'end' && S.score[i] < S.score[1 - i], triste = sofreu || perdeu || (S.silAte && performance.now() < S.silAte && i === 0);
  const ola = S.ola && performance.now() < S.ola.ate, anda = !festa && !triste && S.ph === 'play' ? Math.sin(now * .35 + i * 2) * 170 : 0, danca = !festa && !triste && S.ph === 'play' && Math.sin(now * .5 + i) > .75;
  const pulo = festa || ola ? Math.abs(Math.sin(now * 7 + i)) * (ola ? 18 : 30) : triste ? 0 : danca ? Math.abs(Math.sin(now * 6 + i)) * 10 : Math.abs(Math.sin(now * 2.2 + i * 1.7)) * 4;
  M.visible = S.ph !== 'replay' || !S.vr; M.position.set(side * 330 + anda, (triste ? 58 : 70) + pulo, -H / 2 - 45); M.scale.set(84, triste ? 112 : 126, 1);
  if (S.ph === 'hino') { const u = S.hinoD ? 1 - S.pt / S.hinoD : 0, sd = i === 0 ? -1 : 1, k = cl((u - .25) / .3, 0, 1), anda = k > 0 && k < 1;
   M.position.set(sd * (1150 - 600 * k), 40 + (anda ? Math.abs(Math.sin(now * 9)) * 8 : Math.abs(Math.sin(now * 3 + i)) * 5), 95); M.scale.set(52, 78, 1); M.material.rotation = anda ? Math.sin(now * 9) * .08 : Math.sin(now * 4 + i) * .14; } M.material.rotation = festa ? Math.sin(now * 9) * .15 : triste ? .22 * (i ? -1 : 1) : danca ? Math.sin(now * 6 + i) * .2 : Math.sin(now * 1.5 + i) * .04;
 });
 for (let i = ids.length; i < MASCM.length; i++) if (MASCM[i]) MASCM[i].visible = false;
 let hud = -1; if (!['treino', 'duelo'].includes(S.ctx && S.ctx.mode)) ids.forEach((id, i) => { const t = TB[id]; if (t && t.masc && (((S.ph === 'goal') && S.lastGoal === i) || (S.ph === 'end' && S.score[i] > S.score[1 - i]) || (S.ph === 'hino' && hud < 0 && S.hinoD && 1 - S.pt / S.hinoD > .3))) hud = i; });
 const el = $('mascHud'), k2 = hud < 0 ? '' : ids[hud];
 if (el.dataset.k !== k2) { el.dataset.k = k2; if (k2) { const t = TB[k2]; el.querySelector('img').src = mascURL(t, 200); el.querySelector('b').textContent = mascNomeDe(t.masc.e, t.masc.n); } el.classList.toggle('on', !!k2); }
}
let VRING = null;
function vlSync() {
 { const rp = S.rp, G = S.ph === 'replay' && rp && rp.v ? varGente(rp.v) : null;
  if (!VRING) { const T = THREE; VRING = ['#ff3b3b', '#ffd23a'].map(c => { const m = new T.Mesh(new T.RingGeometry(13, 17, 32), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .95, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = 1.8; m.renderOrder = 6; m.visible = false; scene.add(m); return m; }); }
  [G && G.fl, G && G.vi].forEach((p, i) => { const m = VRING[i]; m.visible = !!p; if (p) { m.position.x = p.x - W / 2; m.position.z = p.y - H / 2; m.scale.setScalar(1 + .12 * Math.sin(performance.now() / 160)); } });
 }
 if (!VLN) { const T = THREE; VLN = ['#ff2d2d', '#2d8bff'].map(c => { const m = new T.Mesh(new T.PlaneGeometry(5, H + 10), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .92, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 1.6; m.renderOrder = 5; m.visible = false; scene.add(m); return m; }); }
 const v = S.vl; VLN.forEach((m, i) => { m.visible = !!v; if (v) m.position.x = v[i] - W / 2; });
}
function camSnap() { Object.assign(CAM, camTarget()); }
function animBody(m, x, y, dir, sp, dt, o) {
 m.g.position.set(x - W / 2, o.jy || 0, y - H / 2); m.g.rotation.y = Math.atan2(Math.cos(dir), Math.sin(dir));
 const run = Math.min(1, sp / 150), spr = cl((sp - 170) / 120, 0, 1), acR = (sp - (o.psp == null ? sp : o.psp)) / Math.max(dt, .001); o.psp = sp; o.acc = (o.acc || 0) + (cl(acR / 900, -1, 1) - (o.acc || 0)) * Math.min(1, dt * 10);
 o.ph += sp * dt * .072; o.it = (o.it || 0) + dt; const ph = o.ph, sw = Math.sin(ph) * run * (.8 + .25 * spr);
 // inclinação nas curvas
 let dd = dir - (o.pd == null ? dir : o.pd); dd = Math.atan2(Math.sin(dd), Math.cos(dd)); o.pd = dir;
 o.lean = (o.lean || 0) + (cl(dd / Math.max(dt, .001) * .05, -.28, .28) * run - (o.lean || 0)) * Math.min(1, dt * 8);
 const Lg = m.legs, A = m.arms;
 Lg[0].rotation.x = sw; Lg[1].rotation.x = -sw; Lg[0].rotation.z = Lg[1].rotation.z = 0;
 // joelho dobra na volta da perna
 if (Lg[0].knee) { Lg[0].knee.rotation.x = .08 + Math.max(0, Math.sin(ph + 1.3)) * 1.25 * run; Lg[1].knee.rotation.x = .08 + Math.max(0, Math.sin(ph + 1.3 + Math.PI)) * 1.25 * run; }
 A[0].rotation.x = -sw * .9; A[1].rotation.x = sw * .9; A[0].rotation.z = -.16 - .06 * run; A[1].rotation.z = .16 + .06 * run; A[0].rotation.y = A[1].rotation.y = 0;
 if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -.25 - 1.15 * run;
 const idle = sp < 12 ? Math.sin(o.it * 2.2) * .35 : 0;
 m.body.position.set(0, Math.abs(Math.sin(ph)) * (1.6 + 1.6 * spr) * run + idle - Math.max(0, -o.acc) * 2.5, 0);
 m.body.rotation.set(.05 + Math.min(sp, 240) / 240 * .2 + o.acc * .2, Math.sin(ph) * (.07 + .05 * spr) * run, -o.lean);
 if (o.acc < -.4 && Lg[0].knee) { Lg[0].knee.rotation.x += .35; Lg[1].knee.rotation.x += .35; } // freada: dobra os joelhos
 if (o.toqT > 0) Lg[0].rotation.x -= .45 * Math.sin(o.toqT / .14 * Math.PI); // toquinho na bola
 if (o.shield > 0) { A[0].rotation.z = -1.05; A[1].rotation.z = 1.05; } // protegendo: braços abertos
 if (m.body.head) m.body.head.rotation.set(-.06 - Math.min(sp, 240) / 240 * .12, 0, 0);
}
/* carrinho, bote e queda: o quadril é o centro do movimento (desce até o chão, desliza e levanta) */
const _vq = new THREE.Vector3();
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
function quadril(m, rx, ry, rz, hy, hz, e) { // coloca o quadril em (0, hy, hz) com o corpo girado; e mistura com a pose de corrida
 const a = m.corpo ? m.corpo.box.scale.x / CORPO.ESC : 1, HIP = (m.corpo && m.corpo.hipU ? m.corpo.hipU : 28.1 * a) - 3.3, b = m.body;
 const x0 = b.rotation.x, y0 = b.rotation.y, z0 = b.rotation.z, p0 = b.position.y;
 b.rotation.set(x0 + (rx - x0) * e, y0 + (ry - y0) * e, z0 + (rz - z0) * e);
 _vq.set(0, HIP, 0).applyEuler(b.rotation);
 b.position.set(-_vq.x * e, (p0 + HIP) * (1 - e) + hy * e - _vq.y, hz * e - _vq.z);
}
const mixR = (o, k, v, e) => { o.rotation[k] += (v - o.rotation[k]) * e; };
function pernas(m, l0, k0, l1, k1, e) { const L = m.legs; mixR(L[0], 'x', l0, e); mixR(L[1], 'x', l1, e); L[0].rotation.z *= 1 - e; L[1].rotation.z *= 1 - e; if (L[0].knee) { mixR(L[0].knee, 'x', k0, e); mixR(L[1].knee, 'x', k1, e); } }
function bracos(m, x0, z0, c0, x1, z1, c1, e) { const A = m.arms; mixR(A[0], 'x', x0, e); mixR(A[0], 'z', z0, e); mixR(A[1], 'x', x1, e); mixR(A[1], 'z', z1, e); if (A[0].elbow) { mixR(A[0].elbow, 'x', c0, e); mixR(A[1].elbow, 'x', c1, e); } }
// goleiro que ficou no meio do gol: agacha e pega rasteira, encaixa a meia altura, salta e espalma a alta
function svPose(m, p) {
 const V = p.sv, e = Math.min(1, V.t / Math.max(.08, V.at * .85)), s = e * e * (3 - 2 * e), dep = Math.max(0, V.t - V.at), pq = Math.min(1, dep / .32), pos = pq * pq * (3 - 2 * pq), A = m.arms, L = m.legs;
 const arm = (x, ez, z) => { A[0].rotation.x = A[1].rotation.x = x; A[0].rotation.z = z; A[1].rotation.z = -z; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = ez; };
 const leg = (th, kn) => { L[0].rotation.x = L[1].rotation.x = th; if (L[0].knee) L[0].knee.rotation.x = L[1].knee.rotation.x = kn; };
 if (V.k === 'chao') { // agacha, junta as mãos no chão e puxa a bola para o peito
  const k = s * (1 - .45 * (p.hands ? pos : 0)); m.body.position.y = -9 * k; m.body.rotation.x = .6 * k + (p.hands ? .1 * pos : 0); leg(-.85 * k, 1.6 * k);
  if (p.hands) arm(-.75 + .2 * pos, -.25 - 1.2 * pos, .12 + .25 * pos); else if (V.pal) arm(-.75 - .5 * pos, -.1, .1); else arm(-.75 * s, -.25 * s, .1 * s);
 } else if (V.k === 'enc') { // meia altura: mãos à frente recebem a bola e puxam para o peito, curvando o corpo sobre ela
  m.body.position.y = -3 * s - (p.hands ? 2 * pos : 0); m.body.rotation.x = .15 * s + (p.hands ? .22 * pos : 0); leg(-.3 * s, .55 * s + (p.hands ? .2 * pos : 0));
  if (p.hands) arm(-1.25 + .7 * pos, -.35 - 1.1 * pos, .12 + .25 * pos); else if (V.pal) { m.body.rotation.x = .15 - .12 * pos; arm(-1.25 - .55 * pos, -.35 * (1 - pos), .12); } else arm(-1.25 * s, -.35 * s, .12 * s);
 } else { // alta: salta para a bola e empurra com as mãos abertas (espalma)
  const j = Math.sin(cl((V.t - V.at + .22) / .6, 0, 1) * Math.PI); m.body.position.y = j * 14; m.body.rotation.x = -.06 * s - .16 * pos * (1 - pq * .5); leg(.15 * j, .45 * j);
  arm(-1.7 * (1 - s) - 2.75 * s - .4 * pos, -.45 * s * (1 - pos), .1 * s);
 }
}
// fim da disputa de pênaltis: quem ganhou pula e comemora; quem perdeu cai no chão ou põe a mão na cabeça
function fimPose(m, p, now) {
 const F = S.soFim, i = p.fk != null ? p.fk : S.P.indexOf(p), e = Math.min(1, F.t / .6), A = m.arms, L = m.legs;
 if (p.team === F.w) { if (hyp(p.vx, p.vy) > 60 && F.t < 3) return; const q = Math.sin(now * 8 + i * 1.7);
  m.body.position.y = Math.abs(Math.sin(now * 6.5 + i)) * 10; A[0].rotation.x = -2.7 + q * .35; A[1].rotation.x = -2.7 - q * .35; A[0].rotation.z = -.35; A[1].rotation.z = .35; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -.1; return; }
 const k = (i * 7) % 5;
 if (k < 2 || p.role === 'gk') { // deitado de bruços, desolado
  m.body.rotation.x = 1.42 * e; m.body.position.y = 2 * e; A[0].rotation.x = A[1].rotation.x = -2.9 * e; A[0].rotation.z = A[1].rotation.z = 0; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -.5 * e;
  if (L[0].knee) L[0].knee.rotation.x = L[1].knee.rotation.x = .25 * e; L[0].rotation.x = L[1].rotation.x = 0; return; }
 // mãos na cabeça (alguns agachados)
 const ag = k === 4 ? e : 0; m.body.position.y = -8 * ag; m.body.rotation.x = .18 * e + .25 * ag; if (L[0].knee) L[0].knee.rotation.x = L[1].knee.rotation.x = 1.5 * ag; L[0].rotation.x = L[1].rotation.x = -.8 * ag;
 A[0].rotation.x = A[1].rotation.x = -2.9 * e; A[0].rotation.z = .2 * e; A[1].rotation.z = -.2 * e; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -1.9 * e;
}
function disputaPose(m, p, dt, now) {
 const G = -3.3; // chão
 // estado da animação (funciona também no replay, que só guarda slide/fall)
 if (p.slide > 0) { if (p._an !== 'sl') { p._an = 'sl'; p._t = 0; } }
 else if (p.fall > 0) { if (p._an === 'sl') { p._an = 'lev'; p._t = 0; p._f0 = p.fall; } else if (p._an !== 'lev' && p._an !== 'qd') { p._an = 'qd'; p._t = 0; p._f0 = p.fall; } }
 else p._an = null;
 if (!p._an && (p.jy || 0) > 1.2 && m.arms && m.arms[0]) { // pulo do cabeceio: braços sobem para dar impulso, cabeça vai para trás na subida e bate para a frente na descida
  const e = Math.min(1, p.jy / 9), sobe = p.jy >= (p._jy0 || 0), A = m.arms; p._jy0 = p.jy;
  A[0].rotation.x = A[1].rotation.x = -1.5 * e; A[0].rotation.z = -.35 * e; A[1].rotation.z = .35 * e; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -.9 * e;
  if (m.body.head) m.body.head.rotation.x = (sobe ? -.38 : .42) * e; m.body.rotation.x = (sobe ? -.12 : .18) * e;
 } else p._jy0 = 0;
 p._t = (p._t || 0) + dt; const t = p._t;
 if (p._an === 'sl') { // carrinho: desce em 0,12 s e desliza sentado no quadril
  const e = ease(t / .12), lado = (p.d.n || 0) % 2 ? 1 : -1;
  quadril(m, -.82, .28 * lado, -.2 * lado, G + 5.5, 4, e);
  pernas(m, -.62, .04, .18, 1.75, e); // perna da frente esticada rente ao chão; a de trás dobrada por baixo
  bracos(m, .75, -.55, -.2, -1.25, .75, -.6, e); // uma mão apoia atrás, o outro braço sobe para equilibrar
  if (m.body.head) m.body.head.rotation.x += (.45 - m.body.head.rotation.x) * e; // olha a bola
 } else if (p._an === 'lev') { // levanta do carrinho: senta, apoia e fica de pé
  const u = Math.min(1, t / Math.max(.2, p._f0 || .45)), e = 1 - ease(u);
  quadril(m, -.82 + .5 * ease(u * 1.6), 0, 0, G + 5.5 + 10 * ease(u * 1.4), 4 - 4 * u, e);
  pernas(m, -.9, 1.4, .1, 1.6, e); bracos(m, .7, -.5, -.3, .3, .5, -.6, e);
 } else if (p._an === 'qd') { // levou a rasteira: tropeça, cai para frente amortecendo com as mãos e levanta
  const f0 = p._f0 || .7, desce = .3, lev = Math.min(.35, f0 * .4), fim = f0 - lev;
  const cai = ease(t / desce), q = t < desce ? cai : 1, up = t > fim ? ease((t - fim) / lev) : 0;
  const pq = t > desce && t < desce + .18 ? Math.sin((t - desce) / .18 * Math.PI) * 1.6 : 0; // quique no chão
  const e = q * (1 - up);
  quadril(m, 1.42 - .2 * up, 0, Math.sin(p.dir * 3) * .15, G + 6 + pq + 12 * up, 9 * q, e);
  pernas(m, .35, .5, .15, .9 + .6 * up, e);
  const ab = -1.5 - .85 * ease((t - desce * .7) / .25) * (1 - up) + .4 * up; bracos(m, ab, -.45, -.7, ab, .45, -.7, e); // braços na frente para amortecer e depois apoiados à frente da cabeça
  if (m.body.head) m.body.head.rotation.x += (-.55 - m.body.head.rotation.x) * e;
 } else if (p.lunge > 0) { // bote em pé: abaixa, estica a perna e cutuca a bola
  const u = 1 - p.lunge / .28, e = Math.sin(Math.min(1, u * 1.25) * Math.PI / 2);
  quadril(m, .35, -.2, 0, G + 20.5, 4, e);
  pernas(m, .45, 1.0, -1.3, .08, e); bracos(m, -.4, -.8, -.4, .35, .75, -.4, e);
 } else if (p.cav) { // goleiro na cavadinha: recua de costas e salta com os braços esticados para cima
  const A = m.arms, c = p.cav, e = c.pulou ? 1 : Math.min(1, c.t / .25) * .55;
  A[0].rotation.x = A[1].rotation.x = -2.85 * e; A[0].rotation.z = -.22 * e; A[1].rotation.z = .22 * e; if (A[0].elbow) A[0].elbow.rotation.x = A[1].elbow.rotation.x = -.15 * e;
  m.body.rotation.x = c.pulou ? -.32 : -.12; if (m.body.head) m.body.head.rotation.x = -.5 * e;
  if (c.pulou && m.legs) { m.legs[0].rotation.x = .35; m.legs[1].rotation.x = -.15; if (m.legs[0].knee) { m.legs[0].knee.rotation.x = .9; m.legs[1].knee.rotation.x = .4; } }
 } else if (p.stun > 0) { // perdeu a bola: cambaleia com os braços abertos
  const w = Math.min(1, p.stun * 2.5);
  m.body.rotation.z += Math.sin(now * 16) * .16 * w; m.body.rotation.x -= .18 * w;
  bracos(m, -.5, -.9, -.3, -.2, .9, -.3, w * .8);
 }
}
// chute: recua a perna com o joelho dobrado e solta com o corpo inclinado e os braços abertos
// pedalada: a perna passa por cima da bola, por fora, duas vezes (uma de cada perna), e o corpo ginga junto
function pedalPose(m, ped, s) {
 const el = cl(.5 - ped, 0, .4999), st = el < .25 ? 0 : 1, u = (el - st * .25) / .25, li = (s > 0 ? 0 : 1) ^ st, L = m.legs[li], O = m.legs[1 - li], out = li === 0 ? -1 : 1, k = Math.sin(Math.PI * u), A = m.arms;
 L.rotation.x = -.8 * k; L.rotation.z = out * (-.35 + .85 * u) * (.4 + .6 * k); if (L.knee) L.knee.rotation.x = .3 + 1.1 * k;
 O.rotation.x = .12; O.rotation.z = 0; if (O.knee) O.knee.rotation.x = .45;
 m.body.rotation.z = out * .2 * k; m.body.rotation.y = out * .3 * k; m.body.position.y = -2.5 * k;
 A[0].rotation.z = -.55 - .35 * k; A[1].rotation.z = .55 + .35 * k; A[0].rotation.x = A[1].rotation.x = -.2;
}
function kickPose(m, ka) {
 const u = 1 - ka / .25, Lg = m.legs, A = m.arms;
 if (u < .35) { const v = u / .35; Lg[1].rotation.x = .95 * v; if (Lg[1].knee) Lg[1].knee.rotation.x = 1.5 * v; }
 else { const v = (u - .35) / .65; Lg[1].rotation.x = .95 - 2.35 * Math.sin(v * Math.PI / 2); if (Lg[1].knee) Lg[1].knee.rotation.x = 1.5 * (1 - Math.min(1, v * 1.8)); }
 Lg[0].rotation.x = -.15; if (Lg[0].knee) Lg[0].knee.rotation.x = .35;
 A[0].rotation.z = -.95; A[1].rotation.z = .7; A[0].rotation.x = -.5; A[1].rotation.x = .35;
 m.body.rotation.x = -.12; m.body.rotation.y = .25;
}
function sync(dt, now) {
 // torcida pulando (mais forte em gol e lance perigoso) e bandeiras balançando
 if (STANDS.n) { const v = VF(), todas = S.ph === 'hino' && S.hinoD && S.pt / S.hinoD > .66; STANDS.n.visible = !v || todas; STANDS.s.visible = v || todas; if (SG) { for (const o of SG.userData.N) o.visible = !v || todas; for (const o of SG.userData.S) o.visible = v || todas; } }
 crowdEx = Math.max(0, crowdEx - dt * .3); const ex = S.ph === 'goal' || S.ph === 'replay' ? 1 : S.ph === 'hino' ? .15 : crowdEx, amp = .0035 + .012 * ex, sp = 7 + 5 * ex;
 { const fest = S.ph === 'goal' || S.ph === 'replay', deles = fest && S.lastGoal === 1, sil = deles || (S.silAte && now < S.silAte), nosso = fest && S.lastGoal === 0, olaOn = S.ola && now < S.ola.ate, wv = olaOn ? ((now - S.ola.t0) / 1000 * 1.45) % (Math.PI * 2) - Math.PI : 0;
  for (let i = 0; i < CROWD.length; i++) { const t = CROWD[i], u = t.userData || {}; let a = amp;
   if (u.fora) a = deles ? .017 : nosso ? .0008 : amp * .8; else if (sil) a = .0009;
   let y = -Math.max(0, Math.sin(now * (u.fora && deles ? 12 : sp) + (u.L || 0) * 2.2 + (u.k || 0) * 1.7 + (u.ang || 0) * 2)) * a;
   if (olaOn && u.L) { const d = Math.abs(((u.ang - wv + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (d < .5) y -= .036 * (1 - d / .5); }
   t.offset.y = y; } }
 if (SG) { const U = SG.userData;
  if (U.bandeirao) { const B = U.bandeirao, P = B.m.geometry.attributes.position, A = P.array; for (let i = 0; i < A.length; i += 3) A[i + 2] = Math.sin(B.p0[i] * .022 + now * 3.6) * (5 + 9 * crowdEx); P.needsUpdate = true; }
  if (SD && SD.ledB && U.boards) { const o = (now / 1000 * .06) % 1; for (const t of U.boards) t.offset.x = o; }
  if (S.classico === undefined) { const fin = !NET.on && S.ctx && typeof S.ctx.final === 'string' ? S.ctx.final : ''; S.classico = NET.on || S.treino || (S.ctx && S.ctx.mode === 'album') ? '' : classicoDe(S.me, S.op) || fin; if (fin) { $('decTag').textContent = '🏆 ' + fin.toUpperCase(); $('decTag').classList.remove('hidden'); setTimeout(() => { if (S && run) { setMsg('🏆 ' + fin.toUpperCase() + '!', 3.4, 'Jogo decisivo! Estádio lotado, valendo a taça!'); speak('É decisão! ' + fin + '! O estádio está lotado!'); } }, 2200); } else $('decTag').classList.add('hidden'); if (S.classico && !fin) setTimeout(() => { if (S && run) { setMsg('⚔️ ' + S.classico.toUpperCase() + '!', 3.2, 'É clássico! Estádio lotado e torcida em festa'); speak('É clássico! ' + S.classico + '! O estádio está lotado!'); } }, 2200); }
  if (U.mos) { const mosOn = !!(S.ph === 'hino' && (SD.mosaico || S.classico)); /* sempre true/false: um texto vazio deixava o painel sem pintura (preto) aparecendo */ if (U.mos.m.visible !== mosOn) { U.mos.m.visible = mosOn; if (mosOn) pintaMosaico(S.k[0], (TB[S.me] || {}).a); } }
  if (U.telao && (TEL.ate > now || (TEL.ate && TEL.ate <= now))) { if (TEL.ate <= now) TEL.ate = 0; if (now > TEL.pisca) { TEL.pisca = now + 250; telaoDesenha(); } } }
 if (S.ph === 'hino' && !S.fxHino) { S.fxHino = true; telaoDesenha(); if (SD.sinal || S.classico) setTimeout(() => S && sinalizadores(coresKit(S.k[0]), 12), 1500); if (SD.fogos || S.classico) fogosCeu(5, coresKit(S.k[0])); }
 fogosTick(dt); fumoTick(dt, now);
 if (SG && SG.userData.cidM) { const ei = LIGHT.mode === 'noite' ? 1 : LIGHT.mode === 'tarde' ? .5 : .12; for (const m of SG.userData.cidM) m.emissiveIntensity = ei; }
 { const o = S.b.o; if (o && o !== S.donoAnt) { if (o.team !== 0) S.toques = 0; else if (S.donoAnt && S.donoAnt.team === 0) { S.toques = (S.toques || 0) + 1; if (S.toques >= 4 && S.ph === 'play' && !NET.guest) ole(); } S.donoAnt = o; } }
 for (const f of FLAGS) { const a = f.userData.ph + now * (2.4 + 3 * ex); f.rotation.z = Math.sin(a) * (.35 + .5 * ex); f.position.y += (Math.max(0, Math.sin(a * 2)) * 3 * ex - (f.userData.dy || 0)); f.userData.dy = Math.max(0, Math.sin(a * 2)) * 3 * ex; }
 netAnim(dt); try { mascSync(now); } catch (e) { if (!window._me) { window._me = e.message; console.warn("mascote", e); } } tvHud(); vlSync(); { const vv = S.ph === 'var' || (S.ph === 'replay' && S.vr); if (vv !== !$('varB').classList.contains('hidden')) $('varB').classList.toggle('hidden', !vv); document.body.classList.toggle('var', vv); } if (SG && SG.userData.tick) SG.userData.tick(dt, now); if (WX) WX.tick(dt, now);
 const T0 = camTarget(), a = Math.min(1, dt * 3.2); for (const k in T0) CAM[k] += (T0[k] - CAM[k]) * a;
 cam.position.set(CAM.x, CAM.y, CAM.z); cam.lookAt(CAM.lx, 0, CAM.lz);
 const pcm = penCam(), pu = pcm ? Math.sign(S.penC.gx - S.penC.bx) || 1 : 0;
 for (const p of S.P) {
  const m = p.m, sp = p.ruV ? 230 : hyp(p.vx, p.vy); animBody(m, p.x - (p.ru || 0) * (p.ruS || 0), p.y, p.dir, sp, dt, p);
  m.g.visible = !p.htOut && !(pcm && (S.penC.bx - p.x) * pu > 28); // na câmera do pênalti, quem está atrás do batedor não tapa a visão
  if (p.ka > 0) kickPose(m, p.ka);
  if (p.bic > 0 && S.ph !== 'replay') { const u = 1 - p.bic / .8; m.body.rotation.x = -Math.sin(Math.min(1, u * 1.8) * Math.PI / 2) * 2.3 * (1 - Math.max(0, u - .7) / .3); m.g.position.y += Math.sin(u * Math.PI) * 28; m.legs[0].rotation.x = -1.6 * Math.sin(u * Math.PI); m.legs[1].rotation.x = .4; }
  if (p.runA > 0 && S.b.o && S.b.o.team === p.team && S.b.o !== p && S.ph === 'play') { m.arms[1].rotation.x = -2.7; m.arms[1].rotation.z = .25; if (m.arms[1].elbow) m.arms[1].elbow.rotation.x = 0; }
  if (p.ped > 0) pedalPose(m, p.ped * 5 / 3, p.pedS); else if (p.burst > 0) m.body.rotation.x += .12;
  disputaPose(m, p, dt, now);
  if (S.ph === 'goal' && p.team === S.lastGoal && p.role !== 'gk') { m.arms[0].rotation.x = m.arms[1].rotation.x = -2.6; }
  if (S.ph === 'goal' && S.cel && S.cel.p === p) celPose(m, S.cel);
  if (S.ph === 'goal' && S.cel && S.cel.par === p && p.abr) { const A = m.arms, w = Math.sin(now * 8) * .12; A[0].rotation.x = A[1].rotation.x = -1.45; A[0].rotation.z = .65 + w; A[1].rotation.z = -.65 - w; m.body.position.y = Math.abs(Math.sin(now * 6)) * 3; } else if (p.abr && S.ph !== 'goal') p.abr = false;
  if (S.ph === 'end' && S.soFim && !p.dv) fimPose(m, p, now);
  if (p.dv) { m.g.rotation.y = sgn(p) > 0 ? Math.PI / 2 : -Math.PI / 2; /* no pulo ele fica sempre de frente para o campo: cai de lado, nunca para frente/trás */
   const D = p.dv, u = D.t > 0 ? 1 - D.t / D.dur : 1, sd = Math.sign(D.side * -Math.sin(m.g.rotation.y)) || 1;
   const ag = u < .14 && D.t > 0 ? Math.sin(u / .14 * Math.PI) : 0; // agacha antes de impulsionar
   const k = Math.min(1, Math.max(0, (u - .08) * 2.3)), mola = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); // sai com "mola" (passa um pouco e volta)
   const ang = 1.5 * Math.min(1.08, mola), voo = D.t > 0 ? Math.sin(Math.min(1, Math.max(0, u - .06) * 1.55) * Math.PI) : 0, lift = voo * 30 - ag * 3;
   const est = D.t > 0 ? voo : Math.max(0, 1 + D.t / .2) * .4; // esticar o corpo no ar
   const pou = D.t <= 0 && D.t > -.32 ? Math.sin(-D.t / .32 * Math.PI) * 5 * (1 + D.t / .32) : 0; // quique ao cair no chão
   m.body.rotation.z = -sd * ang; m.body.position.y = lift + pou; m.body.rotation.x = 0; m.body.scale.set(1 - .05 * est, 1 + .13 * est, 1 - .05 * est);
   const bx = -2.9 - .25 * est; m.arms[0].rotation.x = m.arms[1].rotation.x = bx; for (const a of m.arms) if (a.elbow) a.elbow.rotation.x = -.35 * (1 - est);
   if (p.hands) { m.arms[0].rotation.z = .42; m.arms[1].rotation.z = -.42; }
   else { const ab = .3 - .24 * est; m.arms[0].rotation.z = -ab; m.arms[1].rotation.z = ab; } // braços juntos e esticados buscando a bola
   if (m.legs[0].knee) { m.legs[0].knee.rotation.x = .9 * ag + .12 * est; m.legs[1].knee.rotation.x = .9 * ag + .3 * (1 - est); }
   if (S.ph === 'goal' && p.team !== S.lastGoal && !p.hands && D.t < -.35) { const q = Math.abs(Math.sin(now * 7)); m.arms[0].rotation.x = -2.9 + q * 1.1; m.arms[1].rotation.x = -2.9 + (1 - q) * 1.1; } // caído, bate no chão
   m.legs[0].rotation.x = -.5 * ag + .1 * est; m.legs[1].rotation.x = -.5 * ag - .15 * est; const pl = .32 * est; m.legs[0].rotation.z = -pl; m.legs[1].rotation.z = pl * .4; }
  else if (p.sv) { if (m.body.scale.y !== 1) m.body.scale.set(1, 1, 1); svPose(m, p); }
  else if (m.body.scale.y !== 1) m.body.scale.set(1, 1, 1);
  else if (p.enc > 0 && !p.hands) { const e = Math.sin(Math.min(1, (.55 - p.enc) / .2) * Math.PI / 2); m.body.position.y = -3 * e; m.body.rotation.x = .25 * e; m.arms[0].rotation.x = m.arms[1].rotation.x = -1.3 * e; if (m.arms[0].elbow) m.arms[0].elbow.rotation.x = m.arms[1].elbow.rotation.x = -.8 * e; if (m.legs[0].knee) { m.legs[0].knee.rotation.x = m.legs[1].knee.rotation.x = .7 * e; m.legs[0].rotation.x = m.legs[1].rotation.x = -.35 * e; } }
  else if (p.hands) { m.arms[0].rotation.x = m.arms[1].rotation.x = -1.35; if (m.arms[0].elbow) m.arms[0].elbow.rotation.x = m.arms[1].elbow.rotation.x = -.9; }
  for (const q of m.arms) if (q.elbow && q.rotation.x < -2) q.elbow.rotation.x = -.15; // braço levantado fica esticado
 }
 const thr = S.ph === 'sp' && S.sp && S.sp.type === 'ti' && S.b.o === S.sp.taker ? S.sp.taker : null;
 if (thr && thr.m) { thr.m.arms[0].rotation.x = thr.m.arms[1].rotation.x = -2.9; }
 lnSync(dt);
 const r = S.ref; animBody(refM, r.x, r.y, r.dir, hyp(r.vx, r.vy), dt, r);
 if (S.ph === 'var' && S.pt < 3.6) { refM.arms[0].rotation.x = refM.arms[1].rotation.x = -1.9; refM.arms[0].rotation.z = -.5; refM.arms[1].rotation.z = .5; if (refM.arms[0].elbow) refM.arms[0].elbow.rotation.x = refM.arms[1].elbow.rotation.x = -1.2 * Math.abs(Math.sin(S.pt * 2.2)); }
 refM.card.visible = r.cardT > 0; if (r.cardT > 0) { refM.arms[1].rotation.x = -2.9; refM.arms[1].elbow.rotation.x = 0; refM.card.material.color.set(r.col); }
 const b = S.b, bsp = hyp(b.vx, b.vy);
 if (!S.trail) { S.trail = []; S.trH = []; for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(ballM.geometry, new THREE.MeshBasicMaterial({ color: '#fff6c8', transparent: true, opacity: 0, depthWrite: false })); pRoot.add(t); S.trail.push(t); } }
 if (!b.o && bsp > 470 && S.ph !== 'replay') S.trH.unshift([b.x - W / 2, 5.5 + b.h, b.y - H / 2, Math.min(1, (bsp - 470) / 250)]); else S.trH.unshift(null);
 if (S.trH.length > 9) S.trH.length = 9;
 S.trail.forEach((t, i) => { const h = S.trH[i]; t.visible = !!h; if (h) { t.position.set(h[0], h[1], h[2]); t.scale.setScalar(1 - i * .085); t.material.opacity = (1 - i / 9) * .55 * (.4 + .6 * h[3]); t.material.color.set(h[3] > .7 ? '#ffb347' : '#fff6c8'); } });
 { const rs = S.ph === 'replay' || S.ph === 'var' ? .62 : 1; ballM.scale.setScalar(rs); ballM.position.set(b.x - W / 2, 5.5 * rs + b.h, b.y - H / 2); } // no replay a câmera chega perto: bola no tamanho real
 if (thr) ballM.position.set(thr.x - W / 2, 59, thr.y - H / 2);
 // goleiro com a bola: ela fica de verdade entre as luvas (inclusive deitado depois do mergulho)
 else if (b.o && b.o.hands && b.o.m && b.o.m.arms[0].hand) { const m = b.o.m, h0 = m.arms[0].hand, h1 = m.arms[1].hand; m.g.updateMatrixWorld(true); h0.getWorldPosition(_hA); h1.getWorldPosition(_hB); ballM.position.addVectors(_hA, _hB).multiplyScalar(.5); m.arms[0].getWorldPosition(_hA); m.arms[1].getWorldPosition(_hB); _hA.add(_hB).multiplyScalar(.5); _hB.subVectors(ballM.position, _hA).normalize(); ballM.position.addScaledVector(_hB, 4.5); if (ballM.position.y < 5.5) ballM.position.y = 5.5; }
 if (bsp > 1 && !(b.o && b.o.hands)) { const ax = new THREE.Vector3(b.vy, 0, -b.vx).normalize(); ballM.rotateOnWorldAxis(ax, -bsp * dt / 5.5); }
 const c = S.ph === 'replay' || S.ph === 'hino' || S.coach ? null : S.ctrl; ringM.visible = coneM.visible = !!c && S.ph !== 'end';
 if (c) { ringM.position.set(c.x - W / 2, .6, c.y - H / 2); ringM.scale.setScalar(1 + Math.sin(now * 8) * .06); coneM.position.set(c.x - W / 2, (c.d.img ? 80 : 74) + (c.d.lbl ? 8 : 0) + Math.sin(now * 6) * 2, c.y - H / 2); coneM.rotation.y = now * 2; }
 { const f = NET.coop && c && S.ph !== 'end' ? (NET.guest ? S.amigo : S.ctrl2) : null; ring2M.visible = !!f; if (f) ring2M.position.set(f.x - W / 2, .6, f.y - H / 2); }
 const A = S.aim; arrowG.visible = !!A; tgtM.visible = !!(A && A.tgt);
 if (A) { const L = 40 + A.pw * 120; arrowS.scale.z = L; arrowH.position.z = L; arrowG.position.set(b.x - W / 2, 1, b.y - H / 2); arrowG.rotation.y = Math.atan2(A.dx, A.dy); const col = A.k === 'A' ? (A.pw > .8 ? '#ff4d4d' : '#ffe14a') : '#4fb3ff'; arrowS.material.color.set(col); arrowH.material.color.set(col); if (A.tgt) tgtM.position.set(A.tgt.x - W / 2, .7, A.tgt.y - H / 2); }
 { const sp = S.sp, F = S.fkAim, on = !!(F && S.fkC && S.ph === 'sp' && sp && sp.type === 'fk' && sp.dir && sp.taker && sp.taker.team === 0 && !NET.guest && !S.coach);
  if (on && !FKM) { const T = THREE, g = new T.Group(), mt = new T.MeshBasicMaterial({ color: '#ffe14a', depthTest: false, transparent: true }); const r = new T.Mesh(new T.TorusGeometry(10, 1.7, 8, 32), mt); g.add(r); const r2 = new T.Mesh(new T.TorusGeometry(4, 1.4, 8, 24), mt); g.add(r2); for (const [w, h] of [[30, 1.6], [1.6, 30]]) g.add(new T.Mesh(new T.PlaneGeometry(w, h), mt)); g.children.forEach(o => o.renderOrder = 9); g.rotation.y = Math.PI / 2; g.userData.mt = mt; scene.add(g); FKM = g; }
  if (FKM) { FKM.visible = on; if (on) { const u = Math.sign(S.fkC.gx - S.fkC.bx) || 1; FKM.position.set(S.fkC.gx - W / 2 - u * 3, F.h, F.y - H / 2); FKM.scale.setScalar(1.5 + Math.sin(now * 7) * .12); FKM.userData.mt.color.set(F.h < 20 ? '#ff8a2a' : '#ffe14a'); } } }
 { const sp = S.sp, K = S.ckAim, on = !!(K && S.ph === 'sp' && sp && sp.type === 'ck' && sp.taker && sp.taker.team === 0 && !NET.guest && !S.coach);
  if (on && !CKM) { const T = THREE, g = new T.Group(), mt = new T.MeshBasicMaterial({ color: '#ffe14a', depthTest: false, transparent: true, opacity: .9 }); const a = new T.Mesh(new T.RingGeometry(26, 34, 40), mt), c = new T.Mesh(new T.CircleGeometry(7, 20), mt); a.rotation.x = c.rotation.x = -Math.PI / 2; g.add(a, c); g.children.forEach(o => o.renderOrder = 9); scene.add(g); CKM = g; }
  if (CKM) { CKM.visible = on; if (on) { CKM.position.set(K.x - W / 2, 1.5, K.y - H / 2); CKM.scale.setScalar(1 + Math.sin(now * 7) * .1); } } }
 $('pow').classList.toggle('hidden', !A); $('powL').classList.toggle('hidden', !A); if (A) $('powI').style.width = (A.pw * 100) + '%';
 if (c) { const st = $('staI'); st.style.width = (c.d.sta * 100) + '%'; st.style.background = staCol(c.d.sta); }
}
function drawOv() {
 const o = $('ov'), g = o.getContext('2d'), d = o.width / innerWidth, cw = innerWidth, ch = innerHeight; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, cw, ch);
 for (const f of S.cf) { g.save(); g.translate(f.x * cw, f.y * ch); g.rotate(f.r); g.fillStyle = f.c; if (f.h) { g.font = '26px sans-serif'; g.textAlign = 'center'; g.globalAlpha = Math.min(1, f.l); g.fillText('❤', 0, 0); } else g.fillRect(-4, -2.5, 8, 5); g.restore(); }
 if (S.ph === 'replay' || S.ph === 'hino' || S.ph === 'cer') return;
 const w = Math.min(170, cw * .22), h = w * H / W, x = cw / 2 - w / 2, y = ch - h - 12;
 g.fillStyle = 'rgba(8,30,16,.6)'; g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, 6) : g.rect(x, y, w, h); g.fill(); g.stroke();
 g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.stroke();
 const vf = VF(), fx = v => vf ? W - v : v, fy = v => vf ? H - v : v;
 for (const p of S.P) { g.fillStyle = S.k[p.team].c1; g.strokeStyle = p === S.ctrl ? '#ffe14a' : S.k[p.team].c2; g.lineWidth = p === S.ctrl ? 2 : 1; g.beginPath(); g.arc(x + fx(p.x) / W * w, y + fy(p.y) / H * h, p === S.ctrl ? 4 : 3, 0, 7); g.fill(); g.stroke(); }
 g.fillStyle = '#f2e600'; g.beginPath(); g.arc(x + fx(S.ref.x) / W * w, y + fy(S.ref.y) / H * h, 2, 0, 7); g.fill();
 g.fillStyle = '#fff'; g.beginPath(); g.arc(x + fx(cl(S.b.x, 0, W)) / W * w, y + fy(S.b.y) / H * h, 2.5, 0, 7); g.fill();
}

/* ================= substituições ================= */
let subSel = { f: null, b: null };
function prow(d, sel, dis) {
 const a = d.at || {}, k = S.k[MYT];
 return `<button class="pr${sel ? ' sel' : ''}" ${dis ? 'disabled' : ''} data-n="${d.n}"><img class="rf" src="${rostoURL(d.look || lookPadrao('n' + d.n))}" alt=""><span class="num" style="background:${k.c1};color:${k.t}">${d.n}</span><span class="pi"><b>${esc(nomeD(d) || d.pos)}${nomeD(d) ? ' · ' + d.pos : ''} ${d.y ? '🟨' : ''}</b><small>${d.role === 'gk' ? `Goleiro ${a.gk}` : `VEL ${a.vel} · CHU ${a.chu} · PAS ${a.pas} · DRI ${a.dri} · DEF ${a.def}`}</small><span class="bar"><i style="width:${d.sta * 100}%;background:${staCol(d.sta)}"></i></span></span><span class="ovr">${ovrOf(d)}</span></button>`;
}
const PABR = { Goleiro: 'GOL', Lateral: 'LAT', Zagueiro: 'ZAG', Volante: 'VOL', Meia: 'MEI', Ponta: 'PON', Atacante: 'ATA' };
function subCard(d, sel, dis, st) {
 const c = { ovr: ovrOf(d), pos: PABR[d.pos] || String(d.pos || '').slice(0, 3).toUpperCase(), look: d.look || lookPadrao('n' + d.n), nome: nomeD(d) || d.pos, n: d.n, t: MYT === 0 ? S.me : S.op };
 return `<button class="ec${sel ? ' sel' : ''}"${dis ? ' disabled' : ''} data-n="${d.n}"${st ? ` style="${st}"` : ''}>${cardHTML(c)}<span class="sta"><i style="width:${d.sta * 100}%;background:${staCol(d.sta)}"></i></span>${d.y ? '<u class="am"></u>' : ''}</button>`;
}
/* arrastar um card até outro: na substituição faz a troca; no Meu time troca de lugar */
function bancoMais() { for (const l of document.querySelectorAll('.sbb,#eqBanco')) { const b = l.closest('.banco'); if (!b || !l.offsetParent) continue; const f = () => b.classList.toggle('mais', l.scrollHeight - l.scrollTop - l.clientHeight > 8); if (!l.dataset.mais) { l.dataset.mais = 1; l.addEventListener('scroll', f, { passive: true }); } f(); } }
setInterval(bancoMais, 700);
function arrasta(cont, fim) {
 let ini = null, fant = null; cont.addEventListener('dragstart', e => e.preventDefault());
 cont.addEventListener('pointerdown', e => { const b = e.target.closest('.ec'); if (!b || b.disabled || !cont.contains(b)) return; ini = { b, x: e.clientX, y: e.clientY, id: e.pointerId }; });
 window.addEventListener('pointermove', e => {
  if (!ini) return;
  if (!fant) { const dx = Math.abs(e.clientX - ini.x), dy = Math.abs(e.clientY - ini.y); if (Math.hypot(dx, dy) < 10) return;
   // no banco de reservas: deslizar na direção da lista rola; para arrastar, puxe em direção ao campo
   const lst = ini.b.closest('.sbb,#eqBanco'); if (lst) { const vert = getComputedStyle(lst).flexDirection === 'column'; if (vert ? dy > dx : dx > dy) { ini = null; return; } } const fc = ini.b.querySelector('.fc'); fant = fc.cloneNode(true); fant.classList.add('fant'); fant.style.setProperty('--w', fc.getBoundingClientRect().width + 'px'); document.body.appendChild(fant); ini.b.classList.add('arr'); }
  fant.style.left = e.clientX + 'px'; fant.style.top = e.clientY + 'px'; e.preventDefault();
 }, { passive: false });
 window.addEventListener('pointercancel', () => { if (fant) { fant.remove(); fant = null; } if (ini) ini.b.classList.remove('arr'); ini = null; });
 window.addEventListener('pointerup', e => {
  if (!ini) return; const a = ini; ini = null; if (!fant) return;
  fant.remove(); fant = null; a.b.classList.remove('arr'); cont.dataset.arr = '1'; setTimeout(() => delete cont.dataset.arr, 50);
  const alvo = document.elementFromPoint(e.clientX, e.clientY), t = alvo && alvo.closest('.ec'); if (!t || t === a.b || t.disabled || !cont.contains(t)) return;
  fim(a.b, t);
 });
}
function trocaForm() {
 if (!S || !S.lineup) return; const e = eqData(S.me), i = FORM_N.indexOf(e.form || '4-3-3'); e.form = FORM_N[(i + 1) % FORM_N.length]; saveElen();
 const F = FORMS[e.form]; S.P.filter(p => p.team === 0).forEach((p, j) => { const f = F[j]; if (!f) return; p.role = f[0]; p.hx = f[1]; p.hy = f[2]; p.x = p.hx; p.y = p.hy; }); renderSubs();
}
function renderSubs() {
 const T = MYT, field = S.P.filter(p => p.team === T).map(p => p.d), lu = !!S.lineup, left = lu ? 99 : S.subs[T];
 $('subH').textContent = lu ? 'Escalação' : 'Substituições'; $('subPlay').classList.toggle('hidden', !lu); $('subCoach').classList.toggle('hidden', !lu || NET.on || S.ctx.mode === 'pen');
 $('subL1').textContent = lu ? 'Titulares: toque em quem vai para o banco' : 'Em campo: toque em quem sai'; $('subL2').textContent = lu ? 'Reservas: toque em quem entra' : 'Banco: toque em quem entra';
 $('subN').textContent = lu ? '' : left ? `${left} troca${left > 1 ? 's' : ''} restante${left > 1 ? 's' : ''}` : 'Sem trocas';
 const pos = p => { const x = T === 0 ? p.hx : W - p.hx, y = T === 0 ? p.hy : H - p.hy; return `left:${(8 + cl(y / H, 0, 1) * 84).toFixed(1)}%;top:${(86 - cl((x - 40) / 1030, 0, 1) * 72).toFixed(1)}%`; };
 $('subF').innerHTML = S.P.filter(p => p.team === T).map(p => subCard(p.d, p.d === subSel.f, !left, pos(p))).join('');
 $('subB').innerHTML = S.bench[MYT].map(d => subCard(d, d === subSel.b, !left)).join('');
 const sai = subSel.f, ent = subSel.b, lin = (d, r) => d ? `<div class="sbx"><small>${r}</small><b>${esc(nomeD(d) || d.pos)}</b><span>Nº ${d.n} · ${d.pos} · ${ovrOf(d)}</span><span class="sta"><i style="width:${d.sta * 100}%;background:${staCol(d.sta)}"></i></span></div>` : `<div class="sbx vz"><small>${r}</small><b>—</b></div>`;
 $('subInfo').innerHTML = (lu ? `<button class="sbf" id="subForm"><small>FORMAÇÃO</small><b>${esc(eqData(S.me).form || '4-3-3')}</b><span>toque para trocar</span></button>` : '') + lin(sai, lu ? 'VAI PARA O BANCO' : 'SAI') + '<i class="sbs">⇅</i>' + lin(ent, 'ENTRA');
 $('subGo').disabled = !(subSel.f && subSel.b && left); $('subGo').style.opacity = $('subGo').disabled ? .5 : 1;
}
$('bSubs').onclick = () => { if (!S) return; subSel = { f: null, b: null }; renderSubs(); screen('subs'); };
$('subBack').onclick = () => { if (S && S.lineup) { const m = S.ctx.mode, S0tid = S.ctx.tid; stopMatch(); if (m === 'tor') openHub(S0tid); else goMenu(); } else screen('pause'); };
$('subPlay').onclick = () => { if (S && S.lineup) { S.coach = false; goPlay(); } };
// modo treinador: o time joga sozinho e a criança torce com figurinhas
$('subCoach').onclick = () => { if (S && S.lineup) { S.coach = true; goPlay(); } };
$('pCoach').onclick = () => { if (!S) return; S.coach = !S.coach; document.body.classList.toggle('coach', S.coach); resume(); setMsg(S.coach ? 'Modo treinador' : 'Agora é você!', 1.8, S.coach ? 'Seu time joga sozinho: torça com as figurinhas!' : 'Você controla o jogador de novo'); };
$('coachBar').onclick = e => { const b = e.target.closest('button'); if (!b || !S || paused) return; audio(); figurinha(b.dataset.e); };
function figurinha(e) {
 const p = $('coachPop'); p.textContent = e; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on');
 if (e === '👏' || e === '🙌') palmasLongas(1.2, .1); else sCrowd(.8);
 for (const q of S.P) if (q.team === MYT && q.m) { if (q.fig) { q.m.g.remove(q.fig); q.fig.material.map.dispose(); q.fig.material.dispose(); }
  const sp = emojiSprite(e); sp.position.y = 78; q.m.g.add(sp); q.fig = sp;
  setTimeout(() => { if (q.fig === sp) { q.m.g.remove(sp); sp.material.map.dispose(); sp.material.dispose(); q.fig = null; } }, 1800); }
}
$('subInfo').onclick = e => { if (e.target.closest('#subForm')) trocaForm(); };
$('subF').onclick = e => { if ($('subs').dataset.arr) return; const b = e.target.closest('button'); if (!b || b.disabled) return; subSel.f = S.P.find(p => p.team === MYT && p.d.n === +b.dataset.n).d; renderSubs(); };
$('subB').onclick = e => { if ($('subs').dataset.arr) return; const b = e.target.closest('button'); if (!b || b.disabled) return; subSel.b = S.bench[MYT].find(d => d.n === +b.dataset.n); renderSubs(); };
arrasta($('subs'), (a, b) => {
 const emF = x => $('subF').contains(x); if (emF(a) === emF(b)) return; const f = emF(a) ? a : b, bn = emF(a) ? b : a;
 subSel.f = S.P.find(p => p.team === MYT && p.d.n === +f.dataset.n).d; subSel.b = S.bench[MYT].find(d => d.n === +bn.dataset.n);
 $('subGo').onclick();
});
$('subGo').onclick = () => {
 const p = S.P.find(q => q.d === subSel.f); if (!p || !subSel.b) return;
 if (NET.guest) { netR({ t: 'sub', f: p.d.n, b: subSel.b.n }); subSel = { f: null, b: null }; $('subN').textContent = 'Trocando...'; return; } // quem roda o jogo é o anfitrião
 const out = p.d.n, inn = subSel.b.n, lu = S.lineup; doSub(0, p, subSel.b); if (lu) S.subs[0]++; subSel = { f: null, b: null }; renderSubs();
 if (!lu) setMsg('Substituição', 1.6, `sai ${out}, entra ${inn}`);
};

/* ================= fluxo ================= */
let lastMode = '';
function hud() { const i = MYT, j = 1 - MYT, t0 = TB[i ? S.op : S.me] || { a: 'CASA' }, t1 = TB[i ? S.me : S.op] || { a: 'FORA' }; $('n0').textContent = t0.a + (S.sent[i] ? ' ' + '🟥'.repeat(S.sent[i]) : ''); $('n1').textContent = (S.sent[j] ? '🟥'.repeat(S.sent[j]) + ' ' : '') + t1.a; $('sw0').style.background = S.k[i].c1; $('sw1').style.background = S.k[j].c1; $('sc').textContent = `${S.score[i]} - ${S.score[j]}`; if (!TEL.ate) telaoDesenha(); }
const BLBL = {
 a: { b1: ['🎯', 'PASSE<br>FUNDO'], b2: ['⚽', 'CHUTAR'], b3: ['👟', 'TOCAR'], b4: ['🌪️', 'ELÁSTICO<br><small>drible</small>'] },
 d: { b1: ['🏃', 'PRESSIONAR'], b2: ['🦶', 'CARRINHO'], b3: ['🔄', 'TROCAR'] },
 g: { b1: ['🏃', 'PRESSIONAR'], b2: ['🧤', 'PULAR'], b3: ['🔄', 'TROCAR'] },
 p: { b2: ['⚽', 'CHUTAR'], b3: ['😎', 'PARADINHA'] }, // pênalti: chute e paradinha
 k: {} // defendendo pênalti: só o joystick
};
function btnHTML(m, el) { for (const id of ['b1', 'b2', 'b3', 'b4']) { const e = (el || document).querySelector('.' + id); if (e) e.classList.toggle('off', !BLBL[m][id]); } for (const id in BLBL[m]) { const [i, t] = BLBL[m][id]; (el || document).querySelector('.' + id).innerHTML = `<span><i>${i}</i>${t}</span>`; } }
function btns() {
 const c = S.ctrl, pen = S.sp && S.sp.type === 'pen' && (['sp', 'foul', 'sok'].includes(S.ph) || (S.so && S.ph === 'soW'));
 const m = pen ? (S.sp.team === MYT ? 'p' : 'k') : S.b.o && S.b.o === c ? 'a' : S.cab && S.cab.team === 0 ? 'a' : c && !S.b.o && S.b.want === c && c.recv > 0 ? 'a' : c && c.role === 'gk' ? 'g' : 'd';
 $('b2').classList.toggle('cd', !!c && m !== 'a' && c.lc > 0); $('b4').classList.toggle('cd', !!c && m === 'a' && c.bc > 0); $('s3').classList.toggle('cd', !!c && m === 'a' && c.bc > 0); $('sk').classList.toggle('off', m !== 'a');
 if (m === lastMode) return; lastMode = m; btnHTML(m, $('ctl'));
}
// online: só quem pausou pode voltar ao jogo; o outro espera (pode fazer as trocas dele enquanto isso)
var pzDono = null;
function pzBotao() { const r = $('resume'), esp = NET.on && pzDono === 'amigo'; r.disabled = esp; r.style.opacity = esp ? .55 : 1; r.textContent = esp ? '⏳ Esperando seu amigo voltar...' : 'Continuar'; }
function placarHTML(T0, T1, a, c, sub) { return `<div class="pzt"><span>${esc(T0.n)}</span>${shield(T0, 'big')}</div><div class="pzp"><div><b>${a}</b><em>×</em><b>${c}</b></div><small>${sub || ''}</small></div><div class="pzt d">${shield(T1, 'big')}<span>${esc(T1.n)}</span></div>`; }
function estHTML(me) {
 const st = S && S.st; if (!st) return ''; const op = 1 - me, tp = st.pos[0] + st.pos[1], pos = t => tp ? Math.round(st.pos[t] / tp * 100) : 50, pr = t => st.pas[t] ? Math.round(st.pac[t] / st.pas[t] * 100) : 0;
 const L = [['FINALIZAÇÕES (NO GOL)', t => `${st.fin[t]} (${st.alv[t]})`, t => st.fin[t]], ['POSSE DE BOLA', t => pos(t) + '%', pos], ['PRECISÃO DO PASSE', t => pr(t) + '%', pr], ['FALTAS', t => st.fal[t], t => st.fal[t]], ['IMPEDIMENTOS', t => st.imp[t], t => st.imp[t]]];
 return L.map(([n, txt, v]) => { const a = v(me), c = v(op), mx = Math.max(a, c, 1);
  return `<div class="pzr"><i class="pa"><u style="width:${Math.max(3, a / mx * 100)}%"></u></i><b>${txt(me)}</b><span>${n}</span><b>${txt(op)}</b><i class="pb"><u style="width:${Math.max(3, c / mx * 100)}%"></u></i></div>`; }).join('');
}
function pzPainel() {
 if (!S || !S.st) return; const me = NET.on ? MYT : 0, op = 1 - me, T0 = TB[me ? S.op : S.me], T1 = TB[me ? S.me : S.op], st = S.st;
 $('pzT0').innerHTML = `<span>${esc(T0.n)}</span>${shield(T0, 'big')}`; $('pzT1').innerHTML = `${shield(T1, 'big')}<span>${esc(T1.n)}</span>`;
 $('pzS0').textContent = S.score[me]; $('pzS1').textContent = S.score[op]; $('pzClk').textContent = clockTxt();
 const tp = st.pos[0] + st.pos[1], pos = t => tp ? Math.round(st.pos[t] / tp * 100) : 50, pr = t => st.pas[t] ? Math.round(st.pac[t] / st.pas[t] * 100) : 0;
 const L = [['FINALIZAÇÕES (NO GOL)', t => `${st.fin[t]} (${st.alv[t]})`, t => st.fin[t]], ['POSSE DE BOLA', t => pos(t) + '%', pos], ['PRECISÃO DO PASSE', t => pr(t) + '%', pr], ['FALTAS', t => st.fal[t], t => st.fal[t]], ['IMPEDIMENTOS', t => st.imp[t], t => st.imp[t]]];
 $('pzEst').innerHTML = L.map(([n, txt, v]) => { const a = v(me), c = v(op), mx = Math.max(a, c, 1);
  return `<div class="pzr"><i class="pa"><u style="width:${Math.max(3, a / mx * 100)}%"></u></i><b>${txt(me)}</b><span>${n}</span><b>${txt(op)}</b><i class="pb"><u style="width:${Math.max(3, c / mx * 100)}%"></u></i></div>`; }).join('');
}
function pauseGame() { if (!S || paused || (!run && !NET.guest)) return; if (onPause) onPause(); paused = true; pzDono = 'eu'; $('pzWho').textContent = ''; pzBotao(); pzPainel(); $('pCoach').classList.toggle('hidden', NET.on || S.ctx.mode === 'pen'); $('pCoach').textContent = S.coach ? '🎮 Eu jogo' : '🧢 Treinador'; screen('pause'); ambOff(); if (NET.on) netR({ t: 'pz', on: 1 }); }
function resume() { if (NET.on && pzDono === 'amigo') return; paused = false; screen(null); audio(); ambOn(); last = performance.now(); if (NET.on && pzDono === 'eu') netR({ t: 'pz', on: 0 }); pzDono = null; pzBotao(); }
// o amigo pausou / voltou (online)
function netPause(on) {
 if (!S) return;
 if (on && !paused) { paused = true; pzDono = 'amigo'; pzPainel(); $('pzWho').textContent = '⏸️ Seu amigo pausou o jogo. Só ele pode voltar — enquanto isso, você pode fazer suas trocas.'; subSel = { f: null, b: null }; pzBotao(); screen('pause'); ambOff(); }
 else if (!on && paused && pzDono === 'amigo') { pzDono = null; pzBotao(); paused = false; screen(null); ambOn(); last = performance.now(); setMsg('Valendo!', 1.2, 'Seu amigo voltou ao jogo'); }
}
let endGo = null;
/* ================= jornal do dia seguinte e repórter ================= */
let JOR = null;
function jorMonta(a, c, pk) {
 const me = S.me, op = S.op, ven = a > c || (pk && pk[0] > pk[1]), per = a < c || (pk && pk[0] < pk[1]), meus = S.P.filter(p => p.team === 0), GL = S.gols || [];
 const P = meus.map(p => { const ri = p.d.ri, g = GL.filter(e => e.side === 0 && e.i === ri).length, as = GL.filter(e => e.side === 0 && e.a === ri).length;
  let h = hstr(me + ':' + ri + ':' + S.t.toFixed(1)); const rr = ((h >>> 0) % 1000) / 1000;
  let nt = 6 + g * 1.2 + as * .6 + (ven ? .5 : per ? -.4 : 0) + (p.role === 'gk' && c === 0 ? 1 : 0) - (p.role === 'gk' ? c * .3 : 0) + rr * 1.4 - .6 + (p.d.cj ? .3 : 0);
  return { nome: nomeD(p.d) || `Camisa ${p.d.n}`, pos: p.d.pos, nt: cl(Math.round(nt * 2) / 2, 3, 10), g, cj: !!p.d.cj }; }).sort((x, y) => y.nt - x.nt);
 return { me, op, a, c, pk, ven, per, P, foto: S.foto || null, fotoQuem: S.fotoQuem || '', est: SD.n || '', mode: S.ctx.mode, t: Date.now(), ok: {} };
}
function jorAbre() {
 const J = JOR; if (!J) return; const A = TB[J.me] || { n: 'Seu time', a: '' }, B = TB[J.op] || { n: 'Adversário', a: '' }, dt = new Date(J.t), d2 = new Date(J.t + 864e5), meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
 const dif = J.a - J.c, cap = (J.P.find(x => x.cj) || J.P[0]), pkT = J.pk ? ` (${J.pk[0]} x ${J.pk[1]} nos pênaltis)` : '';
 const tit = J.pk ? (J.ven ? `${A.n} VENCE NOS PÊNALTIS!` : `${A.n} CAI NOS PÊNALTIS`) : dif >= 4 ? `${A.n} DÁ SHOW E GOLEIA!` : dif >= 2 ? `${A.n} SOBRA E VENCE O ${B.n}` : dif === 1 ? `${A.n} VENCE NO SUFOCO` : dif === 0 ? (J.a ? `${A.n} E ${B.n} FICAM NO EMPATE` : `JOGO TRAVADO: 0 A 0`) : dif <= -3 ? `DIA DIFÍCIL PARA O ${A.n}` : `${A.n} PERDE, MAS PROMETE REAÇÃO`;
 const sub = `${A.n} ${J.a} x ${J.c} ${B.n}${pkT}${J.est ? ' (' + J.est + ')' : ''}. ${J.ven ? `${cap.nome} foi o destaque e a torcida saiu cantando.` : J.per ? `O time lutou e ${cap.nome} foi o melhor em campo. A torcida pede revanche!` : `${cap.nome} foi o melhor em campo num jogo equilibrado.`}`;
 const goleadores = J.P.filter(x => x.g).map(x => `${x.nome}${x.g > 1 ? ` (${x.g})` : ''}`).join(', ');
 const foto = J.foto ? `<img src="${J.foto}" alt="">` : `<div class="jfv">${shield(A)}<b>${J.a} x ${J.c}</b>${shield(B)}</div>`;
 $('jorP').innerHTML = `<div class="jcab">DIÁRIO DA BOLA</div><div class="jdt">${d2.getDate()} de ${meses[d2.getMonth()]} de ${d2.getFullYear()} · Caderno de Esportes</div>
  <h1>${esc(tit.toUpperCase())}</h1><p class="jsub">${esc(sub)}</p>
  <div class="jcor"><figure class="jfoto">${foto}<figcaption>${J.foto ? `Momento do gol ${esc(J.fotoQuem ? 'do ' + J.fotoQuem : '')}` : 'O placar final'}${J.foto ? '' : ''}</figcaption></figure>
  <div class="jnot"><b>Notas do ${esc(A.n)}</b>${J.P.map(x => `<div class="jl"><span>${esc(x.nome)} <small>${x.pos || ''}</small></span><i class="${x.nt >= 8 ? 'bom' : x.nt < 5.5 ? 'ruim' : ''}">${x.nt.toFixed(1).replace('.', ',')}</i></div>`).join('')}</div></div>
  <div class="jcrq">⭐ Craque do jogo: <b>${esc(cap.nome)}</b> (nota ${cap.nt.toFixed(1).replace('.', ',')})${goleadores ? ` · ⚽ Gols: ${esc(goleadores)}` : ''}</div>`;
 $('jor').classList.remove('hidden'); conquista('jornal'); speak(tit.charAt(0) + tit.slice(1).toLowerCase() + '!');
}
const REP_P = { r: ['Você ganhou a coroa! Como é ser o rei dos campeonatos?', [['😊', 'Essa coroa é do time todo! Sem os meus companheiros eu não ganhava nada!', 'h'], ['😎', 'Eu já sabia que essa coroa ia ser minha!', 'c'], ['😅', 'Foi muito difícil chegar até aqui, mas a gente lutou e conseguiu!', 'g'], ['🤪', 'Hoje eu vou dormir de coroa!', 'e']]], v: ['Que vitória! O que você achou do jogo?', [['😊', 'O time todo jogou muito bem! A vitória é de todos!', 'h'], ['😎', 'Eu já sabia que a gente ia ganhar!', 'c'], ['😅', 'Foi um jogo muito difícil, mas a gente lutou até o fim e ganhamos!', 'g'], ['🤪', 'Foi tão fácil que eu quase dormi em campo!', 'e']]],
 d: ['Não foi dessa vez. E agora?', [['💪', 'Vamos treinar muito e voltar mais fortes!', 'h'], ['😤', 'A gente merecia mais! Próximo jogo é nosso!', 'c'], ['🤣', 'Hoje a bola estava quadrada!', 'e']]],
 e: ['Empate! Foi justo?', [['🤝', 'Foi um jogão dos dois lados!', 'h'], ['😮', 'A gente merecia ganhar!', 'c'], ['😂', 'Pelo menos ninguém chorou!', 'e']]] };
const REP_R = { h: 'Que craque humilde! A torcida adorou!', c: 'Olha a confiança! Esse vai longe!', e: 'Hahaha! Que resposta engraçada!', g: 'Que garra! Vitória suada é a mais gostosa!' };
/* coroa a cada 3 campeonatos: guarda no jogador, dá conquista e moedas, e prepara a cerimônia */
function coroaPrep(me, d, n) {
 if (!d) { const r0 = applyElen(TB[me], mkRoster(TB[me])); if (CJ) cjInjeta(r0); d = r0.find(x => x.cj); }
 if (!d) return null; const niv = Math.min(3, Math.floor(n / 3)), nome = nomeD(d) || (d.cj && CJ ? CJ.nome : `Camisa ${d.n}`), pr = 500 * niv;
 coroaGuarda(d, me, niv); conquista('rei'); if (niv >= 2) conquista('rei2'); if (niv >= 3) conquista('rei3'); CL.m += pr; saveCL();
 return { tipo: 'coroa', id: me, d, nome, niv, pr, n, sub: `${n} campeonatos · coroa ${COROA_N[niv]}`, fala: `${n} títulos! ${nome} recebe a coroa ${COROA_N[niv]}! É o rei dos campeonatos!` };
}
function repAbre() {
 const J = JOR; if (!J) return; const k = J.coroa ? 'r' : J.ven ? 'v' : J.per ? 'd' : 'e', [q, R0] = REP_P[k], cap = J.coroa ? { nome: J.coroa } : J.P.find(x => x.cj) || J.P[0];
 $('repQ').innerHTML = `<span class="repm">🎤</span><div><small>Repórter, para ${esc(cap.nome)}:</small><b>${esc(q)}</b></div>`;
 $('repA').innerHTML = J.ok.rep ? `<p class="repr">${esc(J.ok.rep)}</p>` : R0.map(([e, t, tp]) => `<button data-tp="${tp}" data-t="${esc(t)}"><span>${e}</span>${esc(t)}</button>`).join('');
 $('rep').classList.remove('hidden'); if (!J.ok.rep) speak(q);
}
function finishMatch() {
 if (S.fim) return; S.fim = true; run = false; ambOff(); const [a, c] = S.score, ctx = S.ctx, me = S.me, op = S.op;
 if (NET.host) netR({ t: 'end', sc: S.score, pk: S.pk || null });
 const pk = S.pk; if (a > c || (pk && pk[0] > pk[1])) rec.w++; else if (a < c || pk) rec.l++; else rec.e++; saveOpt(); show(['so'], false);
 if (!NET.on && ctx.mode !== 'pen') formaApos(a, c, pk);
 if (!NET.guest) { const ven = a > c || (pk && pk[0] > pk[1]), tm = TB[NET.on && MYT ? op : me] || {};
  if (ven) { const sq = CNT('seq'); if (sq >= 3) conquista('seq3'); if (sq >= 5) conquista('seq5'); if (sq >= 10) conquista('seq10'); } else LS.set('ita-cnt', Object.assign(LS.get('ita-cnt', {}), { seq: 0 }));
  if (a > c && c === 0 && CNT('zeros') >= 5) conquista('zero5'); if (a - c >= 5) conquista('massacre'); if (ven && S.perdeu) conquista('virada'); if (a === c && a >= 2 && !pk) conquista('empate');
  if (a > c && (S.half || 1) >= 3) conquista('prorrog'); if (ven && opt.d === 'd' && !NET.on) conquista('dificil'); if (ven && S.clima === 'chuva') conquista('chuvaVit'); if (ven && S.clima === 'neve') conquista('neveVit'); if (ven && S.clima === 'vento') conquista('ventoVit');
  if (ven) { if (tm.id === 'bra') conquista('selecao'); else if (tm.g === 's') conquista('mundial'); if (tm.g === 'eu') conquista('europa'); if (tm.g === 'sa') conquista('sulam'); }
  if (rec.w >= 25) conquista('vit25'); if (rec.w >= 50) conquista('vit50'); if (rec.w >= 100) conquista('vit100'); if (rec.w + rec.e + rec.l >= 50) conquista('jogos50'); if (rec.w + rec.e + rec.l >= 100) conquista('jogos100');
  if (NET.on && ven && CNT('onl') >= 5) conquista('online5');
  if (ven) conquista('vit1'); if (a - c >= 3) conquista('goleada'); if (a > c && c === 0) conquista('zero'); if (pk && pk[0] > pk[1]) conquista('penaltis'); if (rec.w >= 10) conquista('vit10'); if (rec.w + rec.e + rec.l >= 25) conquista('jogos25'); if (NET.on && ven) conquista('online'); }
 let cerInfo = null, title = a > c ? 'VOCÊ VENCEU!' : a < c ? 'Quase lá!' : 'EMPATE!', emo = a > c ? '🏆' : a < c ? '💪' : '🤝', msg = a > c ? 'Parabéns! Você é um craque!' : a < c ? 'Treine mais um pouquinho e tente de novo!' : 'Foi um jogão!', btn = 'Jogar de novo';
 endGo = () => startMatch(me, op, ctx);
 if (pk) { const w = pk[0] > pk[1]; title = w ? 'VENCEU NOS PÊNALTIS!' : 'Perdeu nos pênaltis'; emo = w ? '🥅' : '💪'; msg = `Pênaltis: ${pk[0]} x ${pk[1]}. ` + (w ? 'Que pontaria!' : 'Na próxima vai!'); }
 let ouro = null; const hat = bolaDoJogo();
 if (ctx.mode === 'tor') {
  const T = torDe(ctx.tid);
  if (T && !T.done && meuJogo(T)) {
   const f0 = fase(T), nm = f0.nome, et0 = T.etapa; registraMeu(T, a, c, pk, S.gols); saveTors();
   const vivo = !eliminado(T), ag = ctx.agg ? [a + ctx.agg[0], c + ctx.agg[1]] : null;
   msg = (ag ? `Agregado ${ag[0]} x ${ag[1]}. ` : '') + (pk ? `Pênaltis ${pk[0]} x ${pk[1]}. ` : '');
   const cc = T.tipo === 'car' ? carEvento(T, et0) : null;
   if (cc) { msg += cc.msg; if (cc.title) { title = cc.title; emo = cc.emo; } cerInfo = cc.cer; }
   else if (T.done) { msg += T.champ === T.my ? `Você é CAMPEÃO da ${T.nome}!` : `Campeão: ${TB[T.champ].n}.`; if (T.champ === T.my) { title = 'CAMPEÃO!'; emo = '🏆'; } cerInfo = { top: podio(T), nome: T.nome }; }
   else if (fase(T).tipo === 'liga' && f0 === fase(T)) { const tb = Object.values(fase(T).tabs).find(x => x[T.my]); if (tb) { const pos = ordTab(tb).findIndex(x => x.id === T.my) + 1; msg += `Você está em ${pos}º lugar com ${tb[T.my].p} pontos.`; } }
   else if (!vivo) { msg += `Eliminado na fase: ${nm}.`; title = ctx.decisivo ? 'Eliminado!' : title; emo = '💪'; }
   else if (fase(T).nome !== nm) msg += `Classificado! Próxima fase: ${fase(T).nome}.`;
   if (ctx.decisivo && vivo && fase(T).nome !== nm) { title = 'CLASSIFICADO!'; emo = '🎉'; }
   if (T.done) { ouro = bolaDeOuro(T); if (ouro) msg += ` 🌟 Bola de Ouro: ${ouro.nome} (${TB[ouro.id].n}).`; }
  }
  btn = 'Ver competição'; endGo = () => openHub(ctx.tid);
 }
 { const rn = recordes(a, c, me, op, ctx, pk); if (rn) msg += ' ' + rn; }
 { const mt = MEUS.find(x => x.id === me); if (mt && !NET.on && !['pen', 'treino', 'duelo', 'album'].includes(ctx.mode)) { const r = evJogo(mt, a, c, pk, ctx); EVSEL = me; setTimeout(() => { const el = $('eCoin'); if (el && !el.querySelector('.evfim')) el.insertAdjacentHTML('beforeend', r.html); }, 30); } }
 JOR = !NET.on && !['pen', 'treino', 'duelo', 'album'].includes(ctx.mode) ? jorMonta(a, c, pk) : null;
 if (ctx.mode === 'copaest') { const mt = MEUS.find(x => x.id === me), v = mt && evDe(mt); btn = 'Meu Estádio'; endGo = () => { openEvo(me); EVTAB = 'copa'; renderEvo(); };
  if (v && v.copa) { const ven = a > c || (pk && pk[0] > pk[1]), f = v.copa.f;
   if (ven) { v.cofre += COPA_P[f]; v.copa.f++; msg += ` ${COPA_F[f]} vencida: +${fmtM(COPA_P[f])} 💰 no cofre!`;
    if (v.copa.f >= 3) { evSt(v).copa++; v.copa = null; title = 'CAMPEÃO!'; emo = '🏆'; msg += ' Você é CAMPEÃO da Copa do Estádio!'; conquista('copaest'); trofeuAdd('Copa do Estádio', me, op, a, c, pk); }
    else { title = 'CLASSIFICADO!'; emo = '🎉'; msg += ` Próximo jogo: ${COPA_F[v.copa.f]} contra o ${(TB[v.copa.ops[v.copa.f]] || {}).n || ''}.`; } }
   else { v.copa = null; title = 'Eliminado!'; emo = '💪'; msg += ` A Copa acabou na ${COPA_F[f]}. Tente de novo!`; }
   const i = MEUS.findIndex(x => x.id === me); if (i >= 0) MEUS[i].ev = v; LS.set('ita-meus', MEUS); regEstMeus(); } }
 let coroa = null;
 if (ctx.mode === 'cj' && CJ && !NET.on) { msg += cjFim(a, c, pk); btn = 'Ver carreira'; endGo = () => openCj(); if (CJ.campAgora) { CJ.campAgora = 0; cjSalva(); title = 'CAMPEÃO!'; emo = '🏆'; if (CJ.tits && CJ.tits % 3 === 0) coroa = coroaPrep(me, null, CJ.tits); }
  if (CJ.ouro) { const r0 = applyElen(TB[me], mkRoster(TB[me])); cjInjeta(r0); const d = r0.find(x => x.cj); if (d) { ouro = { tipo: 'ouro', id: me, d, nome: CJ.nome, sub: `${CJ.ouro.gols} gols na temporada ${CJ.ouro.temp}`, fala: `A Bola de Ouro da temporada vai para ${CJ.nome}! Foram ${CJ.ouro.gols} gols! Que craque!` }; title = 'BOLA DE OURO!'; emo = '🌟'; } } }
 if (ctx.mode === 'amg' && AMG && AMG.j[ctx.j]) { const g = AMG.j[ctx.j]; g.ga = a; g.gb = c; amgSalva(); btn = 'Ver a Copa'; endGo = () => openAmg(); }
 if (hat) msg += ` ⚽ ${hat.nome} fez ${hat.n} gols e levou a bola do jogo!`;
 if (hat && hat.id === me) conquista('hat');
 if (title.includes('CAMPEÃO') && ctx.mode === 'tor' && !NET.guest) { const T = torDe(ctx.tid); trofeuAdd((cerInfo && cerInfo.nome) || (T && T.nome) || 'Campeonato', me, op, a, c, pk); }
 if (title.includes('CAMPEÃO') && ctx.mode === 'tor') { conquista('campeao'); { const nT = CNT('tit'); if (nT >= 3) conquista('tit3'); if (nT % 3 === 0 && !NET.guest && !NET.on) { const L = cerRoster(me), cp = L.find(d => d.cap && !d.red) || L.find(d => d.role !== 'gk'); if (cp) coroa = coroaPrep(me, cp, nT); } } const T = torDe(ctx.tid), tp = T && T.tipo; if (tp === 'bra') conquista('brasil'); if (tp === 'wc') conquista('mundo'); if (tp === 'lib') conquista('liberta'); if (tp === 'cdb') conquista('copabr'); if (tp === 'ucl') conquista('champions'); if (tp === 'car') { conquista('carreira'); const e = T.etapa; if (e === 'bra') conquista('brasil'); if (e === 'lib') conquista('liberta'); } }
 if (title.includes('CLASSIFICADO')) conquista('classif');
 if (coroa) { msg += ` 👑 ${coroa.nome} ganhou a coroa ${COROA_N[coroa.niv]}! +${fmtM(coroa.pr)} 🪙`; if (JOR) JOR.coroa = coroa.nome; }
 if (ouro && ouro.id === me) conquista('bolaOuro');
 const fim = () => {
 if (title.includes('CAMPEÃO')) speak('Você é campeão!'); else if (a > c && !cerInfo) speak('Parabéns!');
 $('eEmo').textContent = emo; $('eT').textContent = title; $('eM').textContent = msg; $('eGo').textContent = btn;
 $('eS').innerHTML = placarHTML(TB[me], TB[op], a, c, pk ? `pênaltis ${pk[0]} x ${pk[1]}` : 'FIM DE JOGO'); $('eEst').innerHTML = estHTML(0);
 const ganhou = moedasJogo(a, c, pk, title.includes('CAMPEÃO'));
 const nA = TB[me] ? TB[me].n : 'Seu time', nB = TB[op] ? TB[op].n : 'Adversário', gol = n => n === 1 ? '1 gol' : `${n} gols`;
 FIMTXT = `${title.replace(/[!.\s]+$/, '')}! ${nA} fez ${gol(a)}, ${nB} fez ${gol(c)}.${pk ? ` Nos pênaltis, ${pk[0]} a ${pk[1]}.` : ''} ${msg}${ganhou ? ` Você ganhou ${ganhou} moedas!` : ''}`;
 $('eExtra').classList.toggle('hidden', !JOR); $('eHl').classList.toggle('hidden', !(S && S.hl && S.hl.length) || NET.on); screen('end'); if (JOR && Math.random() < .35) setTimeout(() => { if (JOR && !$('end').classList.contains('hidden') && $('jor').classList.contains('hidden')) repAbre(); }, 2200); };
 show(['hud', 'ctl', 'bPause', 'bMute', 'msg', 'card'], false); document.body.classList.remove('playing');
 const passos = [];
 if (R && !NET.on) { if (hat) passos.push(f => startPremio(hat, f)); if (cerInfo && cerInfo.top.length) passos.push(f => startCer(cerInfo, f)); if (ouro) passos.push(f => startPremio(ouro, f)); if (coroa) passos.push(f => startPremio(coroa, f)); }
 const segue = () => { const p = passos.shift(); if (p) p(segue); else fim(); }; segue();
}
$('eGo').onclick = () => { const f = endGo; S = null; f && f(); };
$('eJor').onclick = () => { audio(); jorAbre(); }; $('eRep').onclick = () => { audio(); repAbre(); };
$('jorX').onclick = () => { $('jor').classList.add('hidden'); try { speechSynthesis.cancel(); } catch (e) {} };
$('repX').onclick = () => $('rep').classList.add('hidden');
$('repA').onclick = e => { const b = e.target.closest('button'); if (!b || !JOR || JOR.ok.rep) return; audio(); const t = b.dataset.t, tp = b.dataset.tp; JOR.ok.rep = REP_R[tp];
 say(t, { rate: 1.02, pitch: .85 }); setTimeout(() => speak(REP_R[tp]), Math.min(4200, 900 + t.length * 55));
 CL.m += 20; saveCL(); conquista('entrev'); const mt = MEUS.find(x => x.id === JOR.me); if (mt && tp === 'h') { const v = evDe(mt); v.fama = cl((v.fama || 0) + 1, 0, 40); const i = MEUS.indexOf(mt); MEUS[i].ev = v; LS.set('ita-meus', MEUS); }
 $('repA').innerHTML = `<p class="repr">${esc(REP_R[tp])}<br><b>+20 🪙</b> pela entrevista${mt && tp === 'h' ? ' · +1 de fama para o clube' : ''}</p>`; };
$('eHl').onclick = () => hlPlay();
$('eMenu').onclick = () => { netClose(); goMenu(); };
$('bPause').onclick = pauseGame; $('resume').onclick = resume;
$('quit').onclick = () => pergunta(S && S.ph !== 'end' ? 'Sair da partida? Este jogo não vai valer.' : 'Sair da partida?', 'Sair', sairPartida);
function sairPartida() { if (NET.on && pzDono === 'eu') netR({ t: 'pz', on: 0 }); pzDono = null; pzBotao(); netClose(); const m = S && S.ctx.mode, tid = S && S.ctx.tid; stopMatch(); if (m === 'tor') openHub(tid); else if (m === 'amg' || m === 'duelo') openAmg(); else if (m === 'cj') openCj(); else goMenu(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
window.onBack = () => { if (!$('opc').classList.contains('hidden')) { opcFecha(); return true; } if (NET.on && S) { const n = performance.now(); if (n - NET.backAt < 2200) { netClose(); goMenu(); } else { NET.backAt = n; setMsg('Aperte voltar de novo para sair', 1.6); } return true; } if (!$('onl').classList.contains('hidden')) { netClose(); goMenu(); return true; } if (!$('ctls').classList.contains('hidden')) { $('cOk').click(); return true; } if (S && S.lineup) { $('subBack').click(); return true; } if (S && run && !paused) { pauseGame(); return true; } if (paused && !$('subs').classList.contains('hidden')) { screen('pause'); return true; } if (paused) { resume(); return true; } if (!$('menu').classList.contains('hidden')) return false; goMenu(); return true; };
let last = 0, ck = '';
/* ================= tutorial da primeira partida ================= */
const TUTX = { 'CHUTAR': 'CHUTAR: toque rápido chuta colocado. Segure para chutar mais forte.', 'TOCAR': 'TOCAR: passe curto para o amigo mais perto.', 'PASSE FUNDO': 'PASSE FUNDO: lança a bola na frente do companheiro.', 'ELÁSTICO': 'ELÁSTICO: drible para passar pelo marcador.', 'PRESSIONAR': 'PRESSIONAR: segure para correr atrás da bola.', 'CARRINHO': 'CARRINHO: dá o bote. Por trás é falta!', 'TROCAR': 'TROCAR: passa o controle para outro jogador.' };
let TUT = null;
function tutPode() { return !LS.get('ita-tut', 0) && S && !NET.on && !S.esc && !S.coach && !S.treino && S.ctx.mode !== 'pen' && S.ph === 'ko' && run && !paused; }
function startTut() {
 const st = [{ el: $('jh'), t: 'Arraste aqui para correr com o jogador. Empurre até o fim para correr mais rápido.' }];
 for (const id of ['b1', 'b2', 'b3', 'b4']) { const e = $(id); if (!e || !e.offsetParent) continue; const tx = (e.textContent || '').toUpperCase(), k = Object.keys(TUTX).find(k => tx.includes(k)); if (k) st.push({ el: e, t: TUTX[k] }); }
 st.push({ el: null, t: 'Dribles: com a bola, deslize o dedo no lado direito da tela. Para cima: elástico. Para baixo: chapéu. Para o lado: puxada.' }, { el: $('bPause'), t: 'Pausa: aqui você faz substituições, muda os controles e vê as estatísticas.' }, { el: null, t: 'Sem a bola os botões mudam para defender: PRESSIONAR, CARRINHO e TROCAR. Bom jogo! ⚽' });
 paused = true; TUT = { st, i: 0 }; const d = document.createElement('div'); d.id = 'tut'; d.innerHTML = '<div class="tRing"></div><div class="tBox"><p></p><div><button class="tPula">Pular</button><button class="tOk">Próximo ▶</button></div></div>'; document.body.appendChild(d);
 d.querySelector('.tPula').onclick = fimTut; d.querySelector('.tOk').onclick = () => { TUT.i++; tutPasso(); }; tutPasso();
}
function tutPasso() {
 const d = $('tut'); if (!d || !TUT) return; if (TUT.i >= TUT.st.length) return fimTut(); const s = TUT.st[TUT.i], r = s.el && s.el.offsetParent ? s.el.getBoundingClientRect() : null, ring = d.querySelector('.tRing'), box = d.querySelector('.tBox');
 d.querySelector('p').textContent = s.t; d.querySelector('.tOk').textContent = TUT.i === TUT.st.length - 1 ? 'Jogar! ⚽' : 'Próximo ▶';
 if (r) { const m = 8; Object.assign(ring.style, { display: 'block', left: r.left - m + 'px', top: r.top - m + 'px', width: r.width + 2 * m + 'px', height: r.height + 2 * m + 'px' }); const cx = r.left + r.width / 2; box.style.left = Math.min(innerWidth - 300, Math.max(10, cx < innerWidth / 2 ? r.right + 20 : r.left - 310)) + 'px'; box.style.top = Math.min(innerHeight - 130, Math.max(10, r.top + r.height / 2 - 60)) + 'px'; }
 else { ring.style.display = 'none'; box.style.left = (innerWidth / 2 - 145) + 'px'; box.style.top = (innerHeight / 2 - 60) + 'px'; }
}
function fimTut() { const d = $('tut'); if (d) d.remove(); TUT = null; LS.set('ita-tut', 1); paused = false; last = performance.now(); }
function loop(ts, once) {
 let dt = Math.min(TESTE.k > 1 ? .25 : .05, (ts - last) / 1000 || 0); last = ts; gqTick(dt); if (S && S.lento > 0 && run && !paused) { S.lento -= dt; dt *= .35; } const now = ts / 1000;
 if (!TUT && tutPode()) startTut();
 if (S && run && !paused) { const dS = dt * TESTE.k, n = Math.ceil(dS / .017); for (let i = 0; i < n && run; i++) update(dS / n, now); if (S && run) { const c = clockTxt(); if (c !== ck) { ck = c; $('clk').textContent = c; } btns(); } }
 if (NET.host && S && NET.dr) netHostTx(now);
 if (NET.guest && S) netGuestFrame(dt, now);
 if (S && R && S.ph === 'cer' && (CER || PREM)) { if (PREM) premTick(dt, now); else cerTick(dt, now); corpoSyncTodos(); R.render(scene, cam); drawOv(); }
 else if (S && R && refM && S.P[0] && S.P[0].m && !(TESTE.k > 1 && (TESTE.f = (TESTE.f || 0) + 1) % 4)) { sync(dt, now); corpoSyncTodos(); R.render(scene, cam); drawOv(); if (S.fotoT && performance.now() > S.fotoT) { S.fotoT = 0; try { S.foto = R.domElement.toDataURL('image/jpeg', .62); if (S.fotoCj) { S.fotoCj = false; const c = document.createElement('canvas'), el = R.domElement; c.width = 256; c.height = Math.round(256 * el.height / el.width); c.getContext('2d').drawImage(el, 0, 0, c.width, c.height); S.cjFotos = (S.cjFotos || []).concat(c.toDataURL('image/jpeg', .6)).slice(-3); } } catch (e) {} } }
 if (!once) requestAnimationFrame(loop);
}
/* Ita FC27 — hino, torcida e narração.
   Carregado depois do game.js: usa AC, MG, NB, S, TB, opt, muted, paused, run, rnd, kickoff... */

/* ================= voz ================= */
let vozPT = null, falouEm = 0, ultimaFala = {};
function acharVoz() {
 try {
  const vs = speechSynthesis.getVoices().filter(v => /pt[-_]BR/i.test(v.lang));
  vozPT = vs.find(v => /natural|online/i.test(v.name)) || vs.find(v => /google/i.test(v.name)) || vs[0] || null;
 } catch (e) {}
}
try { acharVoz(); speechSynthesis.onvoiceschanged = acharVoz; } catch (e) {}
const vozNativa = () => { try { return !!(window.ItaVoz && ItaVoz.ok()); } catch (e) { return false; } };
function falando() { if (VOZ.cur && !VOZ.cur.paused && !VOZ.cur.ended) return true; try { return vozNativa() ? ItaVoz.busy() : speechSynthesis.speaking; } catch (e) { return false; } }
function say(t, o) {
 o = o || {}; if (muted) return; const rate = o.rate || 1.08, pitch = o.pitch || 1.0, flush = o.flush !== false;
 falouEm = performance.now();
 try {
  if (vozNativa()) { ItaVoz.speak(t, rate, pitch, flush); return; }
  const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; if (vozPT) u.voice = vozPT; u.rate = rate; u.pitch = pitch;
  if (flush) speechSynthesis.cancel(); speechSynthesis.speak(u);
 } catch (e) {}
}
// substitui o speak antigo: frases importantes, empolgadas
// botão 🔊: lê a tela em voz alta para quem ainda não sabe ler (fala mesmo com o som do jogo desligado)
function lerAlto(t) {
 t = String(t || '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\uFE0F]/gu, '').replace(/\s+/g, ' ').trim(); if (!t) return;
 try { if (vozNativa()) { ItaVoz.speak(t, 1, 1.05, true); return; } const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; if (vozPT) u.voice = vozPT; u.rate = .98; u.pitch = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
}
let FIMTXT = '';
function speak(t) { netEv('sp', t); say(t, { rate: 1.12, pitch: 1.1 }); }

/* ================= narração ================= */
// narração gravada pela família (game/v_<código>.wav, lista em voz.js); o que não foi gravado usa a voz do celular
const VOZK = { impedimento: 'impedimento', inicio: 'inicio', intervalo: 'intervalo', segundo: 'segundo', fimVit: 'fimvit', fimDer: 'fimder', fimEmp: 'fimemp', golNosso: 'gol', golDeles: 'goldeles', chute: 'chute', defesa: 'defesa', defNossa: 'defnossa', fora: 'fora', falta: 'falta', amarelo: 'amarelo', escanteio: 'escanteio', lateral: 'lateral', tiroMeta: 'tirometa', desarme: 'desarme', carrinho: 'carrinho', drible: 'drible', posse: 'posse', replay: 'replay', trinta: 'trinta', soGol: 'pengol', soGolDeles: 'pengoldeles', soDef: 'pendef', soDefDeles: 'pendefdeles', soFora: 'penfora', cavadinha: 'cavadinha', chapeu: 'chapeu', elastico: 'elastico', efeito: 'efeito', acresc: 'acresc', arrancada: 'arrancada', corte: 'corte', lancamento: 'lancamento', voleio: 'voleio', bicicleta: 'bicicleta' };
const VOZ = { cur: null, cache: {}, last: {} };
function vozArq(k, vars) {
 const pre = VOZK[k], all = window.VOZES || []; if (!pre) return null;
 const L = k === 'acresc' ? all.filter(c => c === 'acresc_' + (vars && vars.N)) : all.filter(c => c.startsWith(pre + '_'));
 if (!L.length) return null; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && L[i] === VOZ.last[k]) i = (i + 1) % L.length; VOZ.last[k] = L[i]; return L[i];
}
function vozAudio(c) { let a = VOZ.cache[c]; if (!a) { a = new Audio('v_' + c + '.wav'); a.preload = 'auto'; VOZ.cache[c] = a; } return a; }
function vozPreload() { for (const c of window.VOZES || []) vozAudio(c); }
function tocaVoz(c) {
 const a = vozAudio(c);
 try { if (VOZ.cur && VOZ.cur !== a) VOZ.cur.pause(); try { speechSynthesis.cancel(); } catch (e) {} a.currentTime = 0; a.volume = 1; const p = a.play(); if (p && p.catch) p.catch(() => {}); VOZ.cur = a; } catch (e) {}
}
const FALAS = {
 inicio: ['Rola a bola! Começa o jogo: {A} contra {B}!', 'Apita o árbitro, bola rolando!', 'Tá valendo! {A} e {B} em campo!', 'Começa a partida! Boa sorte, {A}!'],
 posse: ['Tá com {P}.', 'Lá vai {P}!', '{P} domina.', 'Bola com {P}, vai pra cima!', 'Olha {P} com ela!', '{P} puxa o contra-ataque!'],
 desarme: ['Roubou a bola!', 'Que desarme!', 'Tomou a bola dele!', 'Chegou firme e roubou!'],
 chute: ['Chutou!', 'Bateu!', 'Arriscou!', 'Soltou a bomba!', 'Lá vem o chute!'],
 defesa: ['Defendeu o goleiro!', 'Que defesa!', 'Espalmou o goleiro!', 'Pegou firme!', 'Defesaça!'],
 defNossa: ['Que defesa do nosso goleiro!', 'Salvou o goleiro!', 'Pegou! Que paredão!'],
 fora: ['Pra fora!', 'Passou perto!', 'Tirou tinta da trave!', 'Foi longe, hein!', 'Uuh, quase!'],
 golNosso: ['Gooool! Marcou {P}!', 'É gol! {P} balançou a rede!', 'Gooool do {T}! Quem fez foi {P}!', 'Que golaço! {P} não perdoa!', 'Gol! Gol! Gol! É de {P}!'],
 golDeles: ['Gol do {T2}.', 'Eles marcaram. Vamos virar!', 'Gol do adversário. Calma, ainda dá tempo!', 'Ih, tomamos um gol. Bora reagir!'],
 falta: ['Falta!', 'O juiz marcou falta.', 'Apitou o árbitro: falta!', 'Falta no lance!'],
 amarelo: ['Cartão amarelo!', 'O juiz mostra o amarelo!', 'Amarelo pra ele!'],
 escanteio: ['Escanteio!', 'Vai ter escanteio!', 'Bola pra escanteio!'],
 lateral: ['Lateral.', 'Bola pra lateral.'],
 tiroMeta: ['Tiro de meta.', 'Saiu pela linha de fundo, tiro de meta.'],
 carrinho: ['Que carrinho!', 'Carrinho perfeito!'],
 drible: ['Que drible!', 'Passou fácil!', 'Deixou pra trás!'],
 replay: ['Vamos ver de novo!', 'Olha o replay!', 'Vamos rever esse golaço!'],
 acresc: ['O juiz deu mais {N} minutos de acréscimo!', 'Placa levantada: {N} minutos de acréscimo!', 'Vai ter mais {N} minutos!'],
 intervalo: ['Fim do primeiro tempo! Intervalo!', 'O juiz apita: intervalo!', 'Termina o primeiro tempo!'],
 segundo: ['Bola rolando para o segundo tempo!', 'Começa o segundo tempo!'],
 trinta: ['Faltam trinta segundos!', 'Últimos trinta segundos!', 'Tá acabando! Trinta segundos!'],
 fimVit: ['Fim de jogo! Vitória do {T}!', 'Acabou! O {T} venceu!'],
 fimDer: ['Fim de jogo. Não deu dessa vez.', 'Acabou. Na próxima a gente vence!'],
 fimEmp: ['Fim de jogo! Empate!', 'Acabou empatado!'],
 soGol: ['Gol! Bateu muito bem!', 'Converteu!', 'Bola de um lado, goleiro do outro!'],
 soGolDeles: ['Eles marcaram.', 'Gol deles.', 'Converteram.'],
 soDef: ['Defendeu! Que goleiro!', 'Pegou! Que defesa!', 'Pegou o pênalti!'],
 soDefDeles: ['O goleiro deles defendeu!', 'Ih, defendeu o goleiro!'],
 soFora: ['Pra fora!', 'Isolou!', 'Mandou longe!'],
 impedimento: ['Impedimento!', 'Bandeira levantada! Impedimento!', 'Estava impedido!'],
 cavadinha: ['Cavadinha! Que categoria!', 'Por cima do goleiro!'],
 chapeu: ['Chapéu! Que lindo!', 'Deu um chapéu nele!'],
 elastico: ['Elástico! Que drible!'],
 arrancada: ['Que arrancada!', 'Saiu em velocidade!', 'Empurrou e foi buscar!'],
 corte: ['Cortou o marcador!', 'Que corte!', 'Freou e virou!'],
 lancamento: ['Lançamento na corrida!', 'Achou o companheiro na corrida!', 'Que passe!'],
 voleio: ['De voleio! Que pancada!', 'Pegou de primeira!'],
 bicicleta: ['DE BICICLETA! Que golaço de plástica!', 'Bicicleta! Que coisa linda!'],
 efeito: ['Que efeito na bola!', 'Bateu colocado!']
};
const PRI = { voleio: 3, bicicleta: 3, lancamento: 2, arrancada: 1, corte: 1, impedimento: 3, cavadinha: 3, chapeu: 3, elastico: 2, efeito: 2, acresc: 3, intervalo: 3, segundo: 3, inicio: 3, golNosso: 3, golDeles: 3, fimVit: 3, fimDer: 3, fimEmp: 3, chute: 2, defesa: 3, defNossa: 3, fora: 3, trinta: 2, replay: 2, soGol: 3, soGolDeles: 3, soDef: 3, soDefDeles: 3, soFora: 3, amarelo: 2, falta: 1 };
const EMPOLGA = { voleio: 1, bicicleta: 1, lancamento: 1, arrancada: 1, corte: 1, cavadinha: 1, chapeu: 1, elastico: 1, efeito: 1, golNosso: 1, chute: 1, defesa: 1, defNossa: 1, fora: 1, soGol: 1, soDef: 1, carrinho: 1, drible: 1, inicio: 1 };
const nomeP = p => p ? (nomeD(p.d) || `o camisa ${p.d.n}`) : '';
function narrate(k, vars) {
 netEv('n', k, vars);
 if (muted || !S) return; const L = FALAS[k]; if (!L) return;
 const pr = PRI[k] || 0, now = performance.now();
 if (pr < 2 && (falando() || now - falouEm < 2600)) return;
 if (pr === 2 && falando() && now - falouEm < 900) return;
 const arq = vozArq(k, vars); if (arq) { falouEm = now; tocaVoz(arq); return; }
 let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === ultimaFala[k]) i = (i + 1) % L.length; ultimaFala[k] = i;
 const mi = MYT ? S.op : S.me, ot = MYT ? S.me : S.op, v = Object.assign({ A: TB[mi].n, B: TB[ot].n, T: TB[mi].n, T2: TB[ot].n }, vars || {});
 const t = L[i].replace(/\{(\w+)\}/g, (_, x) => v[x] || '');
 say(t, EMPOLGA[k] ? { rate: 1.16, pitch: 1.12 } : { rate: 1.06, pitch: 1.0 });
}
// às vezes: só fala com essa chance
function talvez(ch, k, vars) { if (Math.random() < ch) narrate(k, vars); }

/* ================= instrumentos ================= */
let REV = null, CHB = null;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function somInit() {
 if (!AC || REV) return;
 const len = AC.sampleRate * 2.4, ir = AC.createBuffer(2, len, AC.sampleRate);
 for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
 REV = AC.createConvolver(); REV.buffer = ir; const rg = AC.createGain(); rg.gain.value = .55; REV.connect(rg).connect(MG);
}
function saida(vol, dest, wet) {
 const g = AC.createGain(); g.gain.value = vol; g.connect(dest || MG);
 if (REV && wet) { const w = AC.createGain(); w.gain.value = wet; g.connect(w).connect(REV); }
 return g;
}
// coro de torcida cantando (vozes desafinadas + formantes de vogal)
const VOG = { a: [760, 1200], o: [520, 880], u: [360, 720], e: [500, 1750], i: [320, 2200] };
const TORV = () => .55 + .65 * Math.min(1, ((SD && SD.gente) || 2300) / 2900); // mais torcida, mais alto
function coro(nota, t, dur, vol, vogal, dest) {
 vol *= TORV(); const [f1, f2] = VOG[vogal || 'o'], bus = AC.createGain(), a = AC.createBiquadFilter(), b = AC.createBiquadFilter(), out = saida(vol, dest, .5);
 a.type = b.type = 'bandpass'; a.frequency.value = f1; b.frequency.value = f2; a.Q.value = 2.2; b.Q.value = 3.5;
 const ga = AC.createGain(), gb = AC.createGain(); ga.gain.value = 1; gb.gain.value = .55;
 bus.connect(a).connect(ga).connect(out); bus.connect(b).connect(gb).connect(out);
 bus.gain.setValueAtTime(.0001, t); bus.gain.exponentialRampToValueAtTime(.5, t + .09); bus.gain.setValueAtTime(.5, t + dur * .82); bus.gain.exponentialRampToValueAtTime(.0001, t + dur + .12);
 for (let v = 0; v < 8; v++) {
  const o = AC.createOscillator(), dt0 = rnd(-34, 34); o.type = 'sawtooth'; o.frequency.value = hz(nota - (v % 3 === 0 ? 12 : 0) + (v === 7 ? 12 : 0));
  const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = rnd(4, 7); lg.gain.value = rnd(8, 16); l.connect(lg).connect(o.detune);
  const s = t + Math.random() * .1; o.detune.setValueAtTime(dt0 - rnd(40, 90), s); o.detune.linearRampToValueAtTime(dt0, s + rnd(.06, .14)); // a voz "escorrega" até a nota, como gente cantando
  o.connect(bus); o.start(s); l.start(s); o.stop(t + dur + .2); l.stop(t + dur + .2);
 }
 // ar do grito: ruído passando pelas mesmas vogais (som de muita gente gritando junto)
 { const n = AC.createBufferSource(), ng = AC.createGain(); n.buffer = NB; n.loop = true; ng.gain.value = .22; n.connect(ng).connect(bus); n.start(t, Math.random()); n.stop(t + dur + .2); }
}
function metal(nota, t, dur, vol, dest) {
 const o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
 o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = o2.frequency.value = hz(nota); o2.detune.value = 6;
 f.type = 'lowpass'; f.Q.value = 1.5; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2600, t + .05); f.frequency.exponentialRampToValueAtTime(1300, t + Math.min(dur, .4));
 g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .03); g.gain.setValueAtTime(vol * .8, t + dur * .85); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .05);
 const m = AC.createGain(); m.gain.value = .5; o2.connect(m).connect(f); o.connect(f).connect(g).connect(saida(1, dest, .35));
 o.start(t); o2.start(t); o.stop(t + dur + .1); o2.stop(t + dur + .1);
}
function suave(nota, t, dur, vol, tipo, dest) {
 const o = AC.createOscillator(), g = AC.createGain(); o.type = tipo || 'triangle'; o.frequency.value = hz(nota);
 g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(vol * .4, t + dur * .7); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
 o.connect(g).connect(saida(1, dest, .25)); o.start(t); o.stop(t + dur + .05);
}
function batida(t, tipo, vol, dest) {
 if (tipo === 'bumbo') { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + .18); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g).connect(saida(1, dest, .2)); o.start(t); o.stop(t + .32); return; }
 const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NB;
 const d = tipo === 'prato' ? 1.4 : tipo === 'palma' ? .07 : .12;
 f.type = tipo === 'palma' ? 'bandpass' : 'highpass'; f.frequency.value = tipo === 'prato' ? 5000 : tipo === 'palma' ? 1400 : 1800; f.Q.value = tipo === 'palma' ? 1.2 : .7;
 g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
 s.connect(f).connect(g).connect(saida(1, dest, tipo === 'palma' ? .4 : .2)); s.start(t, Math.random()); s.stop(t + d + .02);
}
// muita gente batendo palma ao mesmo tempo
function palmas(t, vol, dest) { for (let i = 0; i < 7; i++) batida(t + Math.random() * .035, 'palma', vol * rnd(.6, 1), dest); }

/* ================= hino do Ita FC27 (composição original) ================= */
const MEL = [[67, 1], [72, 1.5], [74, .5], [76, 1], [76, 1], [74, 1], [72, 1], [67, 1], [69, 1.5], [71, .5], [72, 1], [74, 1], [76, 3], [67, 1],
 [72, 1], [76, 1.5], [77, .5], [79, 1], [79, 1], [77, 1], [76, 1], [72, 1], [74, 1.5], [76, .5], [74, 1], [71, 1], [72, 4]];
const ACO = { C: [[60, 64, 67], 48], G: [[59, 62, 67], 43], F: [[60, 65, 69], 41], G7: [[59, 65, 67], 43] };
const HARM = ['C', 'C', 'C', 'G', 'F', 'G', 'C', 'G7', 'C', 'C', 'C', 'F', 'G', 'G7', 'C', 'C'];
let hinoG = null, hinoFim = 0;
function tocarHino() {
 audio(); if (!AC) return 0; somInit();
 const bt = 60 / 108, t0 = AC.currentTime + .15; hinoG = AC.createGain(); hinoG.gain.value = 1; hinoG.connect(MG);
 // rufar de caixa
 for (let i = 0; i < 14; i++) batida(t0 + i * .045, 'caixa', .05 + i * .006, hinoG);
 const t1 = t0 + .8; batida(t1, 'prato', .12, hinoG); batida(t1, 'bumbo', .5, hinoG);
 let t = t1; MEL.forEach(([n, d], i) => {
  metal(n, t, d * bt * .95, .07, hinoG);
  const torc = i < 4 ? .05 : .11; coro(n, t, d * bt * .98, torc, i % 3 ? 'o' : 'a', hinoG); t += d * bt;
 });
 HARM.forEach((c, i) => {
  const tt = t1 + i * 2 * bt, [ch, bs] = ACO[c];
  ch.forEach(n => suave(n, tt, 2 * bt * .95, .035, 'triangle', hinoG));
  suave(bs, tt, bt * .9, .14, 'sine', hinoG); suave(bs, tt + bt, bt * .9, .1, 'sine', hinoG);
  batida(tt, 'bumbo', .35, hinoG); batida(tt + bt, 'caixa', .07, hinoG); batida(tt + bt * 1.5, 'caixa', .04, hinoG);
 });
 const tf = t1 + 32 * bt; batida(tf, 'prato', .14, hinoG);
 hinoFim = tf + 2.6 - AC.currentTime; return hinoFim;
}
function pararHino() { if (hinoG && AC) { const g = hinoG; g.gain.setTargetAtTime(.0001, AC.currentTime, .12); setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 900); } hinoG = null; }

/* ================= cerimônia antes do jogo ================= */
function preMatch() {
 const d = tocarHino(); if (!d) { narrate('inicio'); return; }
 S.ph = 'hino'; S.pt = d; S.hinoD = d; S.cf = [];
 const fila = (t, s) => S.P.filter(p => p.team === t).forEach((p, i) => { p.x = W / 2 + s * (60 + i * 40); p.y = H / 2 + 95; p.vx = p.vy = 0; p.dir = Math.PI / 2; });
 fila(0, -1); fila(1, 1); Object.assign(S.ref, { x: W / 2, y: H / 2 + 95, vx: 0, vy: 0, dir: Math.PI / 2 });
 Object.assign(S.b, { o: null, x: W / 2, y: H / 2 - 60, vx: 0, vy: 0, h: 0 }); document.body.classList.add('hino');
 setMsg(SD.n, 3.2, (SD.p ? SD.p + ' · ' : '') + 'Toque para pular'); camSnap();
 ambOn(); setTimeout(() => S && S.ph === 'hino' && narrate('hinoAbre'), 200);
}
FALAS.hinoAbre = ['Perfilados os times para o hino!', 'Hora do hino! A torcida canta junto!'];
PRI.hinoAbre = 2;
function hinoStep(dt) {
 S.pt -= dt; if (S.msgT > 0) { S.msgT -= dt; if (S.msgT <= 0) show(['msg'], false); }
 { const u = S.hinoD ? 1 - S.pt / S.hinoD : 0, ms = [S.me, S.op].filter(id => TB[id] && TB[id].masc);
  if (u > .3 && !S.hx1 && ms.length) { S.hx1 = 1; speak(ms.map(id => 'E o mascote ' + mascNomeDe(TB[id].masc.e, TB[id].masc.n) + ' entra em campo!').join(' ')); sCrowd(.8); }
  if (u > .6 && !S.hx2) { S.hx2 = 1; const gs = [S.me, S.op].filter(temGrito); if (gs.length) { sCrowd(1); speak(gs.map(id => gritoDe(TB[id]) + ' ' + gritoDe(TB[id])).join(' ')); } } }
 for (const p of S.P) { p.vx = p.vy = 0; p.dir = Math.PI / 2; }
 const r = S.ref; r.vx = r.vy = 0; r.dir = Math.PI / 2;
 if (S.pt <= 0) fimHino(true);
}
function fimHino(natural) {
 if (!S || S.ph !== 'hino') return;
 document.body.classList.remove('hino'); if (!natural) pararHino(); else hinoG = null;
 if (natural) { sCrowd(.9); palmasLongas(2.2, .14); }
 kickoff(0); setTimeout(() => narrate('inicio'), natural ? 900 : 150);
}
function camHino() {
 const u = S.hinoD ? 1 - S.pt / S.hinoD : 0, x = -470 + 940 * cl((u - .3) / .7, 0, 1);
 // começo: vista aérea do estádio, girando devagar
 if (u < .3) { const a = -.9 + u * 3.2, r = (2300 - u * 2200) * K; return { x: Math.sin(a) * r, y: (1050 - u * 1000) * K, z: Math.cos(a) * r, lx: 0, lz: -160 }; }
 return { x, y: 50, z: 355, lx: x * .85, lz: -236 };
}
addEventListener('pointerdown', () => { if (S && S.ph === 'hino' && !paused && !NET.guest) fimHino(false); }, true);
addEventListener('keydown', e => { if (S && S.ph === 'hino' && !paused && !NET.guest && e.code !== 'KeyP') fimHino(false); }, true);

/* ================= torcida ================= */

/* ================= torcida participando: cantos, gritos e reações ================= */
// todas as melodias abaixo são originais; as palavras são gritos comuns de arquibancada
function cantaPalavras(seq, bt, vol, comBat) {
 if (!AC || muted) return 0; somInit(); const t0 = AC.currentTime + .08; let t = t0, tot = 0;
 for (const [txt, nota, d] of seq) { if (txt === '_') { t += d * bt; tot += d; continue; } if (txt === '👏') { palmas(t, vol * .7); t += d * bt; tot += d; continue; }
  const sl = silabas(txt), dd = d / sl.length; sl.forEach((x, i) => { if (x.c) consoante(t + i * dd * bt, vol * .45); coro(Array.isArray(nota) ? nota[i] || nota[nota.length - 1] : nota, t + i * dd * bt, dd * bt * .9, vol, x.v); }); t += d * bt; tot += d; }
 if (comBat) for (let i = 0; i < Math.ceil(tot); i++) { batida(t0 + i * bt, i % 2 ? 'caixa' : 'bumbo', .11 + .04 * (SD.bateria || 0)); if ((SD.bateria || 0) >= 2 && i % 2 === 0) batida(t0 + (i + .5) * bt, 'bumbo', .08); }
 cantandoAte = performance.now() + tot * bt * 1000; crowdEx = Math.max(crowdEx, .55); return tot;
}
const nomeTime = t => TB[t === 1 ? S.op : S.me].n.split(' ')[0];
// "O-lê, o-lê, o-lê... NOME, NOME!"
function cantoOle(team) { const nm = nomeTime(team); for (let r = 0; r < 2; r++) setTimeout(() => S && run && cantaPalavras([['olê', [67, 72], 1], ['olê', [67, 72], 1], ['olê', [67, 74], 1.5], ['_', 0, .5], [nm, [76, 74, 72, 72], 2], [nm, [74, 72, 71, 72], 2]], 60 / 138, team ? .06 : .1, 1), r * 8 * 60 / 138 * 1000); }
// "Eu a-cre-di-to!" quando o time está perdendo no fim
function cantoAcredito() { let k = 0; const um = () => { if (!S || !run || k++ > 4) return; const bt = 60 / (120 + k * 10); cantaPalavras([['eu', 67, .75], ['a', 67, .25], ['cre', 69, .5], ['di', 71, .5], ['to', 72, 1.5], ['_', 0, .5]], bt, .11, 1); setTimeout(um, 4 * bt * 1000); }; um(); }
// "Ra-ça! Ra-ça!" com bumbo
function cantoRaca() { cantaPalavras([['raça', [69, 67], 1], ['👏', 0, .5], ['👏', 0, .5], ['raça', [69, 67], 1], ['👏', 0, .5], ['👏', 0, .5], ['raça', [69, 67], 1], ['raça', [69, 67], 1], ['raça', [72, 69], 2]], 60 / 126, .11, 1); }
// "O-lé!" a cada toque quando o time troca muitos passes
let oleAte = 0;
function ole() { const now = performance.now(); if (!AC || muted || now < oleAte) return; oleAte = now + 650; somInit(); const t = AC.currentTime + .02, v = .13; consoante(t + .17, v * .3); coro(64, t, .16, v, 'o'); coro(69, t + .17, .5, v * 1.1, 'e'); crowdEx = Math.max(crowdEx, .7); }
// vaia: muita gente fazendo "uuuu" grave
function vaia() { if (!AC || muted) return; somInit(); const t = AC.currentTime + .05; for (let k = 0; k < 3; k++) coro(55 - k * 2, t + k * .35, 1.6, .07, 'u'); noise(2.2, 300, .6, .05, 'lowpass', .3); }
// grito de gol: um "ôôô" enorme com bumbo e palmas
function torcidaGol() { if (!AC || muted) return; somInit(); const t = AC.currentTime + .05; coro(67, t, 2.6, .12, 'o'); coro(72, t + .2, 2.4, .09, 'o'); coro(60, t + .3, 2.2, .08, 'a'); for (let i = 0; i < 8; i++) batida(t + .4 + i * .3, i % 2 ? 'caixa' : 'bumbo', .18); palmasLongas(2.4, .09); }
// a ola: a onda dá a volta no estádio com um "uuuôôô" subindo
function comecaOla() { if (!S || S.ola && performance.now() < S.ola.ate) return; S.ola = { t0: performance.now(), ate: performance.now() + 9000 }; if (!AC || muted) return; somInit(); const t = AC.currentTime + .1; for (let k = 0; k < 2; k++) { coro(60, t + k * 4.3, 1.6, .08, 'u'); coro(67, t + k * 4.3 + 1.4, 2.4, .1, 'o'); } setMsg('🌊 Olha a ola!', 1.8, 'A torcida está fazendo a onda'); }
function palmasLongas(dur, vol) { netEv('pl', dur, vol); if (!AC) return; const t0 = AC.currentTime; for (let x = 0; x < dur; x += .05) palmas(t0 + x + Math.random() * .05, vol * (1 - x / dur * .6)); }
// "uuuh!" de lance perdido
function uhh() {
 netEv('uh');
 if (!AC || muted) return; somInit(); const t = AC.currentTime + .02;
 coro(64, t, .45, .12, 'u'); coro(60, t + .35, .9, .1, 'u');
 const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NB; s.loop = true; f.type = 'bandpass'; f.Q.value = .8;
 f.frequency.setValueAtTime(350, t); f.frequency.linearRampToValueAtTime(700, t + .35); f.frequency.linearRampToValueAtTime(380, t + 1.3);
 g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .3); g.gain.exponentialRampToValueAtTime(.0001, t + 1.4);
 s.connect(f).connect(g).connect(MG); s.start(t, Math.random()); s.stop(t + 1.5);
}
// cantos da torcida (melodias originais) com palmas
const CANTOS = [
 { m: [[67, .5], [67, .5], [67, .5], [64, 1.5], [67, .5], [67, .5], [67, .5], [64, 1.5], [69, .5], [67, .5], [65, .5], [64, .5], [62, 1], [60, 1]], v: 'o' },
 { m: [[72, 1], [72, .5], [72, .5], [74, 1], [72, 1], [67, 1], [67, .5], [69, .5], [71, 1], [72, 2]], v: 'a' },
 { m: [[64, .5], [64, .5], [67, 1], [64, .5], [64, .5], [67, 1], [64, .5], [65, .5], [67, .5], [69, .5], [67, 2]], v: 'e' }
];
function canto() {
 netEv('ca');
 if (!AC || muted) return; somInit(); const c = CANTOS[Math.floor(Math.random() * CANTOS.length)], bt = 60 / 128; let t = AC.currentTime + .1, tot = 0;
 for (const [n, d] of c.m) { coro(n, t, d * bt * .95, .09, c.v); t += d * bt; tot += d; }
 const t0 = AC.currentTime + .1; for (let i = 0; i < Math.ceil(tot); i++) { palmas(t0 + i * bt, .05); batida(t0 + i * bt, 'bumbo', .14); }
}
// batucada: "pa-pa pa-pa-pa"
function batucada() {
 netEv('bt');
 if (!AC || muted) return; const bt = 60 / 120, t0 = AC.currentTime + .1, R = [0, .5, 1.5, 2, 2.5];
 for (let rep = 0; rep < 3; rep++) for (const x of R) { palmas(t0 + (rep * 4 + x) * bt, .07); batida(t0 + (rep * 4 + x) * bt, 'bumbo', .16); }
 coro(67, t0 + 12 * bt, .9, .1, 'e');
}
// cantos com o nome do time: as sílabas viram vogais cantadas pelo coro, com consoante e bumbo
function silabas(nome) {
 const w = nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, ''), out = [];
 const re = /[^aeiou ]*[aeiou]+(?:[nmrsl](?![aeiou]))?/g; let m;
 while ((m = re.exec(w))) { const v = m[0].match(/[aeiou]/)[0]; out.push({ v: v === 'i' ? 'i' : v, c: /^[^aeiou]/.test(m[0]) }); }
 return out.length ? out.slice(0, 5) : [{ v: 'o', c: false }];
}
function consoante(t, vol) { if (!AC) return; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NB; f.type = 'highpass'; f.frequency.value = 2400; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .06); s.connect(f).connect(g).connect(MG); s.start(t, Math.random()); s.stop(t + .08); }
const CANTOS_NOME = [
 // "ô-ô-ô... NOME!" (3x)
 (sl, bt, t, ch) => { for (let r = 0; r < 3; r++) { const t0 = t + r * 8 * bt; ch(67, t0, 1, 'o'); ch(67, t0 + bt, 1, 'o'); ch(69, t0 + 2 * bt, 2, 'o'); sl.forEach((x, i) => ch([72, 71, 69, 67, 67][i], t0 + (4 + i * (4 / sl.length)) * bt, 4 / sl.length, x.v, x.c)); } return 24; },
 // "Va-mos, va-mos, NOME!" (2x)
 (sl, bt, t, ch) => { for (let r = 0; r < 2; r++) { const t0 = t + r * 8 * bt; ch(64, t0, .5, 'a', 1); ch(67, t0 + .5 * bt, 1, 'o', 1); ch(64, t0 + 2 * bt, .5, 'a', 1); ch(67, t0 + 2.5 * bt, 1, 'o', 1); sl.forEach((x, i) => ch([69, 71, 72, 72, 72][i], t0 + (4 + i * .75) * bt, i === sl.length - 1 ? 2 : .75, x.v, x.c)); } return 16; },
 // "NOME! (palma palma palma)" chamada e resposta (4x)
 (sl, bt, t, ch) => { for (let r = 0; r < 4; r++) { const t0 = t + r * 4 * bt; sl.forEach((x, i) => ch(r % 2 ? 67 : 72, t0 + i * .5 * bt, .5, x.v, x.c)); for (const k of [2, 2.5, 3]) palmas(t0 + k * bt, .09); } return 16; }
];
function cantoNome(team, nome) {
 if (!nome) netEv('cn', team);
 if (nome && S) setMsg(`📣 A torcida canta: ${String(nome).split(' ')[0].toUpperCase()}!`, 3.2);
 if (!AC || muted || !S) return; somInit(); const nm = nome ? String(nome).split(' ')[0] : TB[team === 1 ? S.op : S.me].n.split(' ')[0], sl = silabas(nm), bt = 60 / 132, t = AC.currentTime + .1, vol = team === 1 ? .06 : .1;
 const ch = (n, at, d, v, c) => { if (c) consoante(at, vol * .5); coro(n, at, d * bt * .92, vol, v); };
 const tot = CANTOS_NOME[Math.random() * CANTOS_NOME.length | 0](sl, bt, t, ch);
 for (let i = 0; i < tot; i++) batida(t + i * bt, i % 2 ? 'caixa' : 'bumbo', .12);
 crowdEx = Math.max(crowdEx, team === 1 ? .3 : .6); cantandoAte = performance.now() + tot * bt * 1000;
}
let proxCanto = 0, cantandoAte = 0;
setInterval(() => {
 if (!S || !run || paused || muted || !AC) return; const now = performance.now();
 if (now < cantandoAte) crowdEx = Math.max(crowdEx, .55);
 if (S.ph !== 'play') return;
 if (!proxCanto) proxCanto = now + rnd(5000, 9000);
 if (now > proxCanto) { const bat = (SD.bateria == null ? 1 : SD.bateria) + (S.classico ? 1 : 0), fimJogo = S.half === 2 && S.t > S.dur * .8, dif = S.score[0] - S.score[1];
   if (fimJogo && dif === -1 && !S.acred) { S.acred = true; cantoAcredito(); proxCanto = now + rnd(16000, 22000); return; }
   if (dif >= 2 && Math.random() < .3) { comecaOla(); proxCanto = now + rnd(11000, 16000); return; }
   const r2 = Math.random(); if (r2 < .14) { cantoOle(0); proxCanto = now + rnd(14000, 20000) - bat * 3000; return; } if (r2 < .24) { cantoRaca(); proxCanto = now + rnd(13000, 19000) - bat * 3000; return; } if (r2 < .3 && dif >= 0) { comecaOla(); proxCanto = now + rnd(12000, 17000); return; }
   const r = Math.random(); if (S.cjGm && CJ && r < .3) cantoNome(0, CJ.nome); else if (r < .55) cantoNome(0); else if (r < .7) cantoNome(1); else (Math.random() < .5 ? canto : batucada)(); proxCanto = now + rnd(13000, 21000) - bat * 3000; }
 const falta = (S.half === 2 && S.add != null ? S.dur + S.add * S.dur / 90 : 1e9) - S.t; if (falta < 30 && falta > 28.5 && !S.avisou30) { S.avisou30 = true; narrate('trinta'); }
}, 500);

/* ================= reações (chamadas pelo game.js) ================= */
function onShot(p) { talvez(p.team === 0 ? .75 : .45, 'chute'); }
function onSave(gk) { if (gk.team === 0) { narrate('defNossa'); palmasLongas(1.2, .1); } else { narrate('defesa'); uhh(); } }
function onMiss(p) { if (!p) return; narrate('fora'); if (p.team === 0) uhh(); }
function onPause() { if (S && S.ph === 'hino') { pararHino(); S.pt = 0; } }

window.ita = { estFoto(d, pos, look, sul) { if (!R) init3D(); const T = THREE; if (d && d.f) d = estDeTime({ id: 'tst', n: 'Teste', c1: '#c8102e', c2: '#ffffff', est: d }); if (typeof d === 'string') d = ESTB[d] || estDeTime(MEUS.find(t => 'e_' + t.id === d) || {}); const esc = [pRoot, ballM, ringM, coneM, tgtM, arrowG, FKM, CKM, ...MASCM].filter(Boolean); esc.forEach(o => o.visible = false); buildStadium(d); setLight(d.luz === 'auto' ? 'dia' : d.luz); if (sul) { STANDS.s.visible = true; } else { if (SG) SG.userData.S.forEach(o => o.visible = false); } const w = 800, h = 450, c3 = new T.PerspectiveCamera(42, w / h, 10, 9000 * K); c3.position.set(...pos); c3.lookAt(...look); const sz = new T.Vector2(); R.getSize(sz); const pr = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(w, h, false); R.render(scene, c3); const u = R.domElement.toDataURL('image/jpeg', .8); R.setPixelRatio(pr); R.setSize(sz.x, sz.y, false); SDid = ''; return u; }, get S() { return S; }, bt: L => BIOTIPOS.indexOf(biotipo(L)),
 posa(tipo, t, ang, md) { // teste: foto de lado de uma pose de disputa
  if (!fotoPronta()) return ''; const T = THREE, m = mkBody({ tex: shirtTex('#d62828', '#fff', 's', '#fff', 7), shorts: '#fff', sock: '#d62828', sleeve: '#d62828', collar: '#fff', skin: '#c68642', look: Object.assign(lookPadrao('x7'), md ? { md, barba: 'nada' } : {}) });
  const p = { d: { n: 7 }, dir: 0, ph: 0, slide: 0, fall: 0, lunge: 0, stun: 0 }; if (tipo === 'lev') { p.slide = 1; animBody(m, W / 2, H / 2, 0, 0, .016, p); disputaPose(m, p, .2, 0); p.slide = 0; p.fall = .45; }
  else p[tipo] = tipo === 'fall' ? .7 : tipo === 'lunge' ? .28 - t : 1;
  animBody(m, W / 2, H / 2, 0, tipo === 'lunge' ? 300 : 0, .016, p); m.g.position.set(0, 0, 0); m.g.rotation.y = ang == null ? Math.PI / 2 : ang; disputaPose(m, p, tipo === 'lunge' ? .016 : t, 0);
  if (tipo.startsWith('sv:')) { const k = tipo.slice(3).replace('!', ''); p.sv = { k, t, at: .3, pal: tipo.endsWith('!') }; p.hands = t > .3 && k !== 'esp' && !p.sv.pal; svPose(m, p); }
  if (tipo.startsWith('fim:')) { const S0 = S; if (!S) S = {}; const sf = S.soFim; S.soFim = { w: tipo === 'fim:w' ? 0 : 1, t }; p.team = 0; p.vx = p.vy = 0; p.role = ''; p.fk = +tipo.slice(5) || 0; fimPose(m, p, t * 3); S.soFim = sf; S = S0; }
  corpoSync(m);
  const c = FOTO.cm, sv = c.position.clone(); FOTO.r.setSize(360, 240, false); c.aspect = 1.5; c.fov = 40; c.position.set(0, 22, 110); c.lookAt(0, 16, 0); c.updateProjectionMatrix();
  const ch = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshStandardMaterial({ color: '#2f8a3a' })); ch.rotation.x = -Math.PI / 2; ch.position.y = -3.3; FOTO.sc.add(ch); FOTO.sc.add(m.g);
  FOTO.r.render(FOTO.sc, c); const u = FOTO.c.toDataURL(); FOTO.sc.remove(m.g); FOTO.sc.remove(ch);
  FOTO.r.setSize(192, 192, false); c.aspect = 1; c.fov = 17; c.position.copy(sv); c.lookAt(0, 44.6, 0); c.updateProjectionMatrix(); return u;
 }, rosto: (L, px) => rostoURL(L, px), get lendas() { return lendas(); }, falta(a, b, s, bh) { foul(a, b, s, bh); }, gol(t) { goal(t); }, fim() { finishMatch(); }, cava() { if (S && S.b.o) shotChip(S.b.o); }, kit(o) { if (!S) return; Object.assign(S.k[0], o); for (const p of S.P) { if (p.m) { pRoot.remove(p.m.g); disposeTree(p.m.g); } p.m = playerMesh(p); pRoot.add(p.m.g); } }, cruza(x, y) { if (S && S.sp && S.sp.taker) { S.ph = 'play'; ckCross(S.sp.taker, x, y); S.sp = null; } }, get cena() { return scene; }, get masc() { return MASCM; }, klog: KLOG, passa(a, b) { passTo(a, b); }, fimTorneio(top) { startCer({ top, nome: 'Teste' }, () => {}); }, premio(tipo, id, i) { const d = cerRoster(id).find(q => q.ri === i) || applyElen(TB[id], mkRoster(TB[id]))[i]; startPremio({ tipo, id, d, nome: nomeD(d) || 'Craque', sub: 'teste', fala: 'teste' }, () => {}); }, prop: L => proporcao(L), faltaDireta(x, y, t) { S.sp = { type: 'fk', team: t || 0, x, y, off: null }; S.ph = 'foul'; S.pt = .1; }, fkChute(yG, pw) { const tk = S.sp && S.sp.taker; if (tk && S.b.o === tk) fkKick(tk, yG, pw); }, chuteGk(h, sp) { const g = S.P.find(q => q.role === 'gk' && q.team === 1), p = S.P.find(q => q.team === 0 && q.role !== 'gk'); if (!g || !p) return; const b = S.b; g.x = W - 45; g.y = H / 2; g.vx = g.vy = 0; g.dv = g.sv = null; p.x = W - 330; p.y = H / 2 + 6; b.o = p; b.x = p.x + 10; b.y = p.y; const t = 270 / (sp || 650); kick(p, W, H / 2 + 4, sp || 650, h < 3 ? 0 : (h + 475 * t * t) / t); return { sv: g.sv }; }, gk1: () => { const g = S.P.find(q => q.role === 'gk' && q.team === 1); return g && { sv: g.sv && g.sv.k, hands: !!g.hands, bo: S.b.o === g }; }, penChute(ly, pw) { const tk = S.sp && S.sp.taker; if (tk && S.b.o === tk) { penKick(tk, ly, pw); spEnd(); } }, gkMeio(v) { S.gkSel = 0; S.forcaMeio = v; }, forca(l) { CORPO.forca = l; }, modelo: L => (corpoPrep(), modeloDe(L).nome), get dbg() { return { cam, R, scene }; }, luz(m) { LIGHT.mode = ""; setLight(m); }, get voz() { return VOZ; }, narra(k, v) { narrate(k, v); }, canto: t => cantoNome(t), step(t) { for (let i = 0; i < t / .017; i++) if (S) update(.017, performance.now()); return clockTxt(); },
 // testes: um quadro completo (simulação + rede + desenho) sem depender do requestAnimationFrame
 frame(dt) { const ts = (last || performance.now()) + dt * 1000; loop.call(null, ts, true); } };
// o app Android só aplica atualização baixada quando o menu está na tela
window.itaPodeAtualizar = () => !$("menu").classList.contains("hidden");
/* ================= tela de controles ================= */
let ctlBack = 'menu', ctlTab = 'a';
const CYC = { jm: [['livre', 'Livre'], ['fixo', 'Fixo']], cam: [['tv', 'TV (moderna)'], ['tvlonge', 'TV distante'], ['longe', 'Bem de longe'], ['perto', 'Perto'], ['normal', 'Normal'], ['alta', 'Alta']], gk: [['auto', 'Automático'], ['eu', 'Eu controlo']], pen: [['normal', 'Normal'], ['frontal', 'Frontal']] };
function applyCtl() { const c = ctlOpt(), r = document.documentElement.style; r.setProperty('--bs', c.sz); r.setProperty('--bo', c.op); }
function renderCtl() {
 const c = ctlOpt();
 document.querySelectorAll('#ctls .cyc').forEach(b => { const L = CYC[b.dataset.k]; b.textContent = (L.find(x => x[0] === c[b.dataset.k]) || L[0])[1]; });
 $('rOp').value = Math.round(c.op * 100); $('vOp').textContent = c.op.toFixed(2); $('rSz').value = Math.round(c.sz * 100); $('vSz').textContent = c.sz.toFixed(2);
 $('tA').classList.toggle('sel', ctlTab === 'a'); $('tD').classList.toggle('sel', ctlTab === 'd'); btnHTML(ctlTab, $('cPrev')); applyCtl();
}
function openCtl(from) { ctlBack = from; ctlTab = 'a'; renderCtl(); screen('ctls'); }
$('mCtl').onclick = () => openCtl('menu');
// opções da partida: painel por cima da tela inicial ou da escolha de times
const opcResumo = () => { const e = ESTADIOS.find(x => x.id === opt.est); $('pkOpcS').textContent = `${DIFF[opt.d] ? DIFF[opt.d].n : ''} · ${opt.m} min · ${e ? e.n : 'Sorteio'}`; };
const opcAbre = () => { renderMenu(); $('opc').classList.remove('hidden'); $('opc').scrollTop = 0; };
const opcFecha = () => { $('opc').classList.add('hidden'); opcResumo(); };
$('mConq').onclick = () => { renderConq(); screen('conq'); };
let FIGDE = 'menu';
function openFig(de) {
 audio(); FIGDE = de || 'menu'; const C = (CL.cards || []).slice(), tot = pool().length; if (C.length >= 10) conquista('fig10'); if (C.length >= 50) conquista('fig50');
 $('figN').textContent = `${C.length} de ${tot}`;
 const gr = {}; C.forEach((c, i) => { const k = c.h ? '★' : c.t || '?'; (gr[k] = gr[k] || []).push([c, i]); });
 const nm = k => TB[k] ? TB[k].n : k, ks = Object.keys(gr).sort((a, b) => a === '★' ? -1 : b === '★' ? 1 : nm(a).localeCompare(nm(b)));
 $('figG').innerHTML = C.length ? ks.map(k => `<div class="fgp"><h3>${k === '★' ? '🌟 Lendas' : TB[k] ? `${shield(TB[k])} ${esc(TB[k].n)}` : 'Outros'} <small>${gr[k].length}</small></h3><div class="fgg">${gr[k].sort((x, y) => y[0].ovr - x[0].ovr).map(([c, i]) => `<div class="fig" data-i="${i}">${cardHTML(c)}</div>`).join('')}</div></div>`).join('')
  : '<p class="hint" style="text-align:center;margin-top:30px">Seu álbum está vazio! Compre jogadores no 🛒 Mercado ou ganhe no 🎁 Prêmio do dia para colar figurinhas aqui.</p>';
 screen('fig');
}
$('figG').onclick = e => { const d = e.target.closest('.fig'); if (!d) return; const c = CL.cards[+d.dataset.i]; if (!c) return; const t = TB[c.t]; speak(`${c.nome || 'Camisa ' + c.n}${t ? ', do ' + t.n : ''}. Força ${c.ovr}.`); d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); };
$('figBack').onclick = () => { if (FIGDE === 'mer') $('mMer').click(); else if (FIGDE === 'conq') { renderConq(); screen('conq'); } else goMenu(); };
$('merFig').onclick = () => openFig('mer'); $('cqFig').onclick = () => openFig('conq'); $('cqTrof').onclick = () => openTrof('conq'); $('compTrof').onclick = () => openTrof('comp');
$('cqG').onclick = e => { const d = e.target.closest('.cq'); if (!d) return; const c = CONQ[+d.dataset.i], tem = cqLe()[c[0]]; document.querySelectorAll('.cq.fala').forEach(x => x.classList.remove('fala')); d.classList.add('fala'); speak(`${c[2]}. ${c[3]}. ${tem ? 'Você já ganhou essa medalha!' : 'Você ainda não ganhou essa.'}`); }; $('cqBack').onclick = goMenu;
const treIni = bp => { $('trePop').classList.add('hidden'); const me = TB[LS.get('ita-last', 'fla')] ? LS.get('ita-last', 'fla') : 'fla', g = TB[me].g, ops = TEAMS.filter(t => t.g === g && t.id !== me); startMatch(me, (ops[Math.floor(Math.random() * ops.length)] || TEAMS.find(t => t.id !== me)).id, { mode: 'treino', bp: bp === 1, gk: bp === 2 }); };
$('mTre').onclick = () => { audio(); $('trePop').classList.remove('hidden'); };
$('treA').onclick = () => treIni(0); $('treB').onclick = () => treIni(1); $('treC').onclick = () => treIni(2); $('treX').onclick = () => $('trePop').classList.add('hidden');
$('opTut').onclick = () => { LS.set('ita-tut', 0); opcFecha(); $('opTut').textContent = '✔ O tutorial aparece na próxima partida'; };
$('mOpc').onclick = opcAbre; $('pkOpc').onclick = opcAbre; $('opBack').onclick = opcFecha; $('opOk').onclick = opcFecha; opcResumo(); $('pCtl').onclick = () => openCtl('pause');
$('tA').onclick = () => { ctlTab = 'a'; renderCtl(); }; $('tD').onclick = () => { ctlTab = 'd'; renderCtl(); };
document.querySelectorAll('#ctls .cyc').forEach(b => b.onclick = () => { const k = b.dataset.k, L = CYC[k], i = L.findIndex(x => x[0] === ctlOpt()[k]); ctlOpt()[k] = L[(i + 1) % L.length][0]; renderCtl(); });
$('rOp').oninput = e => { ctlOpt().op = e.target.value / 100; renderCtl(); };
$('rSz').oninput = e => { ctlOpt().sz = e.target.value / 100; renderCtl(); };
$('cReset').onclick = () => pergunta('Voltar os botões para o jeito padrão? O que você arrumou vai sumir.', 'Restaurar', () => { opt.ctl = null; ctlOpt(); renderCtl(); });
$('cOk').onclick = () => { saveOpt(); applyCtl(); lastMode = ''; if (ctlBack === 'pause' && S) screen('pause'); else goMenu(); };
/* ================= online com amigo =================
   Conexão direta entre os aparelhos (WebRTC). O servidor gratuito do PeerJS só
   apresenta um ao outro pelo código da sala. Quem cria a sala roda a partida
   (time 0) e manda o estado; o amigo (time 1) manda os comandos e só desenha. */
const NET_ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }];
const NET_PFX = 'itadabola-sala-';
// roda o humano do convidado usando os comandos que chegaram dele
function asGuest(fn) {
 const R = NET.rin, sH = Object.assign({}, HOLD), sp = S.press, sr = S.rels, sc = S.ctrl, sa = S.aim, si = S.idle;
 for (const k in HOLD) HOLD[k] = R.hold[k] || null;
 S.press = R.press; S.rels = R.rels; S.ctrl = S.ctrl2; S.aim = S.aim2 || null; S.idle = S.idle2 || 0; GV = R.v; HUMT = CT2(); NET.gRun = true; NET.gSc = sc;
 try { fn(); } finally { S.ctrl2 = S.ctrl; S.aim2 = S.aim; S.idle2 = S.idle; Object.assign(HOLD, sH); S.press = sp; S.rels = sr; S.ctrl = sc; S.aim = sa; S.idle = si; GV = null; HUMT = 0; NET.gRun = false; NET.gSc = null; }
}
const netSt = (t, err) => { const e = $('onSt'); e.textContent = t; e.style.color = err ? '#ff8a8a' : ''; };
function netR(m) { try { if (NET.dr && NET.dr.readyState === 'open') NET.dr.send(JSON.stringify(m)); } catch (e) {} }
function netU(m) { try { const c = NET.du && NET.du.readyState === 'open' ? NET.du : NET.dr; if (c && c.readyState === 'open') c.send(JSON.stringify(m)); } catch (e) {} }
function netClose() {
 const was = NET.on; NET.on = NET.host = NET.guest = NET.coop = false; NET.stM = null; NET.gs = null; NET.gok = false; MYT = 0; NET.snap = null; NET.hi = null; if (pzDono) { pzDono = null; pzBotao(); }
 try { NET.dr && NET.dr.close(); } catch (e) {} try { NET.pc && NET.pc.close(); } catch (e) {} try { NET.ws && NET.ws.close(); } catch (e) {}
 NET.ws = NET.pc = NET.dr = NET.du = null; NET.cq = []; NET.evq = []; clearInterval(NET.hb); clearTimeout(NET.to);
 return was;
}
function netFail(msg) {
 const inGame = !!S; netClose();
 if (inGame) { stopMatch(); renderMenu(); }
 openOnl(); netSt(msg, true);
}
// sinalização pelo servidor do PeerJS (protocolo simples em JSON)
function netSignal(id, onOpen) {
 const ws = new WebSocket(`wss://0.peerjs.com/peerjs?key=peerjs&id=${id}&token=${Math.random().toString(36).slice(2)}&version=1.5.4`);
 NET.ws = ws; NET.id = id;
 ws.onopen = () => { NET.hb = setInterval(() => { try { ws.send(JSON.stringify({ type: 'HEARTBEAT' })); } catch (e) {} }, 5000); };
 ws.onmessage = async ev => {
  let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
  if (m.type === 'OPEN') onOpen();
  else if (m.type === 'ID-TAKEN') { if (NET.host) { clearInterval(NET.hb); ws.onclose = null; ws.close(); const c = NET.coop, ad = NET.adv; netCreate(c); if (c) { NET.adv = ad; onBigHTML(); } } else netFail('Tente de novo.'); }
  else if (m.type === 'ERROR') netFail('Não consegui falar com o servidor. Confira a internet.');
  else if (m.type === 'EXPIRE') { if (NET.guest && !NET.dr) netFail('Sala não encontrada. Confira o código.'); }
  else if (m.type === 'OFFER' && NET.host && !NET.pc) {
   NET.peer = m.src; const pc = netPC(); await pc.setRemoteDescription(m.payload.sdp); netFlush(); const a = await pc.createAnswer(); await pc.setLocalDescription(a);
   netWS({ type: 'ANSWER', dst: m.src, payload: { sdp: pc.localDescription, type: 'data', connectionId: m.payload.connectionId } });
   netSt('Amigo chegando...');
  }
  else if (m.type === 'ANSWER' && NET.guest && NET.pc) { await NET.pc.setRemoteDescription(m.payload.sdp); netFlush(); }
  else if (m.type === 'CANDIDATE' && m.payload && m.payload.candidate) { if (NET.pc && NET.pc.remoteDescription) { try { await NET.pc.addIceCandidate(m.payload.candidate); } catch (e) {} } else (NET.cq = NET.cq || []).push(m.payload.candidate); }
 };
 ws.onerror = () => {}; ws.onclose = () => { clearInterval(NET.hb); if ((NET.host || NET.guest) && !NET.dr) netFail('A conexão com o servidor caiu. Tente de novo.'); };
}
async function netFlush() { const q = NET.cq || []; NET.cq = []; for (const c of q) { try { await NET.pc.addIceCandidate(c); } catch (e) {} } }
const netWS = m => { try { NET.ws.send(JSON.stringify(m)); } catch (e) {} };
function netPC() {
 const pc = new RTCPeerConnection({ iceServers: NET_ICE }); NET.pc = pc;
 pc.onicecandidate = e => { if (e.candidate) netWS({ type: 'CANDIDATE', dst: NET.peer, payload: { candidate: e.candidate, type: 'data', connectionId: 'ita' } }); };
 pc.ondatachannel = e => netChan(e.channel);
 pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') netFail('A conexão com o amigo caiu.'); };
 return pc;
}
function netChan(ch) {
 if (ch.label === 'u') { NET.du = ch; ch.onmessage = e => netRx(e.data); return; }
 NET.dr = ch; ch.onmessage = e => netRx(e.data);
 ch.onopen = () => { NET.on = true; clearTimeout(NET.to); if (NET.guest) { netR({ t: 'hi', team: PKO.me, tb: tbEnvia(PKO.me), e: ELEN[PKO.me] || null }); netSt('Conectado! O jogo já vai começar...'); } else netSt('Amigo conectado!'); };
 ch.onclose = () => { if (NET.on) netFail('Seu amigo saiu da partida.'); };
 if (ch.readyState === 'open') ch.onopen();
}
/* juntos contra a máquina: adversário sorteado entre times parecidos (dá para trocar) */
function advSorteia() { const gs = grupo(PKO.me).filter(t => t.id !== PKO.me && t.id !== NET.adv); return shuffle(gs.length ? gs : TEAMS.filter(t => t.id !== PKO.me && t.g !== 'm'))[0].id; }
function onBigHTML() { $('onBig').innerHTML = `<small>Código da sala</small><b>${NET.code}</b><small>Passe este código para o seu amigo</small>` + (NET.coop ? `<div class="oncoop"><span>🤝 Vocês dois jogam pelo <b>${esc(TB[PKO.me].n)}</b> contra a máquina:</span><button class="eqt" id="onAdv">${shield(TB[NET.adv])}<span>${esc(TB[NET.adv].n)}</span><b>🎲</b></button></div>` : ''); }
function netCreate(coop) {
 netClose(); NET.host = true; NET.coop = !!coop; if (coop) NET.adv = advSorteia(); NET.code = String(10000 + Math.floor(Math.random() * 90000));
 $('onW').classList.add('hidden'); $('onBig').classList.remove('hidden'); onBigHTML();
 netSt('Abrindo a sala...');
 netSignal(NET_PFX + NET.code, () => netSt('Esperando o amigo entrar...'));
}
function netJoin(code) {
 if (!/^\d{5}$/.test(code)) { netSt('O código tem 5 números.', true); return; }
 netClose(); NET.guest = true; NET.peer = NET_PFX + code; netSt('Procurando a sala...');
 netSignal('itadabola-c' + Math.random().toString(36).slice(2, 10), async () => {
  const pc = netPC(); netChan(pc.createDataChannel('r', { ordered: true })); netChan(pc.createDataChannel('u', { ordered: false, maxRetransmits: 0 }));
  const o = await pc.createOffer(); await pc.setLocalDescription(o);
  netWS({ type: 'OFFER', dst: NET.peer, payload: { sdp: pc.localDescription, type: 'data', connectionId: 'ita', label: 'ita', reliable: true, serialization: 'raw' } });
  NET.to = setTimeout(() => { if (!NET.on) netFail('Não achei a sala. Confira o código e se o amigo está com a sala aberta.'); }, 20000);
 });
}
// ---- anfitrião ----
function netHostTx(now) {
 // o convidado ainda não confirmou o início: manda de novo (no celular a 1ª mensagem às vezes se perde)
 if (NET.stM && !NET.gok && now - NET.stAt > 1.2) { NET.stAt = now; netR(NET.stM); }
 if (NET.evq.length) { netR({ t: 'e', e: NET.evq }); NET.evq = []; }
 if (now - NET.lastTx < 1 / 30) return; NET.lastTx = now;
 const b = S.b, r = S.ref, ix = p => p ? S.P.indexOf(p) : -1, f2 = v => Math.round(v * 100) / 100;
 const sig = S.P.map(p => p.team + ':' + p.d.n).join(',') + '|' + S.subs;
 if (sig !== NET.sig) { NET.sig = sig; netR({ t: 'ro', P: S.P.map(p => [p.team, p.d.n, p.role, p.hx, p.hy]), bn: S.bench.map(b => b.map(d => d.n)), sb: S.subs }); }
 const A = S.aim2;
 netU({ t: 's', q: ++NET.seq, ph: S.ph,
  P: S.P.map(p => [p.x | 0, p.y | 0, f2(p.dir), p.vx | 0, p.vy | 0, p.ka > 0 ? f2(p.ka) : 0, p.lunge > 0 ? 1 : 0, p.ped > 0 ? f2((p.pedS > 0 ? 10 : 20) + p.ped) : p.burst > 0 ? 1 : 0, p.slide > 0 ? 1 : 0, p.fall > 0 ? 1 : 0, p.stun > 0 ? 1 : 0, p.dv ? [f2(p.dv.t), p.dv.dur, p.dv.y | 0, p.dv.side] : 0, p.hands ? 1 : 0, f2(p.d.sta)]),
  b: [b.x | 0, b.y | 0, f2(b.h), b.vx | 0, b.vy | 0, ix(b.o)], r: [r.x | 0, r.y | 0, f2(r.dir), r.vx | 0, r.vy | 0, f2(r.cardT), r.col],
  sc: S.score, clk: clockTxt(), sent: S.sent, c1: ix(S.ctrl), c2: ix(S.ctrl2), lg: S.lastGoal, hf: S.half || 1, lf: S.lnF && S.lnF.t > 0 ? [S.lnF.i, f2(S.lnF.t)] : 0, cel: S.cel && S.ph === 'goal' ? [ix(S.cel.p), S.cel.k, f2(S.cel.t), S.cel.a] : 0,
  a2: A ? [A.k, f2(A.pw), f2(A.dx), f2(A.dy), ix(A.tgt)] : 0, sp: S.sp ? [S.sp.type, S.sp.team, S.sp.x | 0, S.sp.y | 0] : 0, pc: S.penC || 0, pt: S.penT || 0, st: S.st, vr: S.vr ? 1 : 0, vl: S.vl ? [S.vl[0] | 0, S.vl[1] | 0, S.vl[2] | 0] : 0 });
}
function netHostRx(m) {
 if (m.t === 'ok') { NET.gok = true; return; }
 if (m.t === 'rq') { if (NET.stM) netR(NET.stM); return; }
 if (m.t === 'hi') { NET.hi = m; tbRecebe(m.team, m.tb); if (!S) { if (NET.coop) startMatch(PKO.me, NET.adv, { mode: 'online' }); else startMatch(PKO.me, TB[m.team] ? m.team : 'fla', { mode: 'online', e1: m.e, nm1: m.nm }); } }
 else if (m.t === 'i') { const R = NET.rin, n = performance.now(); R.v = { x: cl(+m.v[0] || 0, -1, 1), y: cl(+m.v[1] || 0, -1, 1) }; R.pc = !!m.pc; const h = {}; for (const k in m.h) h[k] = { t0: n - m.h[k][0], own: !!m.h[k][1] }; R.hold = h; if (m.p) R.pq.push(...m.p); if (m.r) R.rq.push(...m.r); }
 else if (m.t === 'cel' && S && S.cel && S.cel.p && S.cel.p.team === CT2() && CELS.some(c => c[0] === m.k)) celApply(m.k);
 else if (m.t === 'pz') netPause(!!m.on);
 else if (m.t === 'sub' && S) { const T2 = CT2(), p = S.P.find(q => q.team === T2 && q.d.n === +m.f), d = S.bench[T2].find(x => x.n === +m.b); if (p && d) { doSub(T2, p, d); setMsg('Substituição do amigo', 1.6, `sai ${m.f}, entra ${m.b}`); } }
 else if (m.t === 'again' && !run) { if (NET.coop) startMatch(PKO.me, NET.adv, { mode: 'online' }); else startMatch(PKO.me, NET.hi.team, { mode: 'online', e1: NET.hi.e, nm1: NET.hi.nm }); }
}
// ---- convidado ----
const SWAPN = { golNosso: 'golDeles', golDeles: 'golNosso', fimVit: 'fimDer', fimDer: 'fimVit', defNossa: 'defesa', defesa: 'defNossa', soGol: 'soGolDeles', soGolDeles: 'soGol', soDef: 'soDefDeles', soDefDeles: 'soDef' };
const SWAPM = { 'Sua saída!': 'Saída deles', 'Saída deles': 'Sua saída!', 'Bola sua': 'Bola deles', 'Bola deles': 'Bola sua', 'Eles marcaram': 'Bateu bem!', 'Bateu bem!': 'Eles marcaram', 'Que pena!': 'Boa, goleiro!', 'Boa, goleiro!': 'Que pena!' };
function netGuestRx(m) {
 if (m.t === 'start') { if (!(S && NET.gs === m.n)) { try { netGuestStart(m); NET.gs = m.n; } catch (e) { netSt((m && m.v && m.v !== (window.ITA_VERSAO || '') ? 'Os celulares estão com versões diferentes do jogo: feche e abra o jogo nos dois para atualizar. ' : '') + 'Não consegui começar: ' + (e && e.message) + ' [' + String(e && e.stack || '').split('\n').slice(1, 3).map(l => (l.match(/:(\d+):\d+\)?$/) || [])[1] || '').join(',') + ']', true); return; } } netR({ t: 'ok' }); }
 else if (!S) { if (performance.now() - (NET.rqAt || 0) > 1500) { NET.rqAt = performance.now(); netR({ t: 'rq' }); } return; }
 else if (m.t === 's') { if (!NET.snap || m.q > NET.snap.q) { NET.snap = m; NET.sAt = performance.now() / 1000; } }
 else if (m.t === 'ro') netGuestRoster(m.P, m.bn, m.sb);
 else if (m.t === 'pz') netPause(!!m.on);
 else if (m.t === 'e') for (const e of m.e) netGuestEv(e);
 else if (m.t === 'end') netGuestEnd(m);
}
function netGuestEv(e) {
 let [k, a, b, c] = e;
 if (k === 'm') { const SW = NET.coop ? {} : SWAPM; let sub = SW[c] || c; /* pênalti: quem bate e quem defende veem avisos diferentes (juntos: mesmo time, mesmos avisos) */
  if (NET.coop) {} else if (a === 'Bata o pênalti!') { a = 'Pênalti contra!'; sub = penCamOn() ? 'Joystick para um lado escolhe o pulo do goleiro' : 'Joystick para cima ou para baixo escolhe o pulo'; }
  else if (a === 'Pênalti contra!' || a === 'Defenda!') { a = 'Bata o pênalti!'; sub = 'Joystick para um lado escolhe o canto; no meio, bate no meio'; } if (S) { S.msgT = b; $('msgT').textContent = SW[a] || a; $('msgS').textContent = sub || ''; const el = $('msg'); el.classList.remove('hidden', 'pop'); void el.offsetWidth; el.classList.add('pop'); } }
 else if (k === 'sk') sKick(a); else if (k === 'st') sTackle(); else if (k === 'sb') sBounce(); else if (k === 'ss') sSwoosh(); else if (k === 'sc') sCrowd(a);
 else if (k === 'w') sWhistle(a); else if (k === 'cf') confetti(); else if (k === 'n') narrate((NET.coop ? null : SWAPN[a]) || a, b);
 else if (k === 'cn') cantoNome(a); else if (k === 'uh') uhh(); else if (k === 'pl') palmasLongas(a, b); else if (k === 'ca') canto(); else if (k === 'bt') batucada(); else if (k === 'sp') speak(a);
 else if (k === 'card') { const p = S.P.find(q => q.team === b && q.d.n === c) || { team: b, d: { n: c, lbl: e[4] } }; showCard(a, p); }
}
function netNewP(team, n, role, hx, hy) {
 const d = NET.ro[team].find(x => x.n === n) || NET.ro[team][0];
 return { team, role, hx, hy, d, x: hx, y: hy, vx: 0, vy: 0, dir: team ? Math.PI : 0, kc: 0, sc: 0, stun: 0, prot: 0, lunge: 0, lc: 0, think: 0, hold: 0, recv: 0, ka: 0, ph: Math.random() * 6, jy: 0, slide: 0, fall: 0, burst: 0, bc: 0, slid: false, spr: false };
}
function netGuestRoster(L, bn, sb) {
 if (bn) S.bench = bn.map((ns, t) => ns.map(n => NET.ro[t].find(d => d.n === n)).filter(Boolean)); if (sb) S.subs = sb.slice();
 const old = S.P; S.P = L.map(([team, n, role, hx, hy]) => { const p = old.find(q => q.team === team && q.d.n === n && q.role === role); return p || netNewP(team, n, role, hx, hy); });
 buildPlayers();
 if (!$('subs').classList.contains('hidden')) renderSubs();
}
// times criados no celular de um não existem no outro: os dados do time vão junto na mensagem
const tbEnvia = id => { try { return TB[id] ? JSON.parse(JSON.stringify(TB[id], (k, v) => k === 'img' || typeof v === 'function' ? undefined : v)) : null; } catch (e) { return null; } };
function tbRecebe(id, t) { if (id && t && !TB[id]) { TB[id] = t; t.id = id; } }
function netGuestStart(m) {
 if (m.tb) for (const id in m.tb) { tbRecebe(id, m.tb[id]); if (m.tb[id] && m.tb[id].est && !ESTB['e_' + id]) addEst(Object.assign({}, m.tb[id], { id })); }
 audio(); NET.coop = !!m.coop; MYT = NET.coop ? 0 : 1; NET.ro = m.ro; NET.snap = null; NET.lph = '';
 for (const r of m.ro) for (const d of r) d.img = null;
 S = { st: { fin: [0, 0], alv: [0, 0], pos: [0, 0], pas: [0, 0], pac: [0, 0], fal: [0, 0], imp: [0, 0] }, est: m.est, clima: m.clima || 'auto', prorr: !!m.prorr, ctx: { mode: 'online' }, me: m.me, op: m.op, k: m.k, D: DIFF_ON, t: 0, dur: m.dur, score: [0, 0], P: [], bench: [m.ro[0].slice(TIT), m.ro[1].slice(TIT)], subs: [0, 0], sent: [0, 0],
  b: { x: W / 2, y: H / 2, px: W / 2, py: H / 2, vx: 0, vy: 0, h: 0, vh: 0, o: null, last: null, want: null }, ref: { x: W / 2, y: H / 2 + 170, vx: 0, vy: 0, dir: 0, cardT: 0, col: '#ffd400', ph: 0 },
  ph: 'ko', pt: 0, ctrl: null, cf: [], msgT: 0, cardT: 0, lastGoal: 0, aim: null, sp: null, dive: null };
 S.P = FORM.map(([r, x, y], i) => netNewP(0, m.ro[0][i].n, r, x, y)).concat(FORM.map(([r, x, y], i) => netNewP(1, m.ro[1][i].n, r, W - x, y)));
 if (!R) init3D();
 buildPlayers(); camSnap(); hud(); lastMode = ''; $('jh').style.display = '';
 run = false; paused = false; screen(null); show(['hud', 'ctl', 'bMute', 'bPause'], true); document.body.classList.add('playing'); document.body.classList.remove('coach'); ambOn(); last = performance.now();
}
function netGuestFrame(dt, now) {
 // comandos do convidado (joystick espelhado, porque a câmera dele está virada)
 if (now - (NET.lastTx || 0) >= 1 / 30 || press.length || rels.length) {
  NET.lastTx = now; const iv = inputVec(), h = {}, n = performance.now();
  for (const k in HOLD) if (HOLD[k]) h[k] = [n - HOLD[k].t0, HOLD[k].own ? 1 : 0];
  const mir = penCamOn() ? true : VF(); netR({ t: 'i', v: mir ? [-iv.x, -iv.y] : [iv.x, iv.y], pc: penCamOn() ? 1 : 0, h, p: press, r: rels }); press = []; rels = [];
 }
 const s = NET.snap; if (!s) return;
 const age = Math.min(.12, n2() - NET.sAt), k = Math.min(1, dt * 16);
 s.P.forEach((a, i) => { const p = S.P[i]; if (!p) return; const tx = a[0] + a[3] * age, ty = a[1] + a[4] * age; if (Math.abs(tx - p.x) + Math.abs(ty - p.y) > 160) { p.x = tx; p.y = ty; } else { p.x += (tx - p.x) * k; p.y += (ty - p.y) * k; }
  p.dir = a[2]; p.vx = a[3]; p.vy = a[4]; p.ka = a[5]; p.lunge = a[6] ? .1 : 0; if (a[7] >= 10) { p.pedS = a[7] < 20 ? 1 : -1; p.ped = a[7] - (a[7] < 20 ? 10 : 20); p.burst = 0; } else { p.ped = 0; p.burst = a[7] ? .1 : 0; } p.slide = a[8] ? .1 : 0; p.fall = a[9] ? .1 : 0; p.stun = a[10] ? .1 : 0; p.dv = a[11] ? { t: a[11][0], dur: a[11][1], y: a[11][2], side: a[11][3] } : null; p.hands = !!a[12]; p.d.sta = a[13]; });
 const b = S.b, B = s.b; b.x = B[0] + B[3] * age; b.y = B[1] + B[4] * age; b.h = B[2]; b.vx = B[3]; b.vy = B[4]; b.o = S.P[B[5]] || null;
 const r = S.ref, Rf = s.r; r.x += (Rf[0] - r.x) * k; r.y += (Rf[1] - r.y) * k; r.dir = Rf[2]; r.vx = Rf[3]; r.vy = Rf[4]; r.cardT = Rf[5]; r.col = Rf[6];
 if (s.ph !== NET.lph) {
  const was = NET.lph; NET.lph = s.ph;
  if (s.ph === 'hino') { tocarHino(); document.body.classList.add('hino'); } else if (was === 'hino') { pararHino(); document.body.classList.remove('hino'); }
  document.body.classList.toggle('replay', s.ph === 'replay'); show(['rpl'], s.ph === 'replay');
  if (s.ph === 'goal') celPick(s.lg); else $('celP').classList.add('hidden');
 }
 S.ph = s.ph; S.lastGoal = s.lg; S.half = s.hf || 1; S.lnF = s.lf ? { i: s.lf[0], t: s.lf[1] } : null; S.cel = s.cel ? { p: S.P[s.cel[0]], k: s.cel[1], t: s.cel[2], a: s.cel[3] } : null; S.ctrl = S.P[s.c2] || null; S.amigo = NET.coop ? S.P[s.c1] || null : null; S.sp = s.sp ? { type: s.sp[0], team: s.sp[1], x: s.sp[2], y: s.sp[3] } : null; S.penC = s.pc || null; S.penT = s.pt; if (s.st) S.st = s.st; S.vr = !!s.vr; S.vl = s.vl || null; if (s.ph === 'replay') rplTxt(S.vr);
 S.aim = s.a2 ? { k: s.a2[0], pw: s.a2[1], dx: s.a2[2], dy: s.a2[3], tgt: S.P[s.a2[4]] || null } : null;
 if (String(s.sc) !== String(S.score) || String(s.sent) !== String(S.sent)) { S.score = s.sc.slice(); S.sent = s.sent.slice(); hud(); }
 if (s.clk !== ck) { ck = s.clk; $('clk').textContent = ck; }
 if (S.msgT > 0) { S.msgT -= dt; if (S.msgT <= 0) show(['msg'], false); }
 if (S.cardT > 0) { S.cardT -= dt; if (S.cardT <= 0) show(['card'], false); }
 for (const f of S.cf) { f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; f.l -= dt; } S.cf = S.cf.filter(f => f.l > 0);
 btns();
}
const n2 = () => performance.now() / 1000;
function netGuestEnd(m) {
 const J = NET.coop, a = m.sc[J ? 0 : 1], c = m.sc[J ? 1 : 0], pk = m.pk ? (J ? m.pk.slice() : [m.pk[1], m.pk[0]]) : null, me = J ? S.me : S.op, op = J ? S.op : S.me;
 ambOff(); show(['so'], false);
 let title = a > c ? 'VOCÊ VENCEU!' : a < c ? 'Quase lá!' : 'EMPATE!', emo = a > c ? '🏆' : a < c ? '💪' : '🤝';
 if (pk) { const w = pk[0] > pk[1]; title = w ? 'VENCEU NOS PÊNALTIS!' : 'Perdeu nos pênaltis'; emo = w ? '🥅' : '💪'; }
 $('eEmo').textContent = emo; $('eT').textContent = title; $('eM').textContent = J ? 'Vocês jogaram juntos contra a máquina! Quem criou a sala pode começar outra.' : 'Partida online com o seu amigo. Quem criou a sala pode começar a revanche.'; $('eGo').textContent = 'Pedir revanche';
 $('eS').innerHTML = placarHTML(TB[me], TB[op], a, c, pk ? `pênaltis ${pk[0]} x ${pk[1]}` : 'FIM DE JOGO'); $('eEst').innerHTML = estHTML(J ? 0 : 1);
 endGo = () => { netR({ t: 'again' }); netSt('Pedido de revanche enviado!'); }; moedasJogo(a, c, pk, false);
 show(['hud', 'ctl', 'bPause', 'bMute', 'msg', 'card'], false); document.body.classList.remove('playing', 'replay', 'hino'); pararHino(); screen('end');
}
function netRx(raw) { let m; try { m = JSON.parse(raw); } catch (e) { return; } if (NET.host) netHostRx(m); else if (NET.guest) netGuestRx(m); }
// ---- tela ----
let PKO = { me: 'fla' };
function openOnl() {
 const l = LS.get('ita-last', 'fla'); PKO.me = TB[PKO.me] && PKO.me !== 'fla' ? PKO.me : TB[l] ? l : 'fla';
 $('onTeam').innerHTML = `${shield(TB[PKO.me])}<span>${esc(TB[PKO.me].n)}</span><b>›</b>`;
 if (!NET.host) { $('onW').classList.remove('hidden'); $('onBig').classList.add('hidden'); }
 netSt(''); screen('onl');
}
$('mOnl').onclick = () => { audio(); openOnl(); };
$('onBack').onclick = () => { netClose(); goMenu(); };
$('onTeam').onclick = () => { if (NET.host || NET.guest) return; openPick('online'); };
$('onCreate').onclick = () => { audio(); netCreate(false); };
$('onCreateJ').onclick = () => { audio(); netCreate(true); };
$('onBig').onclick = e => { if (!e.target.closest('#onAdv') || !NET.coop || S) return; audio(); NET.adv = advSorteia(); onBigHTML(); };
$('onJoin').onclick = () => { audio(); netJoin($('onCode').value.trim()); };
$('onCode').addEventListener('keydown', e => { if (e.key === 'Enter') $('onJoin').click(); });

/* ================= Meu time ================= */
const SLOT = ROSTER.map((r, i) => i < TIT ? r[0] : 'Reserva');
const PATS = [['s', 'Lisa'], ['v', 'Listras em pé'], ['h', 'Listras deitadas'], ['b', 'Faixa'], ['d', 'Diagonal'], ['q', 'Xadrez'], ['v3', 'Três cores'], ['tub', 'Tubarão 🦈']];
let EQ = { id: 'fla', sel: null };
function eqData(id) {
 const e = ELEN[id] || (ELEN[id] = { v: 2 }), t = TB[id];
 if (!e.num || e.num.every((x, i) => x === ROSTER[i][1])) e.num = numPadrao(id); if (!e.nm) e.nm = ROSTER.map(() => ''); if (!e.ord) e.ord = ROSTER.map((_, i) => i);
 if (!e.kit) e.kit = 'casa'; if (e.cap == null) e.cap = CAP0; if (!e.pk) e.pk = { c1: t.c1, c2: t.c2, sh: t.sh, t: t.t, p: t.p };
 return e;
}
const lookDe = (id, i) => { const e = ELEN[id]; return Object.assign(lookPadrao(id + ':' + i), visReal(id, i), e && e.look && e.look[i] || {}); };
function renderEqp() {
 const id = EQ.id, t = TB[id], e = eqData(id), k = kitFor(id);
 EQ.tab = EQ.tab || 'esc'; $('eqTabs').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.t === EQ.tab));
 $('eqEsc').classList.toggle('hidden', EQ.tab !== 'esc'); $('eqUni').classList.toggle('hidden', EQ.tab !== 'uni'); $('eqNom').classList.toggle('hidden', EQ.tab !== 'nom');
 renderCampo();
 $('eqTeam').innerHTML = `${shield(t)}<span>${esc(t.n)}</span><b>›</b>`;
 $('eqCria').classList.toggle('hidden', t.g !== 'm');
 $('eqKit').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.k === e.kit));
 $('eqShirt').style.background = bgOf(k); $('eqShirt').style.color = k.t; $('eqShirt').textContent = e.num[e.cap] || 10; $('eqShorts').style.background = k.sh;
 $('eqPers').classList.toggle('hidden', e.kit !== 'pers');
 $('pc1').value = e.pk.c1; $('pc2').value = e.pk.c2; $('psh').value = e.pk.sh; $('ptx').value = e.pk.t; $('ppat').textContent = (PATS.find(p => p[0] === e.pk.p) || PATS[0])[1];
 $('eqList').innerHTML = e.ord.map((pi, slot) => `<div class="eqr${slot === TIT ? ' rz' : ''}${EQ.sel === slot ? ' sel' : ''}">
  <button class="sw" data-s="${slot}" aria-label="Trocar posição">⇅</button><button class="rf" data-r="${pi}" aria-label="Mudar o visual"><img src="${rostoURL(lookDe(id, pi))}" alt=""></button><span class="slot">${SLOT[slot]}<small>${ROSTER[pi][0]}</small></span>
  <input class="num" type="number" min="1" max="99" inputmode="numeric" data-i="${pi}" value="${e.num[pi]}" style="background:${k.c1};color:${k.t}">
  <input class="nm" maxlength="22" placeholder="${esc((elOf(id) || [])[pi] ? elOf(id)[pi][0] : 'Nome')}" data-i="${pi}" value="${esc(e.nm[pi])}"><button class="cap${e.cap === pi ? ' on' : ''}" data-c="${pi}" aria-label="Escolher capitão">C</button></div>`).join('');
}
function openEqp() { audio(); const l = LS.get('ita-last', 'fla'); EQ = { id: TB[l] ? l : 'fla', sel: null, tab: 'esc' }; $('eqPick').classList.add('hidden'); renderEqp(); screen('eqp'); }
$('mEqp').onclick = openEqp;
$('eqCria').onclick = () => { saveElen(); openCria(EQ.id); };
$('eqBack').onclick = () => { saveElen(); goMenu(); };
$('eqTeam').onclick = () => { $('eqPick').classList.toggle('hidden'); $('eqPick').innerHTML = Object.keys(CATS).filter(g => TEAMS.some(t => t.g === g)).map(g => `<h3>${CATS[g]}</h3><div class="tg">` + TEAMS.filter(t => t.g === g).map(t => `<button class="tb${t.id === EQ.id ? ' sel' : ''}" data-id="${t.id}">${shield(t)}<span>${esc(t.n)}</span></button>`).join('') + '</div>').join(''); };
$('eqPick').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; saveElen(); EQ = { id: b.dataset.id, sel: null, tab: EQ.tab }; $('eqPick').classList.add('hidden'); renderEqp(); };
$('eqKit').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; eqData(EQ.id).kit = b.dataset.k; saveElen(); renderEqp(); };
for (const [el, key] of [['pc1', 'c1'], ['pc2', 'c2'], ['psh', 'sh'], ['ptx', 't']]) $(el).oninput = ev => { eqData(EQ.id).pk[key] = ev.target.value; saveElen(); renderEqp(); };
$('ppat').onclick = () => { const e = eqData(EQ.id), i = PATS.findIndex(p => p[0] === e.pk.p); e.pk.p = PATS[(i + 1) % PATS.length][0]; saveElen(); renderEqp(); };
$('eqList').onclick = ev => {
 const cb = ev.target.closest('.cap'); if (cb) { eqData(EQ.id).cap = +cb.dataset.c; saveElen(); renderEqp(); return; }
 const rb = ev.target.closest('.rf'); if (rb) { const i = +rb.dataset.r, id = EQ.id, e = eqData(id); abrirEditor(lookDe(id, i), `Camisa ${e.num[i]}${e.nm[i] ? ' · ' + e.nm[i] : ''}`, L => { const e2 = eqData(id); if (!e2.look) e2.look = ROSTER.map(() => null); e2.look[i] = L; saveElen(); renderEqp(); }); return; }
 const b = ev.target.closest('.sw'); if (!b) return; const s = +b.dataset.s, e = eqData(EQ.id);
 if (EQ.sel === null) EQ.sel = s; else { if (EQ.sel !== s) { const o = e.ord; [o[EQ.sel], o[s]] = [o[s], o[EQ.sel]]; saveElen(); } EQ.sel = null; }
 renderEqp();
};
$('eqList').onchange = ev => {
 const el = ev.target, i = +el.dataset.i, e = eqData(EQ.id); if (isNaN(i)) return;
 if (el.classList.contains('nm')) e.nm[i] = el.value.trim().slice(0, 22);
 else { const n = cl(Math.round(+el.value || e.num[i]), 1, 99), j = e.num.indexOf(n); if (j >= 0 && j !== i) e.num[j] = e.num[i]; e.num[i] = n; }
 saveElen(); renderEqp();
};
$('eqReset').onclick = () => pergunta('Restaurar o time como era no começo? A escalação e os jogadores que você colocou vão sumir deste time.', 'Restaurar', () => { delete ELEN[EQ.id]; saveElen(); EQ.sel = null; renderEqp(); });
$('eqTabs').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; EQ.tab = b.dataset.t; EQ.sel = null; renderEqp(); };

/* ================= cards dos jogadores ================= */
// posição de cada jogador do elenco (índice do ROSTER) e de cada vaga da escalação (FORM)
const POSAB = ['GOL', 'LE', 'ZAG', 'ZAG', 'LD', 'VOL', 'MC', 'MEI', 'PE', 'ATA', 'PD', 'GOL', 'ZAG', 'LD', 'VOL', 'MC', 'MEI', 'PD', 'ATA', 'ATA', 'ZAG'];
const nivel = o => o >= 85 ? 'lenda' : o >= 80 ? 'ouro' : o >= 70 ? 'prata' : 'bronze';
// c = { nome, ovr, pos, look, t (id do time), n }
// lendas históricas: só no mercado de Lendas e no prêmio do dia
// [nome, camisa, vaga do ROSTER, geral, país e época, pele, cabelo, cor do cabelo, barba, boca]
const LENDAS = [['Pelé', 10, 9, 97, '🇧🇷 1970', 5, 'curto', '#1b1b1b', 'nada', 'sorriso'], ['Garrincha', 7, 10, 94, '🇧🇷 1962', 3, 'curto', '#1b1b1b', 'nada', 'sorriso'],
 ['Ronaldo Fenômeno', 9, 9, 96, '🇧🇷 2002', 3, 'raspado', '#1b1b1b', 'nada', 'dentes'], ['Romário', 11, 9, 93, '🇧🇷 1994', 4, 'curto', '#1b1b1b', 'nada', 'serio'],
 ['Zico', 10, 7, 93, '🇧🇷 1982', 1, 'curto', '#3b2414', 'nada', 'sorriso'], ['Ronaldinho', 10, 7, 94, '🇧🇷 2005', 4, 'longo', '#1b1b1b', 'nada', 'dentes'],
 ['Kaká', 8, 7, 91, '🇧🇷 2007', 1, 'curto', '#3b2414', 'nada', 'sorriso'], ['Rivaldo', 10, 8, 91, '🇧🇷 1999', 4, 'curto', '#1b1b1b', 'nada', 'serio'],
 ['Sócrates', 8, 6, 90, '🇧🇷 1982', 2, 'cacheado', '#1b1b1b', 'cheia', 'serio'], ['Cafu', 2, 4, 90, '🇧🇷 2002', 5, 'raspado', '#1b1b1b', 'nada', 'sorriso'],
 ['Roberto Carlos', 6, 1, 90, '🇧🇷 1997', 4, 'careca', '#1b1b1b', 'nada', 'serio'], ['Carlos Alberto', 4, 4, 89, '🇧🇷 1970', 4, 'curto', '#1b1b1b', 'nada', 'serio'],
 ['Jairzinho', 7, 10, 90, '🇧🇷 1970', 5, 'curto', '#1b1b1b', 'nada', 'sorriso'], ['Taffarel', 1, 0, 88, '🇧🇷 1994', 1, 'curto', '#3b2414', 'nada', 'serio'],
 ['Maradona', 10, 7, 97, '🇦🇷 1986', 2, 'cacheado', '#1b1b1b', 'nada', 'sorriso'], ['Di Stéfano', 9, 9, 93, '🇦🇷 1957', 1, 'curto', '#3b2414', 'nada', 'serio'],
 ['Batistuta', 9, 9, 90, '🇦🇷 1998', 1, 'longo', '#3b2414', 'nada', 'serio'], ['Cruyff', 14, 7, 94, '🇳🇱 1974', 0, 'longo', '#3b2414', 'nada', 'serio'],
 ['Van Basten', 9, 9, 92, '🇳🇱 1988', 0, 'curto', '#a0522d', 'nada', 'serio'], ['Beckenbauer', 5, 2, 94, '🇩🇪 1974', 0, 'curto', '#3b2414', 'nada', 'serio'],
 ['Gerd Müller', 13, 9, 92, '🇩🇪 1974', 0, 'curto', '#3b2414', 'nada', 'serio'], ['Maldini', 3, 1, 92, '🇮🇹 1994', 0, 'longo', '#3b2414', 'nada', 'serio'],
 ['Baresi', 6, 2, 91, '🇮🇹 1990', 0, 'curto', '#3b2414', 'nada', 'serio'], ['Pirlo', 21, 6, 90, '🇮🇹 2006', 0, 'longo', '#3b2414', 'cheia', 'serio'],
 ['Buffon', 1, 0, 91, '🇮🇹 2006', 0, 'curto', '#3b2414', 'cavanhaque', 'serio'], ['Zidane', 10, 7, 96, '🇫🇷 1998', 1, 'careca', '#3b2414', 'nada', 'serio'],
 ['Platini', 10, 7, 93, '🇫🇷 1984', 0, 'cacheado', '#6b3e1f', 'nada', 'sorriso'], ['Thierry Henry', 14, 8, 92, '🇫🇷 2004', 5, 'raspado', '#1b1b1b', 'nada', 'sorriso'],
 ['Eusébio', 10, 9, 93, '🇵🇹 1966', 5, 'curto', '#1b1b1b', 'nada', 'sorriso'], ['Puskás', 10, 9, 94, '🇭🇺 1954', 0, 'curto', '#1b1b1b', 'nada', 'sorriso'],
 ['Yashin', 1, 0, 93, '🇷🇺 1963', 0, 'curto', '#1b1b1b', 'nada', 'serio'], ['Xavi', 6, 6, 91, '🇪🇸 2010', 1, 'curto', '#1b1b1b', 'cheia', 'serio'],
 ['Iniesta', 8, 7, 92, '🇪🇸 2010', 0, 'careca', '#3b2414', 'nada', 'sorriso'], ['Casillas', 1, 0, 90, '🇪🇸 2010', 1, 'curto', '#1b1b1b', 'nada', 'serio'],
 ['Puyol', 5, 2, 89, '🇪🇸 2010', 1, 'longo', '#3b2414', 'nada', 'serio'], ['Beckham', 7, 10, 89, '🇬🇧 1999', 0, 'topete', '#d9a441', 'nada', 'sorriso'],
 ['Bobby Charlton', 9, 7, 91, '🇬🇧 1966', 0, 'careca', '#3b2414', 'nada', 'serio']];
let HIST = null;
// altura (cm) e porte (0 magro .. 3 forte) de cada lenda, na mesma ordem de LENDAS
const LALT = [[173, 2], [169, 0], [183, 2], [167, 1], [172, 1], [182, 1], [186, 1], [186, 0], [191, 0], [176, 2], [168, 3], [179, 2], [172, 2], [181, 1], [165, 3], [178, 1], [185, 2], [178, 0], [188, 1], [181, 1], [176, 3], [186, 2], [176, 1], [177, 0], [192, 2], [185, 2], [178, 1], [188, 2], [175, 2], [172, 3], [189, 1], [170, 1], [171, 0], [185, 1], [178, 2], [183, 1], [173, 1]];
const lendas = () => HIST || (HIST = LENDAS.map(([nome, n, ri, ovr, h, pe, cab, cc, barba, boca], i) => ({ k: 'hist:' + i, h, ri, nome, n, ovr, pos: POSAB[ri], look: Object.assign({ pele: PELES[pe], cab, cc, olho: 'normal', boca, barba }, LALT[i] ? { alt: LALT[i][0], bt: LALT[i][1] } : {}) })));
const precoC = c => c.h ? 2500 + Math.max(0, c.ovr - 88) * 400 : preco(c.ovr); // lendas: de ~3.300 (90) a ~6.900 (99)
// tocar no card fala o nome do jogador (para quem ainda não lê)
addEventListener('click', e => { const f = e.target.closest && e.target.closest('.fc[data-fala]'); if (f && f.dataset.fala && !f.classList.contains('fant')) lerAlto(f.dataset.fala); });
function cardHTML(c, extra) {
 const t = TB[c.t], nm = (c.nome || `Camisa ${c.n || ''}`).split(' '), curto = nm.length > 1 && (nm.join(' ').length > 13) ? nm[nm.length - 1] : nm.join(' ');
 return `<div class="fc ${c.h ? 'icone' : nivel(c.ovr)}${extra || ''}" data-fala="${esc(c.nome || '')}"><div class="fo"><b>${c.ovr}</b><i>${c.pos}</i></div><img class="ff" src="${rostoURL(Object.assign({}, c.look, { cam: t ? t.c1 : c.h ? '#f4f1e8' : '#2b3a66', gola: t ? t.c2 : c.h ? '#c9a24a' : null }), 112)}" alt=""><div class="fn">${coroaTag(coroaDe(c, c.t))}${esc(curto)}</div><div class="fx">${c.h ? `<span>${c.h}</span>` : t ? `<span class="fe" style="background:${bgOf(t)}"></span><span>${t.a}</span>` : ''}${c.n ? `<span>${c.n}</span>` : ''}</div></div>`;
}
// todos os jogadores de verdade que podem virar card
let POOL = null;
function pool() {
 if (POOL) return POOL; POOL = [];
 for (const t of TEAMS) { if (t.g === 'm') continue; const el = elOf(t.id); if (!el) continue;
  mkRoster(t).forEach((d, i) => { if (!el[i]) return; POOL.push({ k: t.id + ':' + i, t: t.id, ri: i, nome: el[i][0], n: el[i][1], ovr: ovrOf(d), look: d.look, pos: POSAB[i] }); }); }
 return POOL;
}
/* ================= clube: moedas, prêmio diário e mercado ================= */
var CL = LS.get('ita-clube', null) || { m: 500, cards: [], ci: { d: '', n: 0 } };
const saveCL = () => LS.set('ita-clube', CL);
// cartas já compradas ganham o visual do jogador real (quando conhecido)
for (const c of CL.cards || []) { if (!c.k) continue; if (c.k.startsWith('hist:')) { const l = LENDAS[+c.k.slice(5)]; if (l) c.nome = l[0]; continue; } if (c.h) continue; const [id, i] = c.k.split(':'); { const el = elOf(id); if (el && el[+i]) c.nome = el[+i][0]; } const v = visReal(id, +i); if (v) c.look = Object.assign({}, c.look, v); }
const fmtM = v => v.toLocaleString('pt-BR');
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const temCarta = k => CL.cards.some(c => c.k === k);
function cartaNoTime(tid, i) { const e = ELEN[tid]; if (!e || !e.cards || !e.cards[i] || !TB[tid] || TB[tid].g !== 'm') return null; return CL.cards.find(c => c.k === e.cards[i]) || null; }
const preco = o => o < 70 ? 200 + Math.max(0, o - 50) * 10 : o < 80 ? 600 + (o - 70) * 90 : o < 85 ? 1800 + (o - 80) * 300 : 3500 + (o - 85) * 600;
function moedasJogo(a, c, pk, campeao) {
 const v = (a > c || (pk && pk[0] > pk[1])) ? 300 : (a < c || pk) ? 60 : 150, g = Math.min(a, 8) * 25, ti = campeao ? 1000 : 0, tot = v + g + ti;
 CL.m += tot; saveCL(); if (CL.m >= 5000) conquista('moe5k'); if (CL.m >= 20000) conquista('moe20k');
 const el = $('eCoin'); if (el) el.innerHTML = `<b>+${fmtM(tot)} 🪙</b><small>${a > c || (pk && pk[0] > pk[1]) ? 'vitória' : a < c || pk ? 'jogou' : 'empate'} +${v}${g ? ` · gols +${g}` : ''}${ti ? ' · título +1.000' : ''} · total ${fmtM(CL.m)}</small>`;
 return tot;
}
// prêmio diário: 7 dias e recomeça. Se faltar um dia, não perde nada: continua de onde parou.
const PREMIOS = [{ m: 300 }, { c: 'prata' }, { m: 600 }, { c: 'ouro' }, { m: 1000 }, { c: 'lenda' }, { c: 'icone' }];
const ciPode = () => CL.ci.d !== hoje();
const premioTxt = p => p.m ? `${fmtM(p.m)} 🪙` : p.c === 'icone' ? 'Lenda histórica' : p.c === 'lenda' ? 'Craque lenda' : p.c === 'ouro' ? 'Jogador ouro' : 'Jogador prata';
function sorteiaCarta(tier) {
 if (tier === 'icone' || (tier !== 'prata' && Math.random() < .07)) { const H = lendas().filter(c => !temCarta(c.k) && (tier === 'icone' || c.ri !== 0)); if (H.length) return Object.assign({}, H[Math.random() * H.length | 0]); }
 const P = pool(), faixa = { prata: [70, 79], ouro: [80, 84], lenda: [85, 99] }[tier] || [60, 99];
 let L = P.filter(c => c.ovr >= faixa[0] && c.ovr <= faixa[1] && !temCarta(c.k) && (tier !== 'lenda' || POSAB[c.ri] !== 'GOL'));
 if (!L.length) L = P.filter(c => c.ovr >= faixa[0] && !temCarta(c.k));
 return L.length ? Object.assign({}, L[Math.random() * L.length | 0]) : null;
}
function renderCI(ganhou) {
 const pode = ciPode(), n = !pode && CL.ci.n > 0 && CL.ci.n % 7 === 0 ? 7 : CL.ci.n % 7;
 $('ciDias').innerHTML = PREMIOS.map((p, i) => { const st = i < n ? 'ok' : i === n && pode ? 'hj' : '';
  return `<div class="cid ${st}${p.c === 'lenda' || p.c === 'icone' ? ' lj' : ''}"><small>Dia ${i + 1}</small><span>${p.m ? '🪙' : p.c === 'icone' ? '👑' : p.c === 'lenda' ? '🌟' : p.c === 'ouro' ? '🥇' : '🥈'}</span><b>${premioTxt(p)}</b>${i < n ? '<em>✓</em>' : ''}</div>`; }).join('');
 $('ciGo').classList.toggle('hidden', !pode); $('ciFim').classList.toggle('hidden', pode);
 $('ciSub').textContent = pode ? 'Pegue o prêmio de hoje! Volte todo dia: no 7º dia vem uma lenda histórica do futebol!' : 'Você já pegou o prêmio de hoje. Volte amanhã para o próximo!';
 $('ciRes').innerHTML = ganhou || ''; $('ciMoe').textContent = fmtM(CL.m) + ' 🪙';
}
function abrirCI() { audio(); renderCI(); $('ci').classList.remove('hidden'); }
$('ciGo').onclick = () => {
 if (!ciPode()) return; const p = PREMIOS[CL.ci.n % 7]; let txt; setTimeout(() => conquista('diario'), 1200);
 if (p.m) { CL.m += p.m; txt = `<div class="cig"><b>+${fmtM(p.m)} 🪙</b><small>Use as moedas no Mercado para comprar jogadores.</small></div>`; }
 else { const c = sorteiaCarta(p.c); if (c) { CL.cards.push(c); txt = `<div class="cig">${cardHTML(c, ' gira')}<small>Novo jogador no seu clube! Coloque ele num time criado por você, em Meu time → Escalação.</small></div>`; }
  else { CL.m += 1500; txt = `<div class="cig"><b>+1.500 🪙</b><small>Você já tem todos esses jogadores!</small></div>`; } }
 CL.ci.n++; CL.ci.d = hoje(); saveCL(); sCrowd && sCrowd(.6); renderCI(txt); renderMenu();
};
$('ciX').onclick = () => $('ci').classList.add('hidden');
$('ciOuvir').onclick = e => { e.stopPropagation(); const r = $('ciRes').innerText.trim(); lerAlto('Prêmio do dia. ' + (r ? r + '. ' : '') + $('ciSub').textContent + ' ' + ($('ciGo').offsetParent ? 'Toque no botão Pegar prêmio!' : '')); };
$('eOuvir').onclick = () => lerAlto(FIMTXT || ($('eT').textContent + '. ' + $('eM').textContent));
// mercado
let MER = { cat: 'c', tid: null, arm: null, aba: 'loja' };
function openMer() { audio(); MER.arm = null; if (!MER.tid || !TB[MER.tid]) MER.tid = (TEAMS.find(t => t.g === MER.cat && elOf(t.id)) || {}).id; renderMer(); screen('mer'); }
function renderMer() {
 const cats = Object.keys(CATS).filter(g => g !== 'm' && TEAMS.some(t => t.g === g && elOf(t.id)));
 $('merMoe').textContent = fmtM(CL.m) + ' 🪙';
 $('merCat').innerHTML = cats.map(g => `<button data-c="${g}" class="${MER.aba === 'loja' && MER.cat === g ? 'sel' : ''}">${CATS[g]}</button>`).join('') + `<button data-c="hist" class="${MER.aba === 'hist' ? 'sel' : ''}">👑 Lendas</button><button data-c="clube" class="${MER.aba === 'clube' ? 'sel' : ''}">Meu clube (${CL.cards.length})</button>`;
 $('merTimes').classList.toggle('hidden', MER.aba !== 'loja');
 if (MER.aba === 'loja') {
  $('merTimes').innerHTML = TEAMS.filter(t => t.g === MER.cat && elOf(t.id)).map(t => `<button class="${t.id === MER.tid ? 'sel' : ''}" data-id="${t.id}">${shield(t)}<span>${esc(t.n)}</span></button>`).join('');
  $('merHint').textContent = 'Toque no preço para comprar. O jogador vai para o Meu clube.';
  const L = pool().filter(c => c.t === MER.tid).sort((a, b) => b.ovr - a.ovr);
  $('merG').innerHTML = L.map(c => { const tem = temCarta(c.k), p = preco(c.ovr), arm = MER.arm === c.k;
   return `<div class="mc">${cardHTML(c)}<button class="prc${tem ? ' tem' : arm ? ' arm' : CL.m < p ? ' pobre' : ''}" data-k="${c.k}">${tem ? '✓ No clube' : arm ? `Confirmar ${fmtM(p)}?` : `🪙 ${fmtM(p)}`}</button></div>`; }).join('');
 } else if (MER.aba === 'hist') {
  $('merHint').textContent = 'Lendas que marcaram a história do futebol. São raras e caras: junte moedas jogando! Também podem vir no prêmio do dia.';
  $('merG').innerHTML = lendas().slice().sort((a, b) => b.ovr - a.ovr).map(c => { const tem = temCarta(c.k), p = precoC(c), arm = MER.arm === c.k;
   return `<div class="mc">${cardHTML(c)}<button class="prc${tem ? ' tem' : arm ? ' arm' : CL.m < p ? ' pobre' : ''}" data-k="${c.k}">${tem ? '✓ No clube' : arm ? `Confirmar ${fmtM(p)}?` : `🪙 ${fmtM(p)}`}</button></div>`; }).join('');
 } else {
  $('merHint').textContent = CL.cards.length ? 'Seus jogadores. Para colocar no time: Meu time → escolha um time criado por você → Escalação → toque no jogador → "Colocar do clube".' : 'Seu clube está vazio. Pegue o prêmio do dia ou compre jogadores na loja!';
  $('merG').innerHTML = CL.cards.slice().sort((a, b) => b.ovr - a.ovr).map(c => { const arm = MER.arm === 'v' + c.k, v = Math.round(precoC(c) / 2);
   return `<div class="mc">${cardHTML(c)}<button class="prc vd${arm ? ' arm' : ''}" data-v="${c.k}">${arm ? `Vender por ${fmtM(v)}?` : `Vender ${fmtM(v)} 🪙`}</button></div>`; }).join('');
 }
}
$('mMer').onclick = openMer;
$('mPres').onclick = abrirCI;
$('merBack').onclick = goMenu;
$('merCat').onclick = e => { const b = e.target.closest('button'); if (!b) return; MER.arm = null; if (b.dataset.c === 'clube') MER.aba = 'clube'; else if (b.dataset.c === 'hist') MER.aba = 'hist'; else { MER.aba = 'loja'; MER.cat = b.dataset.c; MER.tid = (TEAMS.find(t => t.g === MER.cat && elOf(t.id)) || {}).id; } renderMer(); $('merG').scrollTop = 0; };
$('merTimes').onclick = e => { const b = e.target.closest('button'); if (!b) return; MER.tid = b.dataset.id; MER.arm = null; renderMer(); };
$('merG').onclick = e => {
 const b = e.target.closest('button.prc'); if (!b) return;
 if (b.dataset.v) { const k = b.dataset.v, c = CL.cards.find(x => x.k === k); if (!c) return;
  pergunta(`Vender ${esc(c.nome || 'este jogador')} por ${fmtM(Math.round(precoC(c) / 2))} moedas? Ele sai do seu clube.`, 'Vender', () => { if (!CL.cards.includes(c)) return; CL.m += Math.round(precoC(c) / 2); CL.cards = CL.cards.filter(x => x.k !== k); for (const id in ELEN) { const ee = ELEN[id]; if (ee.cards) ee.cards = ee.cards.map(x => x === k ? null : x); } saveElen(); saveCL(); MER.arm = null; renderMer(); }); return; }
 const k = b.dataset.k; if (temCarta(k)) return; const c = (k.startsWith('hist:') ? lendas() : pool()).find(x => x.k === k); if (!c) return; const p = precoC(c);
 if (CL.m < p) { b.textContent = `Faltam ${fmtM(p - CL.m)} 🪙`; return; }
 if (MER.arm !== k) { pergunta(`Comprar ${esc(c.nome || 'este jogador')} por ${fmtM(p)} moedas?`, 'Comprar', () => { MER.arm = k; b.click(); }); return; }
 CL.m -= p; CL.cards.push(Object.assign({}, c)); saveCL(); conquista('compra'); if (CL.cards.length >= 10) conquista('fig10'); if (CL.cards.length >= 50) conquista('fig50'); MER.arm = null; sCrowd && sCrowd(.5); renderMer(); apresentaCarta(c);
};
// ---- escalação no campo (Meu time) ----
function cartasDoTime(id) {
 const t = TB[id], L = applyElen(t, mkRoster(t)), e = eqData(id);
 return L.map((d, slot) => ({ slot, pi: e.ord[slot], nome: nomeD(d), ovr: ovrOf(d), pos: POSAB[d.carta ? CL.cards.find(c => c.k === d.carta).ri : e.ord[slot]], look: d.look, t: id, n: d.n, carta: d.carta }));
}
function renderCampo() {
 const id = EQ.id, t = TB[id], C = cartasDoTime(id), e = eqData(id), meu = t.g === 'm';
 const tit = C.slice(0, TIT), med = Math.round(tit.reduce((s, c) => s + c.ovr, 0) / TIT);
 $('eqGer').innerHTML = `${shield(t, 'big')}<div class="ger"><small>GERAL</small><b>${med}</b></div>`;
 $('eqMoe').textContent = fmtM(CL.m) + ' 🪙';
 $('eqForm').textContent = e.form || '4-3-3';
 const FF = formOf(id), pos = s => { const [, x, y] = FF[s]; return `left:${(8 + y / H * 84).toFixed(1)}%;top:${(86 - cl((x - 40) / 1030, 0, 1) * 72).toFixed(1)}%`; };
 $('eqCampo').innerHTML = tit.map(c => `<button class="ec${EQ.sel === c.slot ? ' sel' : ''}" data-s="${c.slot}" style="${pos(c.slot)}">${cardHTML(c)}<em>${lblVaga(FF[c.slot])}</em>${e.cap === c.pi ? '<u>C</u>' : ''}</button>`).join('');
 $('eqBanco').innerHTML = C.slice(TIT).map(c => `<button class="ec${EQ.sel === c.slot ? ' sel' : ''}" data-s="${c.slot}">${cardHTML(c)}</button>`).join('');
 const sc = EQ.sel != null ? C[EQ.sel] : null;
 $('eqAcao').innerHTML = sc ? `<b>${esc(sc.nome || 'Camisa ' + sc.n)}</b><small>Toque em outro jogador para trocar de lugar</small>
  <button data-a="visual">🎨 Visual</button><button data-a="cap">©️ Capitão</button>${meu ? `<button data-a="clube">🛒 Colocar do clube</button>${sc.carta ? '<button data-a="tira">↩️ Tirar do time</button>' : ''}` : ''}`
  : `<small>Toque em dois jogadores para trocar de lugar.${meu ? ' Dá para usar jogadores do seu clube.' : ''}</small>`;
}
arrasta($('eqEsc'), (a, b) => { if (a.dataset.s == null || b.dataset.s == null) return; const e = eqData(EQ.id), o = e.ord, i = +a.dataset.s, j = +b.dataset.s; [o[i], o[j]] = [o[j], o[i]]; saveElen(); EQ.sel = null; renderEqp(); });
$('eqEsc').onclick = ev => { if ($('eqEsc').dataset.arr) return;
 if (ev.target.closest('.eqfm')) { const e = eqData(EQ.id), i = FORM_N.indexOf(e.form || '4-3-3'); e.form = FORM_N[(i + 1) % FORM_N.length]; saveElen(); renderEqp(); return; }
 const a = ev.target.closest('[data-a]'), id = EQ.id, e = eqData(id);
 if (a) { const sc = cartasDoTime(id)[EQ.sel]; if (!sc) return; const pi = sc.pi;
  if (a.dataset.a === 'visual') { abrirEditor(sc.look, sc.nome || `Camisa ${sc.n}`, L => { const e2 = eqData(id); if (!e2.look) e2.look = ROSTER.map(() => null); e2.look[pi] = L; saveElen(); renderEqp(); }); return; }
  if (a.dataset.a === 'cap') { e.cap = pi; saveElen(); renderEqp(); return; }
  if (a.dataset.a === 'tira') { if (e.cards) e.cards[pi] = null; if (e.look) e.look[pi] = null; e.num[pi] = numPadrao(id)[pi]; saveElen(); renderEqp(); return; }
  if (a.dataset.a === 'clube') { abrirEscolha(pi); return; }
  return; }
 const b = ev.target.closest('.ec'); if (!b) return; const s = +b.dataset.s;
 if (EQ.sel === null || EQ.sel === undefined) EQ.sel = s; else if (EQ.sel === s) EQ.sel = null; else { const o = e.ord; [o[EQ.sel], o[s]] = [o[s], o[EQ.sel]]; saveElen(); EQ.sel = null; }
 renderEqp();
};
function abrirEscolha(pi) {
 const id = EQ.id, e = eqData(id), usados = (e.cards || []).filter(Boolean);
 const L = CL.cards.filter(c => !usados.includes(c.k)).sort((a, b) => b.ovr - a.ovr);
 $('esG').innerHTML = L.length ? L.map(c => `<button class="ec" data-k="${c.k}">${cardHTML(c)}</button>`).join('') : '<p class="hint">Nenhum jogador livre no seu clube. Pegue o prêmio do dia ou compre no Mercado!</p>';
 $('es').dataset.pi = pi; $('es').classList.remove('hidden');
}
$('esX').onclick = () => $('es').classList.add('hidden');
$('esG').onclick = ev => {
 const b = ev.target.closest('[data-k]'); if (!b) return; const id = EQ.id, e = eqData(id), pi = +$('es').dataset.pi, c = CL.cards.find(x => x.k === b.dataset.k); if (!c) return;
 if (!e.cards) e.cards = ROSTER.map(() => null); e.cards[pi] = c.k;
 const j = e.num.indexOf(c.n); if (j >= 0 && j !== pi) e.num[j] = e.num[pi]; e.num[pi] = c.n; e.nm[pi] = '';
 if (!e.look) e.look = ROSTER.map(() => null); e.look[pi] = Object.assign({}, c.look);
 saveElen(); $('es').classList.add('hidden'); renderEqp();
};
ctlOpt(); applyCtl();
renderMenu(); requestAnimationFrame(loop);
if (ciPode()) setTimeout(() => { if (!$('menu').classList.contains('hidden')) abrirCI(); }, 900);
/* ================= teste automático: abra o jogo com ?teste no endereço =================
   joga uma partida acelerada no modo treinador, passa pelas duas aulas da Escolinha (com as demonstrações)
   e confere o código de salvar progresso; no fim escreve "ITA-TESTE ..." no console e no título da página */
if (/[?&]teste\b/.test(location.search)) setTimeout(async () => {
 const t0 = performance.now(), erros = [], passos = [], bk = {}; for (const k of Object.keys(localStorage)) bk[k] = localStorage.getItem(k);
 addEventListener('error', e => erros.push(e.message + ' @' + (e.lineno || ''))); addEventListener('unhandledrejection', e => erros.push('promessa: ' + (e.reason && e.reason.message || e.reason)));
 const sl = ms => new Promise(r => setTimeout(r, ms)), tela = document.createElement('div'); tela.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:999;background:#000c;color:#0f0;font:13px monospace;padding:8px;border-radius:8px;max-width:60%;pointer-events:none'; document.body.appendChild(tela);
 const log = t => { passos.push(t); tela.textContent = '🧪 ' + passos.slice(-6).join(' | '); }, tecla = async c => { dispatchEvent(new KeyboardEvent('keydown', { code: c })); await sl(60); dispatchEvent(new KeyboardEvent('keyup', { code: c })); };
 const mexe = () => { if (!$('pause').classList.contains('hidden') && S) resume(); const pa = $('pkbAuto'); if (pa && pa.offsetParent) pa.click(); };
 const fim = ok => { TESTE.k = 1; try { stopMatch(); } catch (e) {} localStorage.clear(); for (const k in bk) localStorage.setItem(k, bk[k]); const r = (ok && !erros.length ? 'OK' : 'FALHOU') + ` em ${((performance.now() - t0) / 1000) | 0}s · ` + passos.join(' · ') + (erros.length ? ' · ERROS: ' + erros.slice(0, 5).join(' / ') : ''); document.title = 'ITA-TESTE ' + r; console.log('ITA-TESTE ' + r); tela.textContent = '🧪 ' + r; tela.style.color = ok && !erros.length ? '#0f0' : '#f66'; };
 try {
  LS.set('ita-tut', 1); if (navigator.webdriver || /Headless/.test(navigator.userAgent)) { opt.gq = 'leve'; R && R.setPixelRatio(.5); } document.querySelectorAll('[aria-label="Fechar"]').forEach(b => b.offsetParent && b.click());
  // 1) partida acelerada, o computador joga pelos dois lados
  TESTE.k = 6; await startMatch(TEAMS[0].id, TEAMS[1].id, { mode: 'amis', prorr: true }); for (let i = 0; i < 80 && S && !S.lineup && S.ph === 'hino'; i++) await sl(100);
  if (S && S.lineup) { S.coach = true; goPlay(); } log('partida começou');
  let ht = false; const tp = performance.now();
  while (performance.now() - tp < 240000 && $('end').classList.contains('hidden')) { mexe(); if (S && (S.so || S.ph === 'sp')) await tecla('Space'); if (S && S.half === 2 && !ht) { ht = true; log('2º tempo'); } await sl(250); }
  if ($('end').classList.contains('hidden')) throw new Error('a partida não terminou em 4 minutos'); log('fim: ' + $('eT').textContent);
  // 2) escolinha, aulas 1 e 2: cada passo com a demonstração e depois dado como feito
  for (const aula of [1, 2]) {
   escIr(aula); await sl(1500); for (let i = 0; i < 40 && S && S.esc && S.ph !== 'play'; i++) { await tecla('KeyX'); await sl(150); } if (!S || !S.esc) throw new Error('escolinha ' + aula + ' não abriu');
   const n = ESC_P.length; for (let i = 0; i < n && S && S.esc; i++) { for (let j = 0; j < 40 && S.ph !== 'play'; j++) { mexe(); await tecla('KeyX'); await sl(200); } S.esc.i = i; S.esc.ok = false; escAjuda(); if (!S.demo) throw new Error(`demonstração do passo ${ESC_P[i][0]} não começou`); for (let j = 0; j < 80 && S.demo; j++) await sl(100); if (S.demo) throw new Error(`demonstração do passo ${ESC_P[i][0]} não terminou`); await sl(1500); }
   S.esc.i = n - 1; S.esc.ok = false; S.esc.bloq = 0; escOk(); for (let i = 0; i < 40 && $('end').classList.contains('hidden'); i++) await sl(100);
   if ($('end').classList.contains('hidden')) throw new Error('escolinha ' + aula + ' não chegou ao fim'); log('aula ' + aula + ' ok'); screen('menu');
  }
  // 3) salvar progresso: o código precisa voltar igual
  const c = await progCodigo(), o = await progLer(c); if (c.length > 40000) throw new Error('código de progresso grande demais: ' + c.length); if (!o || Object.keys(o).length < 1) throw new Error('código de progresso inválido'); log('código de progresso ok');
  fim(true);
 } catch (e) { erros.push(e.message); fim(false); }
}, 1500);
})();
