import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, setToken } from '../api';
import { Mensagem } from '../componentes';

export default function Login() {
  const navegar = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [entrando, setEntrando] = useState(false);

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setEntrando(true);
    try {
      const r = await api<{ token: string }>('/api/auth/login', { body: { email, senha } });
      setToken(r.token);
      navegar('/painel');
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setEntrando(false);
    }
  }

  return (
    <form onSubmit={entrar} className="card pilha" style={{ maxWidth: 420, margin: '24px auto', padding: 32, gap: 16 }}>
      <h1 style={{ fontSize: 36 }}>Acesso da diretoria</h1>
      <p className="suave" style={{ margin: 0 }}>Somente membros da diretoria têm login.</p>
      <div className="campo">
        <label htmlFor="l-email">E-mail</label>
        <input id="l-email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="campo">
        <label htmlFor="l-senha">Senha</label>
        <input id="l-senha" type="password" required autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
      </div>
      <Mensagem erro={erro} />
      <button className="btn btn-escuro" disabled={entrando}>{entrando ? 'Entrando…' : 'Entrar no painel'}</button>
      <p className="pequeno suave" style={{ margin: 0, textAlign: 'center' }}>Esqueceu a senha? Peça ao presidente ou ao vice para cadastrar uma nova.</p>
    </form>
  );
}
