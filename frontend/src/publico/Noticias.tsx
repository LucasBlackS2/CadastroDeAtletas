import { useState } from 'react';
import { useDados } from '../componentes';
import { urlFoto } from '../api';
import type { Noticia } from '../types';
import { data } from '../util';

export default function Noticias() {
  const { dados: noticias, carregando } = useDados<Noticia[]>('/api/publico/noticias', []);
  const [aberta, setAberta] = useState<number | null>(null);
  const fixadas = noticias.filter((n) => n.fixada);
  const outras = noticias.filter((n) => !n.fixada);

  return (
    <>
      <h1>Notícias e avisos</h1>
      <p className="sub">Publicadas pela diretoria do clube.</p>

      {fixadas.map((n) => (
        <div className="aviso aviso-ouro" style={{ marginBottom: 16 }} key={n.id}>
          <strong>Aviso:</strong> {n.titulo}{n.resumo ? ` — ${n.resumo}` : ''}
        </div>
      ))}

      {!carregando && noticias.length === 0 && <p className="suave">Nenhuma notícia publicada ainda.</p>}

      <div className="pilha" style={{ gap: 16 }}>
        {outras.map((n) => (
          <article className="card linha" style={{ alignItems: 'flex-start', gap: 18 }} key={n.id}>
            {n.fotoId ? (
              <img src={urlFoto(n.fotoId)} alt="" style={{ width: 200, height: 130, objectFit: 'cover', borderRadius: 10 }} />
            ) : (
              <div className="foto-vazia" style={{ width: 200, height: 130, borderRadius: 10 }}>AERB</div>
            )}
            <div className="pilha" style={{ flex: '1 1 320px', gap: 6 }}>
              <div className="tag">{n.tag} · {data(n.publicadaEm)}</div>
              <h2 style={{ fontSize: 20 }}>{n.titulo}</h2>
              <p className="suave" style={{ margin: 0 }}>{n.resumo}</p>
              {n.texto && (
                <>
                  {aberta === n.id && <div style={{ whiteSpace: 'pre-line' }}>{n.texto}</div>}
                  <button className="btn btn-claro btn-pequeno" style={{ alignSelf: 'flex-start' }} onClick={() => setAberta(aberta === n.id ? null : n.id!)}>
                    {aberta === n.id ? 'Fechar' : 'Ler notícia completa'}
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
