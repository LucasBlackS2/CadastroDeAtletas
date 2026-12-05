import { FormEvent, useState } from 'react';
import { api, enviarFoto, urlFoto } from '../api';
import { Mensagem, useDados } from '../componentes';
import type { Album, Evento, Noticia, Resultado } from '../types';
import { data, dataCurta, hora } from '../util';

type Aba = 'noticias' | 'agenda' | 'resultados' | 'galeria';

export default function Publicar() {
  const [aba, setAba] = useState<Aba>('noticias');
  const abas: { id: Aba; nome: string }[] = [
    { id: 'noticias', nome: 'Notícias e avisos' },
    { id: 'agenda', nome: 'Treinos e torneios' },
    { id: 'resultados', nome: 'Resultados' },
    { id: 'galeria', nome: 'Galeria de fotos' },
  ];
  return (
    <>
      <h1>Publicar no site</h1>
      <p className="suave" style={{ margin: 0 }}>Tudo que aparece no site é publicado pela diretoria por aqui.</p>
      <div className="abas" role="tablist">
        {abas.map((a) => (
          <button key={a.id} role="tab" aria-selected={aba === a.id} className={aba === a.id ? 'ativa' : ''} onClick={() => setAba(a.id)}>{a.nome}</button>
        ))}
      </div>
      {aba === 'noticias' && <Noticias />}
      {aba === 'agenda' && <Agenda />}
      {aba === 'resultados' && <Resultados />}
      {aba === 'galeria' && <Galeria />}
    </>
  );
}

const NOTICIA_VAZIA: Noticia = { titulo: '', resumo: '', texto: '', tag: 'Clube', fixada: false, fotoId: null };

function Noticias() {
  const { dados: lista, recarregar } = useDados<Noticia[]>('/api/publico/noticias', []);
  const [n, setN] = useState<Noticia>(NOTICIA_VAZIA);
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      if (n.id) await api(`/api/painel/noticias/${n.id}`, { method: 'PUT', body: n });
      else await api('/api/painel/noticias', { body: n });
      setOk(n.id ? 'Notícia atualizada.' : 'Notícia publicada no site.');
      setN(NOTICIA_VAZIA);
      recarregar();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  async function foto(arquivo?: File) {
    if (!arquivo) return;
    try {
      setN({ ...n, fotoId: await enviarFoto(arquivo, true) });
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <>
      <form onSubmit={salvar} className="card pilha" style={{ gap: 14 }}>
        <h2>{n.id ? 'Editar notícia' : 'Nova notícia ou aviso'}</h2>
        <div className="campos">
          <div className="campo campo-inteiro"><label htmlFor="n-tit">Título</label><input id="n-tit" required value={n.titulo} onChange={(e) => setN({ ...n, titulo: e.target.value })} /></div>
          <div className="campo"><label htmlFor="n-tag">Assunto</label>
            <select id="n-tag" value={n.tag} onChange={(e) => setN({ ...n, tag: e.target.value })}>
              {['Clube', 'Torneio', 'Resultado', 'Aviso', 'Evento'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="campo"><label htmlFor="n-foto">Foto (opcional)</label><input id="n-foto" type="file" accept="image/*" onChange={(e) => foto(e.target.files?.[0])} /></div>
          <div className="campo campo-inteiro"><label htmlFor="n-res">Resumo (aparece na lista)</label><input id="n-res" value={n.resumo} onChange={(e) => setN({ ...n, resumo: e.target.value })} /></div>
          <div className="campo campo-inteiro"><label htmlFor="n-txt">Texto completo</label><textarea id="n-txt" value={n.texto} onChange={(e) => setN({ ...n, texto: e.target.value })} /></div>
        </div>
        {n.fotoId && <img src={urlFoto(n.fotoId)} alt="Foto da notícia" style={{ width: 200, borderRadius: 10 }} />}
        <label className="caixa"><input type="checkbox" checked={n.fixada} onChange={(e) => setN({ ...n, fixada: e.target.checked })} />Fixar no topo como aviso importante</label>
        <Mensagem erro={erro} ok={ok} />
        <div className="linha">
          <button className="btn">{n.id ? 'Salvar alterações' : 'Publicar'}</button>
          {n.id && <button type="button" className="btn btn-borda" onClick={() => setN(NOTICIA_VAZIA)}>Cancelar</button>}
        </div>
      </form>
      <section className="card">
        <h2 style={{ marginBottom: 8 }}>Publicadas</h2>
        {lista.map((x) => (
          <div className="item-lista" key={x.id}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{x.fixada && <span className="badge badge-alerta" style={{ marginRight: 6 }}>Fixada</span>}{x.titulo}</div>
              <div className="pequeno suave">{x.tag} · {data(x.publicadaEm)}</div>
            </div>
            <button className="btn btn-borda btn-pequeno" onClick={() => { setOk(''); setN(x); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Editar</button>
            <button className="btn btn-perigo btn-pequeno" onClick={async () => { if (window.confirm('Apagar esta notícia?')) { await api(`/api/painel/noticias/${x.id}`, { method: 'DELETE' }); recarregar(); } }}>Apagar</button>
          </div>
        ))}
        {lista.length === 0 && <p className="suave">Nenhuma notícia ainda.</p>}
      </section>
    </>
  );
}

function Agenda() {
  const { dados: lista, recarregar } = useDados<Evento[]>('/api/painel/eventos', []);
  const [ev, setEv] = useState<Evento>({ tipo: 'TREINO', titulo: '', local: '', dataHora: '' });
  const [erro, setErro] = useState('');

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      await api('/api/painel/eventos', { body: { ...ev, dataHora: ev.dataHora.length === 16 ? ev.dataHora + ':00' : ev.dataHora } });
      setEv({ ...ev, titulo: '', dataHora: '' });
      recarregar();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <>
      <form onSubmit={salvar} className="card pilha" style={{ gap: 14 }}>
        <h2>Novo treino ou torneio</h2>
        <div className="campos">
          <div className="campo"><label htmlFor="e-tipo">Tipo</label><select id="e-tipo" value={ev.tipo} onChange={(e) => setEv({ ...ev, tipo: e.target.value as Evento['tipo'] })}><option value="TREINO">Treino</option><option value="TORNEIO">Torneio</option></select></div>
          <div className="campo" style={{ gridColumn: 'span 2' }}><label htmlFor="e-tit">Título</label><input id="e-tit" required value={ev.titulo} onChange={(e) => setEv({ ...ev, titulo: e.target.value })} placeholder="Ex.: Treino Sub-15" /></div>
          <div className="campo"><label htmlFor="e-data">Data e hora</label><input id="e-data" type="datetime-local" required value={ev.dataHora} onChange={(e) => setEv({ ...ev, dataHora: e.target.value })} /></div>
          <div className="campo" style={{ gridColumn: 'span 2' }}><label htmlFor="e-local">Local</label><input id="e-local" value={ev.local} onChange={(e) => setEv({ ...ev, local: e.target.value })} placeholder="Ginásio do clube" /></div>
        </div>
        <Mensagem erro={erro} />
        <button className="btn" style={{ alignSelf: 'flex-start' }}>Publicar na agenda</button>
      </form>
      <section className="card">
        <h2 style={{ marginBottom: 8 }}>Agenda</h2>
        {lista.map((x) => (
          <div className="item-lista" key={x.id}>
            <div className="data-caixa"><strong>{dataCurta(x.dataHora)}</strong><span className="pequeno suave">{hora(x.dataHora)}</span></div>
            <div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>{x.titulo}</div><div className="pequeno suave">{x.tipo === 'TORNEIO' ? 'Torneio' : 'Treino'} · {x.local}</div></div>
            <button className="btn btn-perigo btn-pequeno" onClick={async () => { await api(`/api/painel/eventos/${x.id}`, { method: 'DELETE' }); recarregar(); }}>Apagar</button>
          </div>
        ))}
        {lista.length === 0 && <p className="suave">Nada na agenda.</p>}
      </section>
    </>
  );
}

function Resultados() {
  const { dados: lista, recarregar } = useDados<Resultado[]>('/api/publico/resultados', []);
  const [r, setR] = useState<Resultado>({ data: '', jogo: '', placar: '', competicao: '', vitoria: true });
  const [erro, setErro] = useState('');

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      await api('/api/painel/resultados', { body: { ...r, data: r.data || null } });
      setR({ ...r, jogo: '', placar: '' });
      recarregar();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <>
      <form onSubmit={salvar} className="card pilha" style={{ gap: 14 }}>
        <h2>Lançar resultado</h2>
        <div className="campos">
          <div className="campo"><label htmlFor="r-data">Data</label><input id="r-data" type="date" value={r.data} onChange={(e) => setR({ ...r, data: e.target.value })} /></div>
          <div className="campo" style={{ gridColumn: 'span 2' }}><label htmlFor="r-jogo">Jogo</label><input id="r-jogo" required value={r.jogo} onChange={(e) => setR({ ...r, jogo: e.target.value })} placeholder="Caio Ferreira x Fulano" /></div>
          <div className="campo"><label htmlFor="r-placar">Placar</label><input id="r-placar" value={r.placar} onChange={(e) => setR({ ...r, placar: e.target.value })} placeholder="2 x 0 (21-15, 21-18)" /></div>
          <div className="campo" style={{ gridColumn: 'span 2' }}><label htmlFor="r-comp">Competição e categoria</label><input id="r-comp" value={r.competicao} onChange={(e) => setR({ ...r, competicao: e.target.value })} placeholder="Simples adulto · Etapa Regional" /></div>
          <div className="campo"><label htmlFor="r-res">Resultado</label><select id="r-res" value={r.vitoria ? 's' : 'n'} onChange={(e) => setR({ ...r, vitoria: e.target.value === 's' })}><option value="s">Vitória</option><option value="n">Derrota</option></select></div>
        </div>
        <Mensagem erro={erro} />
        <button className="btn" style={{ alignSelf: 'flex-start' }}>Publicar resultado</button>
      </form>
      <section className="card">
        <h2 style={{ marginBottom: 8 }}>Resultados publicados</h2>
        {lista.map((x) => (
          <div className="item-lista" key={x.id}>
            <div className="pequeno suave" style={{ width: 56 }}>{dataCurta(x.data)}</div>
            <div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>{x.jogo}</div><div className="pequeno suave">{x.placar} · {x.competicao}</div></div>
            <span className={`badge ${x.vitoria ? 'badge-ok' : 'badge-erro'}`}>{x.vitoria ? 'Vitória' : 'Derrota'}</span>
            <button className="btn btn-perigo btn-pequeno" onClick={async () => { await api(`/api/painel/resultados/${x.id}`, { method: 'DELETE' }); recarregar(); }}>Apagar</button>
          </div>
        ))}
        {lista.length === 0 && <p className="suave">Nenhum resultado ainda.</p>}
      </section>
    </>
  );
}

function Galeria() {
  const { dados: albuns, recarregar } = useDados<Album[]>('/api/publico/albuns', []);
  const [titulo, setTitulo] = useState('');
  const [dataAlbum, setDataAlbum] = useState('');
  const [enviando, setEnviando] = useState<number | null>(null);
  const [erro, setErro] = useState('');

  async function criar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      await api('/api/painel/albuns', { body: { titulo, data: dataAlbum || null, fotos: [] } });
      setTitulo('');
      setDataAlbum('');
      recarregar();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  async function enviarFotos(album: Album, arquivos: FileList | null) {
    if (!arquivos?.length) return;
    setErro('');
    setEnviando(album.id!);
    try {
      const ids: number[] = [];
      for (const f of Array.from(arquivos)) ids.push(await enviarFoto(f, true));
      await api(`/api/painel/albuns/${album.id}/fotos`, { body: { arquivos: ids } });
      recarregar();
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setEnviando(null);
    }
  }

  return (
    <>
      <form onSubmit={criar} className="card pilha" style={{ gap: 14 }}>
        <h2>Novo álbum</h2>
        <div className="campos">
          <div className="campo" style={{ gridColumn: 'span 2' }}><label htmlFor="g-tit">Nome do álbum</label><input id="g-tit" required value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Copa de Badminton 2026" /></div>
          <div className="campo"><label htmlFor="g-data">Data</label><input id="g-data" type="date" value={dataAlbum} onChange={(e) => setDataAlbum(e.target.value)} /></div>
        </div>
        <button className="btn" style={{ alignSelf: 'flex-start' }}>Criar álbum</button>
      </form>
      <p className="pequeno suave" style={{ margin: 0 }}>Antes de publicar fotos de atletas menores, confira se os pais autorizaram o uso de imagem no cadastro do atleta.</p>
      <Mensagem erro={erro} />
      <div className="grade">
        {albuns.map((a) => (
          <div className="card pilha" key={a.id} style={{ gap: 10 }}>
            <div style={{ fontWeight: 600 }}>{a.titulo}</div>
            <div className="pequeno suave">{data(a.data)} · {a.fotos.length} fotos</div>
            <div className="album-capa" style={{ borderRadius: 8, overflow: 'hidden' }}>
              {a.fotos.slice(0, 4).map((f) => <img key={f} src={urlFoto(f)} alt="" />)}
            </div>
            <label className="btn btn-claro" style={{ cursor: 'pointer' }}>
              {enviando === a.id ? 'Enviando…' : 'Enviar fotos'}
              <input type="file" accept="image/*" multiple hidden onChange={(e) => enviarFotos(a, e.target.files)} />
            </label>
            <button className="btn btn-perigo btn-pequeno" onClick={async () => { if (window.confirm('Apagar o álbum e todas as fotos?')) { await api(`/api/painel/albuns/${a.id}`, { method: 'DELETE' }); recarregar(); } }}>Apagar álbum</button>
          </div>
        ))}
      </div>
    </>
  );
}
