import type { Cargo, TipoPunicao } from './types';

export const CATEGORIAS = ['Sub-13', 'Sub-15', 'Sub-17', 'Adulto'];
export const MODALIDADES = ['Simples', 'Duplas', 'Duplas mistas'];
export const UNIFORMES = ['PP', 'P', 'M', 'G', 'GG'];

export const CARGOS: { valor: Cargo; nome: string }[] = [
  { valor: 'PRESIDENTE', nome: 'Presidente' },
  { valor: 'VICE_PRESIDENTE', nome: 'Vice-presidente' },
  { valor: 'TESOUREIRO', nome: 'Tesoureiro(a)' },
  { valor: 'SECRETARIO', nome: 'Secretário(a)' },
  { valor: 'ADVOGADO', nome: 'Advogado(a)' },
];

export const nomeCargo = (c?: Cargo) => CARGOS.find((x) => x.valor === c)?.nome ?? '';

export const TIPOS_PUNICAO: { valor: TipoPunicao; nome: string }[] = [
  { valor: 'ADVERTENCIA', nome: 'Advertência' },
  { valor: 'SUSPENSAO', nome: 'Suspensão' },
  { valor: 'MULTA', nome: 'Multa' },
];

export const nomePunicao = (t: TipoPunicao) => TIPOS_PUNICAO.find((x) => x.valor === t)?.nome ?? t;

/** "2026-12-04" ou "2026-12-04T15:00:00" → "04/12/2026" */
export function data(valor?: string | null): string {
  if (!valor) return '';
  const [d] = valor.split('T');
  const [a, m, dia] = d.split('-');
  return `${dia}/${m}/${a}`;
}

export function dataCurta(valor?: string | null): string {
  if (!valor) return '';
  const [d] = valor.split('T');
  const [, m, dia] = d.split('-');
  return `${dia}/${m}`;
}

export function hora(valor?: string | null): string {
  if (!valor || !valor.includes('T')) return '';
  const [h, min] = valor.split('T')[1].split(':');
  return min === '00' ? `${Number(h)}h` : `${Number(h)}h${min}`;
}

export function dinheiro(v?: number | null): string {
  if (v == null) return 'R$ —';
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/** Linhas do campo "horários" da configuração. */
export function listaHorarios(texto?: string): string[] {
  return (texto ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}

/** Este mês e os dois próximos, no formato "Dezembro/2026". */
export function proximosMeses(qtd = 3): string[] {
  const nomes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const hoje = new Date();
  return Array.from({ length: qtd }, (_, i) => {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() + i, 1);
    return `${nomes[d.getMonth()]}/${d.getFullYear()}`;
  });
}

export function iniciais(nome: string): string {
  return nome
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function idade(nascimento?: string | null): number | null {
  if (!nascimento) return null;
  const n = new Date(nascimento + 'T12:00:00');
  const h = new Date();
  let i = h.getFullYear() - n.getFullYear();
  if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) i--;
  return i;
}

/** "2026-12" → "12/2026" */
export function mesAno(valor?: string | null): string {
  if (!valor) return '—';
  const [a, m] = valor.split('-');
  return `${m}/${a}`;
}
