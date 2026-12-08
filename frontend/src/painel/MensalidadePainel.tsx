import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api';
import { Mensagem, useDados } from '../componentes';
import type { Atleta, Configuracao, Pagamento } from '../types';
import { data, dinheiro, hora } from '../util';

export default function MensalidadePainel() {
  const { dados: cfgSalva, recarregar: recarregarCfg } = useDados<Configuracao>('/api/painel/config', {});
  const { dados: pagamentos, recarregar } = useDados<Pagamento[]>('/api/painel/pagamentos', []);
  const { dados: atletas } = useDados<Atleta[]>('/api/painel/atletas', []);
  const { dados: pagbank } = useDados<{ configurado: boolean }>('/api/painel/pagamentos/status-pagbank', { configurado: false });

  const [cfg, setCfg] = useState<Configuracao>({});
  const [ok, setOk] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => setCfg(cfgSalva), [cfgSalva]);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      await api('/api/painel/config', { method: 'PUT', body: cfg });
      setOk('Valor salvo. Já aparece no site.');
      recarregarCfg();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  async function confirmar(p: Pagamento) {
    if (!window.confirm(`Confirmar na mão o pagamento de ${p.nomeAtleta}? Faça isso só se o Pix apareceu no extrato.`)) return;
    await api(`/api/painel/pagamentos/${p.id}/confirmar`, { method: 'POST' });
    recarregar();
  }

  async function vincular(p: Pagamento, atletaId: string) {
    if (!atletaId) return;
    await api(`/api/painel/pagamentos/${p.id}/vincular/${atletaId}`, { method: 'POST' });
    recarregar();
  }

  return (
    <>
      <h1>Mensalidade</h1>

      <form onSubmit={salvar} className="card pilha" style={{ gap: 14 }}>
        <h2>Valor da mensalidade</h2>
        <p className="pequeno suave" style={{ margin: 0 }}>O que você salvar aqui aparece na página Mensalidade do site.</p>
        <div className="campos">
          <div className="campo">
            <label htmlFor="m-valor">Valor mensal (R$)</label>
            <input id="m-valor" type="number" min={0} step="0.01" value={cfg.valorMensalidade ?? ''} onChange={(e) => setCfg({ ...cfg, valorMensalidade: e.target.value ? Number(e.target.value) : null })} />
          </div>
          <div className="campo">
            <label htmlFor="m-dia">Dia do vencimento</label>
            <input id="m-dia" type="number" min={1} max={31} value={cfg.diaVencimento ?? ''} onChange={(e) => setCfg({ ...cfg, diaVencimento: e.target.value ? Number(e.target.value) : null })} />
          </div>
        </div>
        <div className="aviso aviso-ouro pequeno">
          <strong>Atraso automático:</strong> depois do dia do vencimento, quem não pagou o mês passa sozinho para
          <strong> Atrasada</strong>. Quando o Pix cai, o atleta volta para <strong>Em dia</strong>. Na tabela de atletas, a
          coluna “Pago até” mostra o último mês pago.
        </div>
        <Mensagem erro={erro} ok={ok} />
        <button className="btn" style={{ alignSelf: 'flex-start' }}>Salvar valor</button>
      </form>

      <div className={`aviso ${pagbank.configurado ? 'aviso-ok' : 'aviso-ouro'}`}>
        {pagbank.configurado
          ? 'Pix do PagBank ativado: quando o Pix cai, o atleta passa para Em dia sozinho.'
          : 'O Pix do PagBank ainda não está ativado. Coloque o token do PagBank no servidor (veja o guia LEIA-ME) para liberar o pagamento pelo site.'}
      </div>

      <section className="card">
        <h2 style={{ marginBottom: 4 }}>Pagamentos recebidos pelo site</h2>
        <p className="pequeno suave" style={{ marginTop: 0 }}>Baixa automática: quando o Pix cai, o atleta passa para Em dia sozinho.</p>
        <div className="tabela-caixa">
          <table>
            <thead><tr><th>Gerado em</th><th>Atleta</th><th>Idade</th><th>Horário</th><th>Mês</th><th>Valor</th><th>Status</th><th>Cadastro</th></tr></thead>
            <tbody>
              {pagamentos.map((p) => (
                <tr key={p.id}>
                  <td>{data(p.criadoEm)} · {hora(p.criadoEm)}</td>
                  <td style={{ fontWeight: 600 }}>{p.nomeAtleta}</td>
                  <td>{p.idade ?? '—'}</td>
                  <td>{p.horario}</td>
                  <td>{p.mesReferencia}</td>
                  <td>{dinheiro(p.valor)}</td>
                  <td>
                    {p.status === 'PAGO' ? (
                      <span className="badge badge-ok">{p.confirmadoAutomaticamente ? 'Confirmado automaticamente' : 'Confirmado pela diretoria'}</span>
                    ) : (
                      <span className="linha" style={{ gap: 6 }}>
                        <span className="badge badge-alerta">Aguardando Pix</span>
                        <button className="btn btn-borda btn-pequeno" onClick={() => confirmar(p)}>Confirmar na mão</button>
                      </span>
                    )}
                  </td>
                  <td>
                    {p.atleta ? (
                      p.atleta.nome
                    ) : (
                      <select aria-label="Vincular ao atleta" defaultValue="" onChange={(e) => vincular(p, e.target.value)} style={{ padding: 6, borderRadius: 6 }}>
                        <option value="">Vincular ao atleta…</option>
                        {atletas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pagamentos.length === 0 && <p className="suave">Nenhum pagamento pelo site ainda.</p>}
        </div>
        <p className="pequeno suave">Quando o nome digitado no site é igual ao do cadastro, o pagamento é ligado ao atleta sozinho. Se não for, escolha o atleta em “Vincular”.</p>
      </section>
    </>
  );
}
