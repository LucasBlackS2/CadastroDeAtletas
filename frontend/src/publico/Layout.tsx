import { NavLink, Outlet } from 'react-router-dom';
import { useDados } from '../componentes';
import type { Configuracao } from '../types';

const MENU = [
  { para: '/', nome: 'Início' },
  { para: '/noticias', nome: 'Notícias' },
  { para: '/agenda', nome: 'Treinos e torneios' },
  { para: '/galeria', nome: 'Galeria' },
  { para: '/o-clube', nome: 'O clube' },
  { para: '/mensalidade', nome: 'Mensalidade' },
];

export default function Layout() {
  const { dados: cfg } = useDados<Configuracao>('/api/publico/config', {});
  const insta = cfg.instagram || 'realbonito_';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="topo">
        <div className="container topo-linha">
          <NavLink to="/" className="marca">
            <img src="/logo.jpg" alt="Escudo da Associação Esportiva Real Bonito" />
            <div>
              <div className="marca-nome">REAL BONITO · AERB</div>
              <div className="marca-sub">Associação Esportiva · Badminton · Bonito, PE</div>
            </div>
          </NavLink>
          <nav className="menu" aria-label="Menu principal">
            {MENU.map((m) => (
              <NavLink key={m.para} to={m.para} end={m.para === '/'}>
                {m.nome}
              </NavLink>
            ))}
          </nav>
          <NavLink to="/login" className="btn btn-borda" style={{ background: 'transparent', color: '#fff', borderColor: 'var(--ouro)' }}>
            Área da diretoria
          </NavLink>
        </div>
      </header>

      <main className="container pagina" style={{ flex: 1, width: '100%' }}>
        <Outlet />
      </main>

      <footer className="rodape">
        <div className="container">
          <div>
            <strong style={{ color: '#fff' }}>Associação Esportiva Real Bonito (AERB)</strong> · Badminton · Desde 2018 · Associação sem fins lucrativos · Bonito, PE
          </div>
          <a href={`https://www.instagram.com/${insta}/`} target="_blank" rel="noreferrer">@{insta}</a>
        </div>
      </footer>
    </div>
  );
}
