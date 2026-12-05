import { Navigate, useParams } from 'react-router-dom';
import { getToken } from '../api';
import { useDados } from '../componentes';
import type { Viagem } from '../types';
import { data, idade } from '../util';

/** Termo de autorização de viagem para imprimir e assinar. */
export default function TermoViagem() {
  const { viagemId, inscricaoId } = useParams();
  const { dados: v, carregando } = useDados<Viagem | null>(`/api/painel/viagens/${viagemId}`, null);

  if (!getToken()) return <Navigate to="/login" replace />;
  if (carregando || !v) return <p style={{ padding: 24 }}>Carregando…</p>;

  const x = v.atletas.find((i) => String(i.id) === inscricaoId);
  if (!x) return <p style={{ padding: 24 }}>Atleta não encontrado nesta viagem.</p>;
  const a = x.atleta;
  const anos = idade(a.nascimento);

  return (
    <>
      <div className="nao-imprimir" style={{ textAlign: 'center', padding: 16 }}>
        <button className="btn" onClick={() => window.print()}>Imprimir termo</button>
      </div>
      <article className="termo">
        <div className="linha" style={{ justifyContent: 'center' }}>
          <img src="/logo.jpg" alt="Escudo da AERB" style={{ width: 90, height: 90 }} />
        </div>
        <h1>TERMO DE AUTORIZAÇÃO DE VIAGEM</h1>
        <p>
          Eu, ______________________________________________, responsável legal pelo(a) atleta <strong>{a.nome}</strong>
          {a.nascimento ? <>, nascido(a) em {data(a.nascimento)}{anos != null ? ` (${anos} anos)` : ''}</> : null}, inscrito(a) na
          categoria {a.categoria} da <strong>Associação Esportiva Real Bonito (AERB)</strong>, autorizo sua participação na viagem
          descrita abaixo, sob a responsabilidade da diretoria do clube.
        </p>
        <p>
          <strong>Evento:</strong> {v.torneio}<br />
          <strong>Cidade:</strong> {v.cidade || '—'}<br />
          <strong>Ida:</strong> {data(v.ida) || '—'} · <strong>Volta:</strong> {data(v.volta) || '—'}<br />
          <strong>Responsável pela viagem:</strong> {v.responsavel || '—'}<br />
          <strong>Transporte:</strong> {v.transporte || '—'}
        </p>
        <p>
          <strong>Contato do responsável:</strong> {a.whatsappResponsavel || '______________________'}<br />
          <strong>Contato de emergência:</strong> {a.contatoEmergencia || '______________________'}<br />
          <strong>Informações de saúde:</strong> {a.saude || '______________________'}
        </p>
        <p>Declaro estar ciente da programação e autorizo o clube a tomar as providências necessárias em caso de emergência médica.</p>
        <p>Bonito, PE, ____ de ______________ de ________.</p>
        <div className="assinaturas">
          <div>Assinatura do pai, mãe ou responsável legal</div>
          <div>
            Diretoria da AERB (presidente ou vice)
            {x.assinaturaDiretoria && <><br /><span className="pequeno">{x.diretoriaNome} · {x.diretoriaCargo}</span></>}
          </div>
        </div>
      </article>
    </>
  );
}
