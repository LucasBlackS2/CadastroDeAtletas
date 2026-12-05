import { useState } from 'react';
import { useDados } from '../componentes';
import { urlFoto } from '../api';
import type { Album } from '../types';
import { data } from '../util';

export default function Galeria() {
  const { dados: albuns, carregando } = useDados<Album[]>('/api/publico/albuns', []);
  const [aberto, setAberto] = useState<Album | null>(null);

  if (aberto) {
    return (
      <>
        <button className="btn btn-claro" onClick={() => setAberto(null)} style={{ marginBottom: 16 }}>← Voltar aos álbuns</button>
        <h1>{aberto.titulo}</h1>
        <p className="sub">{data(aberto.data)} · {aberto.fotos.length} fotos</p>
        <div className="fotos">
          {aberto.fotos.map((f) => (
            <a key={f} href={urlFoto(f)} target="_blank" rel="noreferrer">
              <img src={urlFoto(f)} alt={`Foto do álbum ${aberto.titulo}`} loading="lazy" />
            </a>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <h1>Galeria de fotos</h1>
      <p className="sub">Álbuns por evento.</p>
      {!carregando && albuns.length === 0 && <p className="suave">Nenhum álbum publicado ainda.</p>}
      <div className="grade">
        {albuns.map((a) => (
          <button key={a.id} className="card" style={{ padding: 0, overflow: 'hidden', textAlign: 'left' }} onClick={() => setAberto(a)}>
            <div className="album-capa">
              {a.fotos.slice(0, 4).map((f) => <img key={f} src={urlFoto(f)} alt="" loading="lazy" />)}
            </div>
            <div style={{ padding: '14px 16px' }}>
              <div style={{ fontWeight: 600 }}>{a.titulo}</div>
              <div className="pequeno suave">{data(a.data)} · {a.fotos.length} fotos</div>
            </div>
          </button>
        ))}
      </div>
    </>
  );
}
