import { Link } from 'react-router-dom';
import { useDados } from '../componentes';
import { urlFoto } from '../api';
import type { Evento, Noticia, Resultado } from '../types';
import { data, dataCurta, hora } from '../util';

export default function Inicio() {
  const { dados: noticias } = useDados<Noticia[]>('/api/publico/noticias', []);
  const { dados: eventos } = useDados<Evento[]>('/api/publico/eventos', []);
  const { dados: resultados } = useDados<Resultado[]>('/api/publico/resultados', []);

  const proximo = eventos.find((e) => e.tipo === 'TORNEIO') ?? eventos[0];
  const ultimo = resultados[0];

  return (
    <>
      <section className="grade-2" style={{ alignItems: 'stretch' }}>
        <div className="hero">
          <div className="sobretitulo">ASSOCIAÇÃO SEM FINS LUCRATIVOS · DESDE 2018</div>
          <h1>Badminton que forma atletas e une Bonito</h1>
          <p>Treinos para todas as idades, participação em torneios e um clube feito pela comunidade. Acompanhe a agenda, os resultados e as notícias.</p>
          <div className="linha">
            <Link to="/agenda" className="btn btn-ouro">Ver agenda de treinos</Link>
            <Link to="/mensalidade" className="btn" style={{ background: 'transparent', border: '1px solid #fff' }}>Mensalidade</Link>
          </div>
        </div>

        <div className="card pilha" style={{ gap: 14 }}>
          <div className="rotulo">Próximo compromisso</div>
          {proximo ? (
            <>
              <div className="titulo" style={{ fontSize: 32, fontWeight: 700 }}>{proximo.titulo}</div>
              <div className="suave">{data(proximo.dataHora)} · {hora(proximo.dataHora)}{proximo.local ? ` · ${proximo.local}` : ''}</div>
            </>
          ) : (
            <div className="suave">A agenda será publicada em breve.</div>
          )}
          <div className="rotulo" style={{ borderTop: '1px solid var(--borda)', paddingTop: 14 }}>Último resultado</div>
          {ultimo ? (
            <>
              <div className="titulo" style={{ fontSize: 24, fontWeight: 700 }}>{ultimo.jogo}</div>
              <div className="suave pequeno">{ultimo.placar} · {ultimo.competicao} · {dataCurta(ultimo.data)}</div>
            </>
          ) : (
            <div className="suave">Nenhum resultado publicado ainda.</div>
          )}
          <Link to="/agenda" className="btn btn-claro" style={{ alignSelf: 'flex-start' }}>Ver todos os resultados</Link>
        </div>
      </section>

      <h2 className="titulo" style={{ fontSize: 30, margin: '40px 0 16px' }}>Últimas notícias</h2>
      {noticias.length === 0 && <p className="suave">Nenhuma notícia publicada ainda.</p>}
      <div className="grade">
        {noticias.slice(0, 3).map((n) => (
          <article className="noticia-card" key={n.id}>
            {n.fotoId ? <img src={urlFoto(n.fotoId)} alt="" /> : <div className="foto-vazia">AERB</div>}
            <div className="corpo">
              <div className="tag">{n.tag} · {dataCurta(n.publicadaEm)}</div>
              <h3 style={{ fontSize: 18 }}>{n.titulo}</h3>
              <p className="suave" style={{ margin: 0 }}>{n.resumo}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
