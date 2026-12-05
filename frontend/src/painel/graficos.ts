import type { Barra } from '../componentes';
import type { Atleta, Punicao } from '../types';
import { TIPOS_PUNICAO } from '../util';

const curto = (nome: string) => {
  const p = nome.split(' ').filter(Boolean);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : nome;
};

const top = (lista: Atleta[], campo: 'campeonatos' | 'vitorias' | 'medalhas'): Barra[] =>
  [...lista]
    .sort((a, b) => b[campo] - a[campo])
    .slice(0, 8)
    .map((a) => ({ rotulo: curto(a.nome), valor: a[campo] }));

/** Os 4 gráficos do painel. Eles seguem a lista de atletas filtrada. */
export function montarGraficos(atletas: Atleta[], punicoes: Punicao[]) {
  const ids = new Set(atletas.map((a) => a.id));
  const puns = punicoes.filter((p) => ids.has(p.atleta.id));
  return [
    { titulo: 'Campeonatos disputados por atleta', sub: 'Quantos campeonatos cada atleta já jogou', barras: top(atletas, 'campeonatos'), cor: '#1f6f43' },
    { titulo: 'Desempenho: vitórias por atleta', sub: 'Partidas vencidas', barras: top(atletas, 'vitorias'), cor: '#c99a2e' },
    {
      titulo: 'Situação do elenco',
      sub: 'Ativos, suspensos e mensalidades atrasadas',
      barras: atletas.length
        ? [
            { rotulo: 'Ativos', valor: atletas.filter((a) => a.situacao === 'ATIVO').length, cor: '#1f6f43' },
            { rotulo: 'Suspensos', valor: atletas.filter((a) => a.situacao === 'SUSPENSO').length, cor: '#b4532a' },
            { rotulo: 'Mensal. atrasada', valor: atletas.filter((a) => a.mensalidade === 'ATRASADA').length, cor: '#8a6514' },
          ]
        : [],
    },
    {
      titulo: 'Punições por tipo',
      sub: 'Registradas para estes atletas',
      barras: puns.length
        ? TIPOS_PUNICAO.map((t) => ({
            rotulo: t.nome,
            valor: puns.filter((p) => p.tipo === t.valor).length,
            cor: t.valor === 'SUSPENSAO' ? '#b4532a' : '#55605a',
          }))
        : [],
    },
  ];
}
