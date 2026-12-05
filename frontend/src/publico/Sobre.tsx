import { useDados } from '../componentes';
import type { Configuracao } from '../types';
import { listaHorarios } from '../util';

export default function Sobre() {
  const { dados: cfg } = useDados<Configuracao>('/api/publico/config', {});
  const insta = cfg.instagram || 'realbonito_';

  return (
    <>
      <h1>O clube</h1>
      <p className="sub">Associação Esportiva Real Bonito (AERB)</p>
      <div className="grade-2">
        <section className="card pilha">
          <h2 style={{ fontSize: 22 }}>Quem somos</h2>
          <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{cfg.historia}</p>
          {cfg.conquistas && (
            <>
              <h2 style={{ fontSize: 22, marginTop: 8 }}>Conquistas</h2>
              <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{cfg.conquistas}</p>
            </>
          )}
        </section>
        <section className="card pilha" style={{ gap: 10 }}>
          <h2 style={{ fontSize: 22 }}>Contato e endereço</h2>
          {cfg.endereco && <div><strong>Local de treino:</strong> {cfg.endereco}</div>}
          {cfg.telefone && <div><strong>Telefone / WhatsApp:</strong> {cfg.telefone}</div>}
          {cfg.email && <div><strong>E-mail:</strong> <a href={`mailto:${cfg.email}`}>{cfg.email}</a></div>}
          <div><strong>Instagram:</strong> <a href={`https://www.instagram.com/${insta}/`} target="_blank" rel="noreferrer">@{insta}</a></div>
          {cfg.endereco && (
            <iframe
              title="Mapa do local de treino"
              src={`https://www.google.com/maps?q=${encodeURIComponent(cfg.endereco)}&output=embed`}
              style={{ width: '100%', height: 200, border: 0, borderRadius: 10 }}
              loading="lazy"
            />
          )}
          <h2 style={{ fontSize: 22, marginTop: 8 }}>Horários de treino</h2>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {listaHorarios(cfg.horarios).map((h) => <li key={h}>{h}</li>)}
          </ul>
          <p className="suave pequeno" style={{ margin: 0 }}>Quer treinar no clube? Fale com a diretoria. O cadastro do atleta é feito pela diretoria.</p>
        </section>
      </div>
    </>
  );
}
