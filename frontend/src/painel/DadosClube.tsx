import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api';
import { Mensagem, useDados } from '../componentes';
import type { Configuracao } from '../types';

export default function DadosClube() {
  const { dados: salvo, recarregar } = useDados<Configuracao>('/api/painel/config', {});
  const [cfg, setCfg] = useState<Configuracao>({});
  const [ok, setOk] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => setCfg(salvo), [salvo]);

  const muda = (campo: keyof Configuracao) => (e: { target: { value: string } }) => setCfg({ ...cfg, [campo]: e.target.value });

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      await api('/api/painel/config', { method: 'PUT', body: cfg });
      setOk('Dados salvos. Já aparecem na página O clube.');
      recarregar();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <form onSubmit={salvar} className="pilha" style={{ gap: 24 }}>
      <h1>Dados do clube</h1>
      <section className="card pilha" style={{ gap: 14 }}>
        <h2>Página “O clube”</h2>
        <div className="campos">
          <div className="campo campo-inteiro"><label htmlFor="c-hist">Quem somos / história</label><textarea id="c-hist" value={cfg.historia ?? ''} onChange={muda('historia')} /></div>
          <div className="campo campo-inteiro"><label htmlFor="c-conq">Conquistas (uma por linha)</label><textarea id="c-conq" value={cfg.conquistas ?? ''} onChange={muda('conquistas')} /></div>
          <div className="campo campo-inteiro"><label htmlFor="c-hor">Horários de treino (um por linha)</label><textarea id="c-hor" value={cfg.horarios ?? ''} onChange={muda('horarios')} placeholder={'Ter e qui, 16h - Sub-13 e Sub-15\nSeg e qua, 17h - Sub-17'} /></div>
        </div>
        <p className="pequeno suave" style={{ margin: 0 }}>Os horários também aparecem como opções no cadastro do atleta e no pagamento da mensalidade.</p>
      </section>
      <section className="card pilha" style={{ gap: 14 }}>
        <h2>Contatos</h2>
        <div className="campos">
          <div className="campo campo-inteiro"><label htmlFor="c-end">Endereço do local de treino</label><input id="c-end" value={cfg.endereco ?? ''} onChange={muda('endereco')} placeholder="Ginásio, rua, número, bairro — Bonito, PE" /></div>
          <div className="campo"><label htmlFor="c-tel">Telefone / WhatsApp</label><input id="c-tel" value={cfg.telefone ?? ''} onChange={muda('telefone')} /></div>
          <div className="campo"><label htmlFor="c-mail">E-mail</label><input id="c-mail" type="email" value={cfg.email ?? ''} onChange={muda('email')} /></div>
          <div className="campo"><label htmlFor="c-insta">Instagram (sem @)</label><input id="c-insta" value={cfg.instagram ?? ''} onChange={muda('instagram')} /></div>
        </div>
      </section>
      <Mensagem erro={erro} ok={ok} />
      <button className="btn" style={{ alignSelf: 'flex-start' }}>Salvar dados do clube</button>
    </form>
  );
}
