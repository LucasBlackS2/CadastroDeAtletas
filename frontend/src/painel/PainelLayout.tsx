import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { api, getToken, setToken } from '../api';
import type { Membro } from '../types';
import { nomeCargo } from '../util';

const MembroContexto = createContext<Membro | null>(null);
/** Membro da diretoria logado (para saber se é presidente ou vice). */
export const useMembro = () => useContext(MembroContexto);

const MENU = [
  { para: '/painel', nome: 'Resumo', fim: true },
  { para: '/painel/atletas', nome: 'Atletas' },
  { para: '/painel/punicoes', nome: 'Punições e suspensões' },
  { para: '/painel/mensalidade', nome: 'Mensalidade' },
  { para: '/painel/viagens', nome: 'Viagens e autorizações' },
  { para: '/painel/publicar', nome: 'Publicar no site' },
  { para: '/painel/diretoria', nome: 'Diretoria' },
  { para: '/painel/clube', nome: 'Dados do clube' },
];

export default function PainelLayout() {
  const navegar = useNavigate();
  const [membro, setMembro] = useState<Membro | null>(null);

  useEffect(() => {
    if (!getToken()) return;
    api<Membro>('/api/painel/eu').then(setMembro).catch(() => undefined);
  }, []);

  if (!getToken()) return <Navigate to="/login" replace />;

  function sair() {
    setToken(null);
    navegar('/');
  }

  return (
    <MembroContexto.Provider value={membro}>
      <div style={{ minHeight: '100vh' }}>
        <header className="painel-topo nao-imprimir">
          <div className="linha">
            <img src="/logo.jpg" alt="Escudo da AERB" />
            <div className="titulo" style={{ fontWeight: 700, fontSize: 22, marginRight: 'auto' }}>PAINEL DA DIRETORIA · AERB</div>
            {membro && (
              <div className="pequeno" style={{ color: '#d6e7dc' }}>
                Logado como <strong style={{ color: '#fff' }}>{membro.nome} · {nomeCargo(membro.cargo)}</strong>
              </div>
            )}
            <a href="/" style={{ color: '#fff' }} className="pequeno">Ver site</a>
            <button className="btn btn-pequeno btn-ouro" onClick={sair}>Sair</button>
          </div>
        </header>
        <div className="painel-corpo">
          <nav className="painel-menu nao-imprimir" aria-label="Menu do painel">
            {MENU.map((m) => (
              <NavLink key={m.para} to={m.para} end={m.fim}>{m.nome}</NavLink>
            ))}
          </nav>
          <main className="painel-conteudo">
            <Outlet />
          </main>
        </div>
      </div>
    </MembroContexto.Provider>
  );
}
