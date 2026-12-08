export type Cargo = 'PRESIDENTE' | 'VICE_PRESIDENTE' | 'TESOUREIRO' | 'SECRETARIO' | 'ADVOGADO';

export interface Membro {
  id: number;
  nome: string;
  email: string;
  cargo: Cargo;
  ativo: boolean;
  presidenteOuVice: boolean;
}

export interface Atleta {
  id?: number;
  nome: string;
  nascimento?: string | null;
  categoria: string;
  modalidade: string;
  horarioTreino?: string;
  nomeMae?: string;
  nomePai?: string;
  whatsappResponsavel?: string;
  contatoEmergencia?: string;
  saude?: string;
  atestadoValidade?: string | null;
  registroFederacao?: string;
  escolaSerie?: string;
  uniforme?: string;
  autorizaImagem: boolean;
  fotoId?: number | null;
  campeonatos: number;
  partidas: number;
  vitorias: number;
  derrotas?: number;
  medalhas: number;
  situacao: 'ATIVO' | 'SUSPENSO';
  mensalidade: 'EM_DIA' | 'ATRASADA';
  ultimoMesPago?: string | null;
}

export type TipoPunicao = 'ADVERTENCIA' | 'SUSPENSAO' | 'MULTA';

export interface Punicao {
  id: number;
  atleta: Atleta;
  tipo: TipoPunicao;
  torneiosFora: number;
  motivo: string;
  data: string;
}

export interface Noticia {
  id?: number;
  titulo: string;
  resumo: string;
  texto: string;
  tag: string;
  fixada: boolean;
  fotoId?: number | null;
  publicadaEm?: string;
}

export interface Evento {
  id?: number;
  tipo: 'TREINO' | 'TORNEIO';
  titulo: string;
  local: string;
  dataHora: string;
}

export interface Resultado {
  id?: number;
  data: string;
  jogo: string;
  placar: string;
  competicao: string;
  vitoria: boolean;
}

export interface Album {
  id?: number;
  titulo: string;
  data: string;
  fotos: number[];
}

export interface Configuracao {
  id?: number;
  valorMensalidade?: number | null;
  diaVencimento?: number | null;
  chavePix?: string;
  historia?: string;
  conquistas?: string;
  endereco?: string;
  telefone?: string;
  email?: string;
  instagram?: string;
  horarios?: string;
}

export interface Pagamento {
  id: string;
  atleta?: Atleta | null;
  nomeAtleta: string;
  idade?: number;
  horario?: string;
  mesReferencia?: string;
  valor: number;
  status: 'PENDENTE' | 'PAGO';
  criadoEm: string;
  pagoEm?: string;
  confirmadoAutomaticamente: boolean;
}

export interface PixResposta {
  id: string;
  status: 'PENDENTE' | 'PAGO';
  valor: number;
  mesReferencia: string;
  nomeAtleta: string;
  qrTexto: string;
  qrImagemUrl?: string | null;
}

export interface ViagemAtleta {
  id: number;
  atleta: Atleta;
  assinaturaPais: boolean;
  assinaturaPaisEm?: string;
  assinaturaDiretoria: boolean;
  diretoriaNome?: string;
  diretoriaCargo?: string;
  assinaturaDiretoriaEm?: string;
  liberado: boolean;
}

export interface Viagem {
  id?: number;
  torneio: string;
  cidade: string;
  ida: string;
  volta: string;
  responsavel: string;
  transporte: string;
  atletas: ViagemAtleta[];
}
