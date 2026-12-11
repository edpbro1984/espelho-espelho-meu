/* Espelho, Espelho Meu — baralho completo de 78 cartas (Rider-Waite, nomes em português).
   Cada carta: nome, número/título curto, símbolo, sentido normal (n) e invertido (i). */
'use strict';
const MAIORES=[
 ['O Louco','0','🃏','novos começos, coragem e confiança no caminho','imprudência, medo de arriscar ou um salto sem preparo'],
 ['O Mago','I','🪄','iniciativa, talento e poder de realizar com o que você já tem','manipulação, energia dispersa ou falta de foco'],
 ['A Sacerdotisa','II','🌙','intuição, segredos revelados e sabedoria silenciosa','intuição ignorada, informações escondidas, confusão interior'],
 ['A Imperatriz','III','👑','fertilidade, abundância, cuidado e criatividade','dependência, bloqueio criativo, descuido consigo'],
 ['O Imperador','IV','🏛️','estrutura, autoridade, disciplina e estabilidade','rigidez, controle excessivo, falta de firmeza'],
 ['O Hierofante','V','📜','tradição, orientação, compromisso e aprendizado','rebeldia, regras que não servem mais, falsos conselhos'],
 ['Os Enamorados','VI','💞','amor, união verdadeira e uma escolha feita com o coração','desequilíbrio, indecisão, valores em conflito'],
 ['O Carro','VII','🏇','vitória pela determinação, controle e avanço','falta de direção, forças opostas, impulsividade'],
 ['A Força','VIII','🦁','coragem serena, paciência e domínio de si','insegurança, autocrítica, impulsos sem controle'],
 ['O Eremita','IX','🏮','introspecção, busca interior e sabedoria','isolamento, solidão excessiva, fuga de si'],
 ['A Roda da Fortuna','X','☸️','mudança de ciclo, sorte e destino em movimento','resistência à mudança, maré contrária, repetição de padrões'],
 ['A Justiça','XI','⚖️','verdade, equilíbrio, causa e consequência','injustiça, desonestidade, fugir da responsabilidade'],
 ['O Enforcado','XII','🙃','pausa, entrega e um novo ponto de vista','estagnação, sacrifício inútil, adiar decisões'],
 ['A Morte','XIII','🥀','fim de um ciclo e transformação profunda','apego ao passado, medo da mudança necessária'],
 ['A Temperança','XIV','🏺','equilíbrio, paciência, cura e moderação','excessos, pressa, falta de harmonia'],
 ['O Diabo','XV','⛓️','apegos, tentações e padrões que prendem','libertação, rompimento de amarras, retomar o controle'],
 ['A Torre','XVI','🗼','ruptura repentina, revelação e libertação do que é falso','medo do inevitável, mudança adiada, crise evitada por pouco'],
 ['A Estrela','XVII','⭐','esperança, renovação, fé e inspiração','desânimo, falta de fé, desconexão dos sonhos'],
 ['A Lua','XVIII','🌕','ilusões, medos, intuição e o que ainda não está claro','verdade vindo à tona, confusão se dissipando'],
 ['O Sol','XIX','☀️','alegria, sucesso, clareza e vitalidade','alegria adiada, otimismo exagerado, brilho apagado por pouco tempo'],
 ['O Julgamento','XX','📯','despertar, renascimento e um chamado importante','autodúvida, recusa em ouvir o chamado, culpa'],
 ['O Mundo','XXI','🌍','conclusão, realização e um ciclo que se completa','pendências, sensação de incompleto, falta de fechamento'],
];
const NAIPES=[
 {k:'copas',nome:'Copas',sym:'🏆',tema:'emoções, amor e relacionamentos'},
 {k:'paus',nome:'Paus',sym:'🔥',tema:'ação, paixão, energia e projetos'},
 {k:'espadas',nome:'Espadas',sym:'⚔️',tema:'pensamentos, verdades, conflitos e decisões'},
 {k:'ouros',nome:'Ouros',sym:'🪙',tema:'dinheiro, trabalho, corpo e coisas materiais'},
];
const NUMS=[
 ['Ás','A','um começo promissor e uma oportunidade nova','uma oportunidade que ainda não amadureceu'],
 ['Dois','II','escolha, parceria e equilíbrio','indecisão e desequilíbrio entre duas forças'],
 ['Três','III','crescimento, expansão e primeiros resultados','atrasos e falta de cooperação'],
 ['Quatro','IV','estabilidade, pausa e consolidação','estagnação e apego ao que é seguro'],
 ['Cinco','V','desafio, perda ou conflito que ensina','recuperação depois de um conflito'],
 ['Seis','VI','harmonia, ajuda e superação','dificuldade em deixar o passado'],
 ['Sete','VII','avaliação, estratégia e persistência','dúvida, distração e falta de plano'],
 ['Oito','VIII','movimento, esforço e mudança de rumo','bloqueio e sensação de estar preso'],
 ['Nove','IX','quase lá, resistência e conquista próxima','ansiedade e cansaço antes da reta final'],
 ['Dez','X','conclusão de um ciclo, plenitude ou peso a carregar','sobrecarga ou um fim que precisa ser aceito'],
 ['Valete','V','mensagens, curiosidade e aprendizado','imaturidade e notícias atrasadas'],
 ['Cavaleiro','C','movimento, busca e ação decidida','pressa, impaciência e impulsividade'],
 ['Rainha','R','maturidade emocional, cuidado e sabedoria','insegurança e cuidado em excesso'],
 ['Rei','R','domínio, liderança e responsabilidade','abuso de controle ou falta de pulso'],
];
const BARALHO=[];
MAIORES.forEach((m,i)=>BARALHO.push({id:'M'+i,nome:m[0],num:m[1],sym:m[2],n:m[3],i:m[4],maior:true}));
for(const s of NAIPES)NUMS.forEach((x,j)=>BARALHO.push({id:s.k+j,nome:x[0]+' de '+s.nome,num:x[1],sym:s.sym,naipe:s,pos:j,
  n:x[2]+' em '+s.tema,i:x[3]+' em '+s.tema,maior:false}));
/* sorteio sem repetir na mesma tiragem */
function sortearCartas(qtd,probInv){const pool=BARALHO.slice(),out=[];
  for(let k=0;k<qtd&&pool.length;k++){const c=pool.splice(Math.floor(Math.random()*pool.length),1)[0];out.push({c,inv:Math.random()<(probInv==null?.3:probInv)});}
  return out;}
function nomeCarta(t){return t.c.nome+(t.inv?' (invertida)':'');}
