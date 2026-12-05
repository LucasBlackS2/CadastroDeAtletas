import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Mensagem, useDados } from '../componentes';
import type { Atleta, Viagem } from '../types';
import { data } from '../util';
import { useMembro } from './PainelLayout';

const NOVA: Viagem = { torneio: '', cidade: '', ida: '', volta: '', responsavel: '', transporte: '', atletas: [] };

export default function Viagens() {
  const membro = useMembro();
  const { dados: viagens, recarregar } = useDados<Viagem[]>('/api/painel/viagens', []);
  const { dados: atletas } = useDados<Atleta[]>('/api/painel/atletas', []);
  const [selecionada, setSelecionada] = useState<number | null>(null);
  const [nova, setNova] = useState<Viagem | null>(null);
  const [atletaId, setAtletaId] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (selecionada == null && viagens.length) setSelecionada(viagens[0].id!);
  }, [viagens, selecionada]);

  const v = viagens.find((x) => x.id === selecionada);
  const podeAssinar = membro?.presidenteOuVice ?? false;

  async function acao(fn: () => Promise<unknown>) {
    setErro('');
    try {
      await fn();
      await recarregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function criar(e: FormEvent) {
    e.preventDefault();
    if (!nova) return;
    await acao(async () => {
      const criada = await api<Viagem>('/api/painel/viagens', { body: { ...nova, ida: nova.ida || null, volta: nova.volta || null } });
      setSelecionada(criada.id!);
      setNova(null);
    });
  }

  const liberados = v ? v.atletas.filter((x) => x.liberado).length : 0;

  return (
    <>
      <div className="linha entre">
        <h1>Viagens e autorizações</h1>
        {!nova && <button className="btn" onClick={() => setNova({ ...NOVA })}>+ Nova viagem</button>}
      </div>
      <p className="suave" style={{ margin: 0 }}>
        A autorização precisa de duas assinaturas: a dos pais e a da diretoria do clube (presidente ou vice). Só com as duas o atleta fica liberado para viajar.
      </p>
      <Mensagem erro={erro} />

      {nova && (
        <form onSubmit={criar} className="card pilha" style={{ gap: 14 }}>
          <h2>Nova viagem</h2>
          <div className="campos">
            <div className="campo"><label htmlFor="v-torneio">Torneio</label><input id="v-torneio" required value={nova.torneio} onChange={(e) => setNova({ ...nova, torneio: e.target.value })} /></div>
            <div className="campo"><label htmlFor="v-cidade">Cidade</label><input id="v-cidade" value={nova.cidade} onChange={(e) => setNova({ ...nova, cidade: e.target.value })} /></div>
            <div className="campo"><label htmlFor="v-ida">Ida</label><input id="v-ida" type="date" value={nova.ida} onChange={(e) => setNova({ ...nova, ida: e.target.value })} /></div>
            <div className="campo"><label htmlFor="v-volta">Volta</label><input id="v-volta" type="date" value={nova.volta} onChange={(e) => setNova({ ...nova, volta: e.target.value })} /></div>
            <div className="campo"><label htmlFor="v-resp">Responsável pela viagem</label><input id="v-resp" value={nova.responsavel} onChange={(e) => setNova({ ...nova, responsavel: e.target.value })} /></div>
            <div className="campo"><label htmlFor="v-transp">Transporte</label><input id="v-transp" value={nova.transporte} onChange={(e) => setNova({ ...nova, transporte: e.target.value })} placeholder="Van, ônibus…" /></div>
          </div>
          <div className="linha">
            <button className="btn">Criar viagem</button>
            <button type="button" className="btn btn-borda" onClick={() => setNova(null)}>Cancelar</button>
          </div>
        </form>
      )}

      {viagens.length > 1 && (
        <div className="abas" role="tablist">
          {viagens.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === selecionada} className={x.id === selecionada ? 'ativa' : ''} onClick={() => setSelecionada(x.id!)}>
              {x.torneio}
            </button>
          ))}
        </div>
      )}

      {viagens.length === 0 && !nova && <p className="suave">Nenhuma viagem cadastrada ainda.</p>}

      {v && (
        <section className="card pilha" style={{ gap: 14 }}>
          <div className="filtros" style={{ alignItems: 'center' }}>
            <div style={{ flex: '1 1 260px' }}>
              <div style={{ fontWeight: 600, fontSize: 17 }}>{v.torneio}{v.cidade ? ` — ${v.cidade}` : ''}</div>
              <div className="pequeno suave">
                Ida {data(v.ida) || '—'} · Volta {data(v.volta) || '—'} · Responsável: {v.responsavel || '—'} · Transporte: {v.transporte || '—'}
              </div>
            </div>
            <div className="pequeno"><strong>{liberados}</strong> de {v.atletas.length} atletas liberados para viajar</div>
            <button className="btn btn-perigo btn-pequeno" onClick={() => window.confirm('Excluir esta viagem?') && acao(() => api(`/api/painel/viagens/${v.id}`, { method: 'DELETE' }).then(() => setSelecionada(null)))}>Excluir viagem</button>
          </div>

          <div className="linha" style={{ alignItems: 'end' }}>
            <div className="campo" style={{ flex: '1 1 240px' }}>
              <label htmlFor="v-atleta">Inscrever atleta na viagem</label>
              <select id="v-atleta" value={atletaId} onChange={(e) => setAtletaId(e.target.value)}>
                <option value="">Escolha o atleta…</option>
                {atletas.map((a) => <option key={a.id} value={a.id}>{a.nome} ({a.categoria})</option>)}
              </select>
            </div>
            <button className="btn" disabled={!atletaId} onClick={() => acao(() => api(`/api/painel/viagens/${v.id}/atletas`, { body: { atletaId: Number(atletaId) } }).then(() => setAtletaId('')))}>
              Inscrever
            </button>
          </div>

          {!podeAssinar && <p className="pequeno suave" style={{ margin: 0 }}>A assinatura da diretoria só pode ser feita pelo presidente ou pelo vice.</p>}

          <div className="tabela-caixa">
            <table>
              <thead><tr><th>Atleta</th><th>Categoria</th><th>Responsável</th><th>Assinatura dos pais</th><th>Assinatura da diretoria</th><th>Situação</th><th></th></tr></thead>
              <tbody>
                {v.atletas.map((x) => (
                  <tr key={x.id}>
                    <td style={{ fontWeight: 600 }}>{x.atleta.nome}</td>
                    <td>{x.atleta.categoria}</td>
                    <td>{x.atleta.nomeMae || x.atleta.nomePai || '—'}</td>
                    <td>
                      <button className={`badge ${x.assinaturaPais ? 'badge-ok' : 'badge-alerta'}`} title="Clique para marcar ou desmarcar" onClick={() => acao(() => api(`/api/painel/viagens/inscricoes/${x.id}/pais`, { method: 'POST' }))}>
                        {x.assinaturaPais ? 'Assinada' : 'Pendente'}
                      </button>
                    </td>
                    <td>
                      <button
                        className={`badge ${x.assinaturaDiretoria ? 'badge-ok' : 'badge-alerta'}`}
                        disabled={!podeAssinar}
                        title={podeAssinar ? 'Clique para assinar como diretoria' : 'Só presidente ou vice'}
                        onClick={() => acao(() => api(`/api/painel/viagens/inscricoes/${x.id}/diretoria`, { method: 'POST' }))}
                      >
                        {x.assinaturaDiretoria ? `Assinada · ${x.diretoriaCargo}` : 'Pendente'}
                      </button>
                    </td>
                    <td><span className={`badge ${x.liberado ? 'badge-forte' : 'badge-erro'}`}>{x.liberado ? 'Liberado para viajar' : 'Não liberado'}</span></td>
                    <td className="linha" style={{ gap: 6, flexWrap: 'nowrap' }}>
                      <Link className="btn btn-borda btn-pequeno" to={`/painel/viagens/${v.id}/termo/${x.id}`} target="_blank">Gerar termo para assinar</Link>
                      <button className="btn btn-perigo btn-pequeno" onClick={() => acao(() => api(`/api/painel/viagens/${v.id}/atletas/${x.id}`, { method: 'DELETE' }))}>Tirar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {v.atletas.length === 0 && <p className="suave">Nenhum atleta inscrito nesta viagem.</p>}
          </div>
        </section>
      )}
    </>
  );
}
