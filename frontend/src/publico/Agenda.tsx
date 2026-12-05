import { useDados } from '../componentes';
import type { Evento, Resultado } from '../types';
import { dataCurta, hora } from '../util';

export default function Agenda() {
  const { dados: eventos } = useDados<Evento[]>('/api/publico/eventos', []);
  const { dados: resultados } = useDados<Resultado[]>('/api/publico/resultados', []);

  return (
    <>
      <h1>Treinos e torneios</h1>
      <p className="sub">Agenda do clube e resultados das partidas.</p>
      <div className="grade-2">
        <section className="card">
          <h2 style={{ fontSize: 20, marginBottom: 8 }}>Próximos</h2>
          {eventos.length === 0 && <p className="suave">Nada marcado por enquanto.</p>}
          {eventos.map((e) => (
            <div className="item-lista" key={e.id}>
              <div className="data-caixa">
                <strong>{dataCurta(e.dataHora)}</strong>
                <span className="pequeno suave">{hora(e.dataHora)}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{e.titulo}</div>
                <div className="pequeno suave">{e.local}</div>
              </div>
              <span className={`badge ${e.tipo === 'TORNEIO' ? 'badge-forte' : 'badge-neutro'}`}>
                {e.tipo === 'TORNEIO' ? 'Torneio' : 'Treino'}
              </span>
            </div>
          ))}
        </section>
        <section className="card">
          <h2 style={{ fontSize: 20, marginBottom: 8 }}>Resultados</h2>
          {resultados.length === 0 && <p className="suave">Nenhum resultado publicado ainda.</p>}
          {resultados.map((r) => (
            <div className="item-lista" key={r.id}>
              <div className="pequeno suave" style={{ width: 56 }}>{dataCurta(r.data)}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{r.jogo}</div>
                <div className="pequeno suave">{r.placar} · {r.competicao}</div>
              </div>
              <span className={`badge ${r.vitoria ? 'badge-ok' : 'badge-erro'}`}>{r.vitoria ? 'Vitória' : 'Derrota'}</span>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
