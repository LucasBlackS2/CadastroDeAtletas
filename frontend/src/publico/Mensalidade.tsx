import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api';
import { Mensagem, useDados } from '../componentes';
import type { Configuracao, PixResposta } from '../types';
import { dinheiro, listaHorarios, proximosMeses } from '../util';

type Etapa = 'fechado' | 'dados' | 'pix' | 'pago';

export default function Mensalidade() {
  const { dados: cfg } = useDados<Configuracao>('/api/publico/config', {});
  const horarios = listaHorarios(cfg.horarios);
  const meses = proximosMeses();

  const [etapa, setEtapa] = useState<Etapa>('fechado');
  const [nome, setNome] = useState('');
  const [idadeAtleta, setIdadeAtleta] = useState('');
  const [horario, setHorario] = useState('');
  const [mes, setMes] = useState(meses[0]);
  const [pix, setPix] = useState<PixResposta | null>(null);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!horario && horarios.length) setHorario(horarios[0]);
  }, [horario, horarios]);

  // Enquanto o Pix não cai, pergunta ao servidor a cada 5 segundos.
  useEffect(() => {
    if (etapa !== 'pix' || !pix) return;
    const t = setInterval(async () => {
      try {
        const r = await api<PixResposta>(`/api/publico/pagamentos/${pix.id}`);
        if (r.status === 'PAGO') {
          setPix(r);
          setEtapa('pago');
        }
      } catch {
        /* tenta de novo no próximo ciclo */
      }
    }, 5000);
    return () => clearInterval(t);
  }, [etapa, pix]);

  async function gerarPix(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      const r = await api<PixResposta>('/api/publico/pagamentos', {
        body: { nomeAtleta: nome, idade: idadeAtleta ? Number(idadeAtleta) : null, horario: horario || horarios[0] || '', mesReferencia: mes },
      });
      setPix(r);
      setEtapa('pix');
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  async function copiar() {
    if (!pix) return;
    try {
      await navigator.clipboard.writeText(pix.qrTexto);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  function recomecar() {
    setPix(null);
    setNome('');
    setIdadeAtleta('');
    setCopiado(false);
    setEtapa('dados');
  }

  const passo = etapa === 'dados' ? '1. Identifique o atleta' : etapa === 'pix' ? '2. Pague com Pix' : '3. Pronto';

  return (
    <div style={{ maxWidth: 780, margin: '0 auto' }} className="pilha">
      <h1>Mensalidade</h1>

      <div className="hero" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', padding: 28 }}>
        <div>
          <div className="sobretitulo">VALOR ATUAL</div>
          <div className="titulo" style={{ fontSize: 52, fontWeight: 700 }}>
            {cfg.valorMensalidade ? dinheiro(cfg.valorMensalidade) : 'A definir'}
            <span style={{ fontSize: 22 }}>/mês</span>
          </div>
        </div>
        <p style={{ maxWidth: 320 }}>O valor é definido pela diretoria. Como o clube não tem fins lucrativos, tudo volta para os atletas.</p>
      </div>

      <div className="card pilha" style={{ gap: 14 }}>
        <div className="linha entre">
          <div>
            <h2 style={{ fontSize: 20 }}>Pagar mensalidade</h2>
            {cfg.diaVencimento && <div className="suave">Vencimento todo dia {cfg.diaVencimento} do mês</div>}
          </div>
          <button className="btn" onClick={() => setEtapa(etapa === 'fechado' ? 'dados' : 'fechado')}>
            {etapa === 'fechado' ? 'Pagar com Pix' : 'Fechar Pix'}
          </button>
        </div>

        {etapa !== 'fechado' && (
          <div className="pilha" style={{ borderTop: '1px solid var(--linha)', paddingTop: 18, gap: 14 }}>
            <div style={{ fontWeight: 600, fontSize: 16 }}>{passo}</div>

            {etapa === 'dados' && (
              <form onSubmit={gerarPix} className="pilha" style={{ gap: 14 }}>
                <div className="campos">
                  <div className="campo">
                    <label htmlFor="p-nome">Nome do atleta</label>
                    <input id="p-nome" required value={nome} onChange={(e) => setNome(e.target.value)} />
                  </div>
                  <div className="campo">
                    <label htmlFor="p-idade">Idade</label>
                    <input id="p-idade" type="number" min={4} max={99} value={idadeAtleta} onChange={(e) => setIdadeAtleta(e.target.value)} />
                  </div>
                  <div className="campo">
                    <label htmlFor="p-horario">Horário de treino</label>
                    <select id="p-horario" value={horario} onChange={(e) => setHorario(e.target.value)}>
                      {horarios.map((h) => <option key={h}>{h}</option>)}
                    </select>
                  </div>
                  <div className="campo">
                    <label htmlFor="p-mes">Mês</label>
                    <select id="p-mes" value={mes} onChange={(e) => setMes(e.target.value)}>
                      {meses.map((m) => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
                <Mensagem erro={erro} />
                <button className="btn btn-escuro" style={{ alignSelf: 'flex-start' }} disabled={enviando}>
                  {enviando ? 'Gerando Pix…' : 'Gerar Pix desta mensalidade'}
                </button>
              </form>
            )}

            {etapa === 'pix' && pix && (
              <>
                <div className="linha" style={{ gap: 24, alignItems: 'center' }}>
                  {pix.qrImagemUrl && <img className="pix-qr" src={pix.qrImagemUrl} alt="QR Code do Pix" />}
                  <div className="pilha" style={{ flex: '1 1 280px', gap: 10 }}>
                    <div style={{ fontWeight: 600 }}>Leia o QR Code no app do seu banco</div>
                    <div className="suave">Ou use o Pix copia e cola:</div>
                    <div className="linha" style={{ gap: 8 }}>
                      <code className="copia-cola">{pix.qrTexto}</code>
                      <button className="btn btn-borda" onClick={copiar}>{copiado ? 'Copiado' : 'Copiar'}</button>
                    </div>
                    <div className="suave pequeno">
                      Valor: {dinheiro(pix.valor)} · {pix.mesReferencia} · Atleta: {pix.nomeAtleta} · Favorecido: Associação Esportiva Real Bonito
                    </div>
                  </div>
                </div>
                <div className="aviso aviso-ouro linha" role="status" style={{ gap: 10 }}>
                  <span className="ponto" aria-hidden="true" />
                  Aguardando o pagamento… assim que o Pix cair, esta tela confirma sozinha.
                </div>
              </>
            )}

            {etapa === 'pago' && pix && (
              <>
                <div className="aviso aviso-ok pilha" role="status" style={{ gap: 4 }}>
                  <strong style={{ fontSize: 17 }}>Pagamento confirmado!</strong>
                  <span>A mensalidade de {pix.mesReferencia} de {pix.nomeAtleta} já está registrada para a diretoria.</span>
                </div>
                <button className="btn btn-borda" style={{ alignSelf: 'flex-start' }} onClick={recomecar}>Pagar outra mensalidade</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
