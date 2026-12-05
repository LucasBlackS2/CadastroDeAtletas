import { Link } from 'react-router-dom';
import { Grafico, useDados } from '../componentes';
import type { Atleta, Configuracao, Pagamento, Punicao, Viagem } from '../types';
import { dinheiro } from '../util';
import { montarGraficos } from './graficos';

export default function Resumo() {
  const { dados: atletas } = useDados<Atleta[]>('/api/painel/atletas', []);
  const { dados: punicoes } = useDados<Punicao[]>('/api/painel/punicoes', []);
  const { dados: cfg } = useDados<Configuracao>('/api/painel/config', {});
  const { dados: pagamentos } = useDados<Pagamento[]>('/api/painel/pagamentos', []);
  const { dados: viagens } = useDados<Viagem[]>('/api/painel/viagens', []);

  const pendentesViagem = viagens.flatMap((v) => v.atletas).filter((x) => !x.liberado).length;
  const pagosMes = pagamentos.filter((p) => p.status === 'PAGO' && p.pagoEm?.slice(0, 7) === new Date().toISOString().slice(0, 7)).length;

  const kpis = [
    { rotulo: 'Atletas ativos', valor: atletas.filter((a) => a.situacao === 'ATIVO').length, sub: `de ${atletas.length} cadastrados`, cor: '#14532d' },
    { rotulo: 'Suspensos agora', valor: atletas.filter((a) => a.situacao === 'SUSPENSO').length, sub: 'fora dos torneios', cor: '#7a2414' },
    { rotulo: 'Punições registradas', valor: punicoes.length, sub: 'no total', cor: '#1a1f1c' },
    { rotulo: 'Mensalidades atrasadas', valor: atletas.filter((a) => a.mensalidade === 'ATRASADA').length, sub: `valor atual ${dinheiro(cfg.valorMensalidade)}`, cor: '#6b4d0a' },
    { rotulo: 'Pix recebidos no mês', valor: pagosMes, sub: 'pelo site', cor: '#14532d' },
    { rotulo: 'Autorizações pendentes', valor: pendentesViagem, sub: 'em viagens', cor: '#6b4d0a' },
  ];

  return (
    <>
      <div className="linha entre">
        <h1>Resumo</h1>
        <Link to="/painel/atletas" className="btn">+ Cadastrar atleta</Link>
      </div>
      <section className="kpis">
        {kpis.map((k) => (
          <div className="card kpi" key={k.rotulo}>
            <div className="pequeno suave" style={{ fontWeight: 600 }}>{k.rotulo}</div>
            <strong style={{ color: k.cor }}>{k.valor}</strong>
            <div className="pequeno suave">{k.sub}</div>
          </div>
        ))}
      </section>
      <section className="graficos">
        {montarGraficos(atletas, punicoes).map((g) => <Grafico key={g.titulo} {...g} />)}
      </section>
    </>
  );
}
