import { FormEvent, useState } from 'react';
import { api } from '../api';
import { Mensagem, useDados } from '../componentes';
import type { Cargo, Membro } from '../types';
import { CARGOS, iniciais, nomeCargo } from '../util';
import { useMembro } from './PainelLayout';

export default function Diretoria() {
  const eu = useMembro();
  const { dados: membros, recarregar } = useDados<Membro[]>('/api/painel/membros', []);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [cargo, setCargo] = useState<Cargo>('PRESIDENTE');
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');

  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [erroSenha, setErroSenha] = useState('');
  const [okSenha, setOkSenha] = useState('');

  const pode = eu?.presidenteOuVice ?? false;

  async function cadastrar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      await api('/api/painel/membros', { body: { nome, email, senha, cargo } });
      setOk(`${nome} cadastrado(a). Passe o e-mail e a senha para a pessoa entrar.`);
      setNome('');
      setEmail('');
      setSenha('');
      recarregar();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  async function remover(m: Membro) {
    if (!window.confirm(`Tirar o acesso de ${m.nome}?`)) return;
    try {
      await api(`/api/painel/membros/${m.id}`, { method: 'DELETE' });
      recarregar();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  async function trocarSenha(e: FormEvent) {
    e.preventDefault();
    setErroSenha('');
    try {
      await api('/api/painel/minha-senha', { body: { senhaAtual: atual, novaSenha: nova } });
      setOkSenha('Senha trocada.');
      setAtual('');
      setNova('');
    } catch (err) {
      setErroSenha((err as Error).message);
    }
  }

  return (
    <>
      <h1>Diretoria</h1>

      <section className="grade">
        {membros.map((m) => (
          <div className="card linha" key={m.id} style={{ gap: 12, padding: 16 }}>
            <div className="avatar" style={{ width: 44, height: 44, background: 'var(--verde)', color: '#fff' }}>{iniciais(m.nome)}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{m.nome}</div>
              <div className="pequeno suave">{nomeCargo(m.cargo)} · {m.email}</div>
            </div>
            {pode && eu?.id !== m.id && <button className="btn btn-perigo btn-pequeno" onClick={() => remover(m)}>Tirar acesso</button>}
          </div>
        ))}
      </section>

      {pode ? (
        <form onSubmit={cadastrar} className="card pilha" style={{ gap: 14 }}>
          <h2>Cadastrar membro da diretoria</h2>
          <div className="campos">
            <div className="campo"><label htmlFor="d-nome">Nome</label><input id="d-nome" required value={nome} onChange={(e) => setNome(e.target.value)} /></div>
            <div className="campo"><label htmlFor="d-cargo">Cargo</label>
              <select id="d-cargo" value={cargo} onChange={(e) => setCargo(e.target.value as Cargo)}>
                {CARGOS.map((c) => <option key={c.valor} value={c.valor}>{c.nome}</option>)}
              </select>
            </div>
            <div className="campo"><label htmlFor="d-email">E-mail de login</label><input id="d-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div className="campo"><label htmlFor="d-senha">Senha inicial</label><input id="d-senha" type="text" required minLength={6} value={senha} onChange={(e) => setSenha(e.target.value)} /></div>
          </div>
          <Mensagem erro={erro} ok={ok} />
          <button className="btn" style={{ alignSelf: 'flex-start' }}>Cadastrar membro</button>
        </form>
      ) : (
        <p className="suave">Só o presidente ou o vice podem cadastrar ou remover membros da diretoria.</p>
      )}

      <form onSubmit={trocarSenha} className="card pilha" style={{ gap: 14 }}>
        <h2>Trocar minha senha</h2>
        <div className="campos">
          <div className="campo"><label htmlFor="s-atual">Senha atual</label><input id="s-atual" type="password" required value={atual} onChange={(e) => setAtual(e.target.value)} /></div>
          <div className="campo"><label htmlFor="s-nova">Nova senha</label><input id="s-nova" type="password" required minLength={6} value={nova} onChange={(e) => setNova(e.target.value)} /></div>
        </div>
        <Mensagem erro={erroSenha} ok={okSenha} />
        <button className="btn btn-borda" style={{ alignSelf: 'flex-start' }}>Trocar senha</button>
      </form>
    </>
  );
}
