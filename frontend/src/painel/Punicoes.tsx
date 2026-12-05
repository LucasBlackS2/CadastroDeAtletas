import { FormEvent, useState } from 'react';
import { api } from '../api';
import { Mensagem, useDados } from '../componentes';
import type { Atleta, Punicao, TipoPunicao } from '../types';
import { data, nomePunicao, TIPOS_PUNICAO } from '../util';

export default function Punicoes() {
  const { dados: atletas, recarregar: recarregarAtletas } = useDados<Atleta[]>('/api/painel/atletas', []);
  const { dados: punicoes, recarregar } = useDados<Punicao[]>('/api/painel/punicoes', []);
  const [atletaId, setAtletaId] = useState('');
  const [tipo, setTipo] = useState<TipoPunicao>('ADVERTENCIA');
  const [torneios, setTorneios] = useState('0');
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState('');

  const situacao = (id?: number) => atletas.find((a) => a.id === id)?.situacao ?? 'ATIVO';

  async function registrar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      await api('/api/painel/punicoes', { body: { atletaId: Number(atletaId || atletas[0]?.id), tipo, torneiosFora: Number(torneios) || 0, motivo } });
      setMotivo('');
      setTorneios('0');
      recarregar();
      recarregarAtletas();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  async function liberar(id?: number) {
    await api(`/api/painel/atletas/${id}/liberar`, { method: 'POST' });
    recarregarAtletas();
  }

  async function excluir(p: Punicao) {
    if (!window.confirm('Apagar este registro de punição?')) return;
    await api(`/api/painel/punicoes/${p.id}`, { method: 'DELETE' });
    recarregar();
  }

  const suspensos = atletas.filter((a) => a.situacao === 'SUSPENSO');

  return (
    <>
      <h1>Punições e suspensões</h1>
      <form onSubmit={registrar} className="filtros" style={{ background: '#fff6df', border: '1px solid var(--ouro-claro)' }}>
        <div className="campo" style={{ flex: '2 1 200px' }}>
          <label htmlFor="p-atleta">Atleta</label>
          <select id="p-atleta" value={atletaId} onChange={(e) => setAtletaId(e.target.value)}>
            {atletas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="p-tipo">Tipo</label>
          <select id="p-tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoPunicao)}>
            {TIPOS_PUNICAO.map((t) => <option key={t.valor} value={t.valor}>{t.nome}</option>)}
          </select>
        </div>
        <div className="campo" style={{ flex: '0 1 130px' }}>
          <label htmlFor="p-torn">Torneios fora</label>
          <input id="p-torn" type="number" min={0} value={torneios} onChange={(e) => setTorneios(e.target.value)} />
        </div>
        <div className="campo" style={{ flex: '3 1 240px' }}>
          <label htmlFor="p-motivo">Motivo</label>
          <input id="p-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: conduta antidesportiva, falta no treino" />
        </div>
        <button className="btn btn-escuro" disabled={atletas.length === 0}>Registrar punição</button>
      </form>
      <p className="pequeno suave" style={{ margin: 0 }}>Ao registrar uma suspensão, o atleta passa a aparecer como Suspenso até ser liberado.</p>
      <Mensagem erro={erro} />

      {suspensos.length > 0 && (
        <section className="card pilha">
          <h2>Suspensos agora</h2>
          {suspensos.map((a) => (
            <div className="item-lista" key={a.id}>
              <div style={{ flex: 1, fontWeight: 600 }}>{a.nome} <span className="pequeno suave">· {a.categoria}</span></div>
              <button className="btn btn-borda btn-pequeno" onClick={() => liberar(a.id)}>Liberar atleta</button>
            </div>
          ))}
        </section>
      )}

      <section className="card">
        <h2 style={{ marginBottom: 12 }}>Histórico</h2>
        <div className="tabela-caixa">
          <table>
            <thead><tr><th>Data</th><th>Atleta</th><th>Tipo</th><th>Torneios fora</th><th>Motivo</th><th>Situação atual</th><th></th></tr></thead>
            <tbody>
              {punicoes.map((p) => (
                <tr key={p.id}>
                  <td>{data(p.data)}</td>
                  <td style={{ fontWeight: 600 }}>{p.atleta.nome}</td>
                  <td>{nomePunicao(p.tipo)}</td>
                  <td>{p.torneiosFora}</td>
                  <td>{p.motivo || '—'}</td>
                  <td><span className={`badge ${situacao(p.atleta.id) === 'SUSPENSO' ? 'badge-erro' : 'badge-ok'}`}>{situacao(p.atleta.id) === 'SUSPENSO' ? 'Suspenso' : 'Ativo'}</span></td>
                  <td><button className="btn btn-perigo btn-pequeno" onClick={() => excluir(p)}>Apagar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {punicoes.length === 0 && <p className="suave">Nenhuma punição registrada.</p>}
        </div>
      </section>
    </>
  );
}
