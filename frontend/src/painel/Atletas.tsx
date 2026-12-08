import { FormEvent, useMemo, useState } from 'react';
import { api, enviarFoto } from '../api';
import { FotoPrivada, Grafico, Mensagem, useDados } from '../componentes';
import type { Atleta, Configuracao, Punicao } from '../types';
import { CATEGORIAS, idade, listaHorarios, mesAno, MODALIDADES, UNIFORMES } from '../util';
import { montarGraficos } from './graficos';

const VAZIO: Atleta = {
  nome: '', nascimento: '', categoria: 'Sub-13', modalidade: 'Simples', horarioTreino: '',
  nomeMae: '', nomePai: '', whatsappResponsavel: '', contatoEmergencia: '', saude: '',
  atestadoValidade: '', registroFederacao: '', escolaSerie: '', uniforme: 'M', autorizaImagem: false,
  fotoId: null, campeonatos: 0, partidas: 0, vitorias: 0, medalhas: 0, situacao: 'ATIVO', mensalidade: 'EM_DIA',
};

export default function Atletas() {
  const { dados: atletas, recarregar } = useDados<Atleta[]>('/api/painel/atletas', []);
  const { dados: punicoes } = useDados<Punicao[]>('/api/painel/punicoes', []);
  const { dados: cfg } = useDados<Configuracao>('/api/painel/config', {});
  const horarios = listaHorarios(cfg.horarios);

  const [form, setForm] = useState<Atleta | null>(null);
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');
  const [salvando, setSalvando] = useState(false);

  const [busca, setBusca] = useState('');
  const [cat, setCat] = useState('Todas');
  const [mod, setMod] = useState('Todas');
  const [sit, setSit] = useState('Todas');
  const [mens, setMens] = useState('Todas');

  const filtrados = useMemo(
    () =>
      atletas.filter(
        (a) =>
          (cat === 'Todas' || a.categoria === cat) &&
          (mod === 'Todas' || a.modalidade === mod) &&
          (sit === 'Todas' || a.situacao === sit) &&
          (mens === 'Todas' || a.mensalidade === mens) &&
          a.nome.toLowerCase().includes(busca.toLowerCase()),
      ),
    [atletas, cat, mod, sit, mens, busca],
  );

  const muda = (campo: keyof Atleta) => (e: { target: { value: string } }) =>
    setForm((f) => (f ? { ...f, [campo]: e.target.value } : f));
  const mudaNumero = (campo: keyof Atleta) => (e: { target: { value: string } }) =>
    setForm((f) => (f ? { ...f, [campo]: Number(e.target.value) || 0 } : f));

  async function trocarFoto(arquivo?: File) {
    if (!arquivo || !form) return;
    try {
      const id = await enviarFoto(arquivo, false);
      setForm({ ...form, fotoId: id });
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setErro('');
    setSalvando(true);
    const corpo = { ...form, nascimento: form.nascimento || null, atestadoValidade: form.atestadoValidade || null, horarioTreino: form.horarioTreino || horarios[0] || '' };
    try {
      if (form.id) await api(`/api/painel/atletas/${form.id}`, { method: 'PUT', body: corpo });
      else await api('/api/painel/atletas', { body: corpo });
      setOk(form.id ? 'Cadastro atualizado.' : 'Atleta cadastrado.');
      setForm(null);
      recarregar();
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  async function excluir() {
    if (!form?.id || !window.confirm(`Excluir o cadastro de ${form.nome}? Isso apaga também as punições dele.`)) return;
    try {
      await api(`/api/painel/atletas/${form.id}`, { method: 'DELETE' });
      setForm(null);
      setOk('Cadastro excluído.');
      recarregar();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  async function alternarMensalidade(a: Atleta) {
    await api(`/api/painel/atletas/${a.id}/mensalidade`, { method: 'POST' });
    recarregar();
  }

  return (
    <>
      <div className="linha entre">
        <h1>Atletas</h1>
        {!form && <button className="btn" onClick={() => { setOk(''); setForm({ ...VAZIO, horarioTreino: horarios[0] ?? '' }); }}>+ Cadastrar atleta</button>}
      </div>
      <Mensagem ok={ok} />

      {form && (
        <form onSubmit={salvar} className="card pilha" style={{ gap: 16 }}>
          <div className="linha entre">
            <h2>{form.id ? `Editar: ${form.nome}` : 'Cadastrar atleta'}</h2>
            <FotoPrivada id={form.fotoId} nome={form.nome || '?'} tamanho={64} />
          </div>
          <p className="pequeno suave" style={{ margin: 0 }}>Só a diretoria cadastra atletas. Os dados ficam visíveis apenas no painel.</p>

          <div className="rotulo">Atleta</div>
          <div className="campos">
            <div className="campo" style={{ gridColumn: 'span 2' }}><label htmlFor="a-nome">Nome completo</label><input id="a-nome" required value={form.nome} onChange={muda('nome')} /></div>
            <div className="campo"><label htmlFor="a-nasc">Nascimento</label><input id="a-nasc" type="date" value={form.nascimento ?? ''} onChange={muda('nascimento')} /></div>
            <div className="campo"><label htmlFor="a-cat">Categoria</label><select id="a-cat" value={form.categoria} onChange={muda('categoria')}>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div className="campo"><label htmlFor="a-mod">Modalidade</label><select id="a-mod" value={form.modalidade} onChange={muda('modalidade')}>{MODALIDADES.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div className="campo"><label htmlFor="a-hor">Horário de treino</label><select id="a-hor" value={form.horarioTreino ?? ''} onChange={muda('horarioTreino')}>{horarios.map((h) => <option key={h}>{h}</option>)}</select></div>
            <div className="campo"><label htmlFor="a-foto">Foto do atleta</label><input id="a-foto" type="file" accept="image/*" onChange={(e) => trocarFoto(e.target.files?.[0])} /></div>
          </div>

          <div className="rotulo">Família e contatos</div>
          <div className="campos">
            <div className="campo"><label htmlFor="a-mae">Nome da mãe</label><input id="a-mae" value={form.nomeMae ?? ''} onChange={muda('nomeMae')} /></div>
            <div className="campo"><label htmlFor="a-pai">Nome do pai</label><input id="a-pai" value={form.nomePai ?? ''} onChange={muda('nomePai')} /></div>
            <div className="campo"><label htmlFor="a-whats">WhatsApp do responsável</label><input id="a-whats" type="tel" value={form.whatsappResponsavel ?? ''} onChange={muda('whatsappResponsavel')} /></div>
            <div className="campo"><label htmlFor="a-emerg">Contato de emergência (nome e telefone)</label><input id="a-emerg" value={form.contatoEmergencia ?? ''} onChange={muda('contatoEmergencia')} /></div>
          </div>

          <div className="rotulo">Saúde e documentos</div>
          <div className="campos">
            <div className="campo" style={{ gridColumn: 'span 2' }}><label htmlFor="a-saude">Saúde: alergias, remédios, tipo sanguíneo</label><input id="a-saude" value={form.saude ?? ''} onChange={muda('saude')} /></div>
            <div className="campo"><label htmlFor="a-atest">Atestado médico válido até</label><input id="a-atest" type="date" value={form.atestadoValidade ?? ''} onChange={muda('atestadoValidade')} /></div>
            <div className="campo"><label htmlFor="a-fed">Nº registro na federação</label><input id="a-fed" value={form.registroFederacao ?? ''} onChange={muda('registroFederacao')} /></div>
            <div className="campo"><label htmlFor="a-esc">Escola e série</label><input id="a-esc" value={form.escolaSerie ?? ''} onChange={muda('escolaSerie')} /></div>
            <div className="campo"><label htmlFor="a-unif">Uniforme</label><select id="a-unif" value={form.uniforme ?? 'M'} onChange={muda('uniforme')}>{UNIFORMES.map((u) => <option key={u}>{u}</option>)}</select></div>
          </div>
          <label className="caixa">
            <input type="checkbox" checked={form.autorizaImagem} onChange={(e) => setForm({ ...form, autorizaImagem: e.target.checked })} />
            Pais autorizaram o uso de imagem do atleta no site e nas redes do clube
          </label>

          <div className="rotulo">Desempenho</div>
          <div className="campos">
            <div className="campo"><label htmlFor="a-camp">Campeonatos</label><input id="a-camp" type="number" min={0} value={form.campeonatos} onChange={mudaNumero('campeonatos')} /></div>
            <div className="campo"><label htmlFor="a-part">Partidas</label><input id="a-part" type="number" min={0} value={form.partidas} onChange={mudaNumero('partidas')} /></div>
            <div className="campo"><label htmlFor="a-vit">Vitórias</label><input id="a-vit" type="number" min={0} value={form.vitorias} onChange={mudaNumero('vitorias')} /></div>
            <div className="campo"><label htmlFor="a-med">Medalhas</label><input id="a-med" type="number" min={0} value={form.medalhas} onChange={mudaNumero('medalhas')} /></div>
          </div>

          <Mensagem erro={erro} />
          <div className="linha">
            <button className="btn" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar atleta'}</button>
            <button type="button" className="btn btn-borda" onClick={() => setForm(null)}>Cancelar</button>
            {form.id && <button type="button" className="btn btn-perigo" style={{ marginLeft: 'auto' }} onClick={excluir}>Excluir cadastro</button>}
          </div>
        </form>
      )}

      <section className="card pilha" style={{ gap: 16 }}>
        <h2>Atletas cadastrados</h2>
        <div className="filtros">
          <div className="campo" style={{ flex: '2 1 200px' }}><label htmlFor="f-busca">Buscar por nome</label><input id="f-busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Digite um nome" /></div>
          <div className="campo"><label htmlFor="f-cat">Categoria</label><select id="f-cat" value={cat} onChange={(e) => setCat(e.target.value)}><option>Todas</option>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="campo"><label htmlFor="f-mod">Modalidade</label><select id="f-mod" value={mod} onChange={(e) => setMod(e.target.value)}><option>Todas</option>{MODALIDADES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="campo"><label htmlFor="f-sit">Situação</label><select id="f-sit" value={sit} onChange={(e) => setSit(e.target.value)}><option>Todas</option><option value="ATIVO">Ativo</option><option value="SUSPENSO">Suspenso</option></select></div>
          <div className="campo"><label htmlFor="f-mens">Mensalidade</label><select id="f-mens" value={mens} onChange={(e) => setMens(e.target.value)}><option>Todas</option><option value="EM_DIA">Em dia</option><option value="ATRASADA">Atrasada</option></select></div>
          <button className="btn btn-borda" onClick={() => { setBusca(''); setCat('Todas'); setMod('Todas'); setSit('Todas'); setMens('Todas'); }}>Limpar filtros</button>
        </div>
        <div className="pequeno suave">Mostrando <strong>{filtrados.length}</strong> atleta(s). Clique num atleta para editar. Os gráficos abaixo seguem estes filtros.</div>
        <div className="tabela-caixa">
          <table>
            <thead>
              <tr><th>Foto</th><th>Atleta</th><th>Idade</th><th>Horário</th><th>Categoria</th><th>Modalidade</th><th>Campeonatos</th><th>Partidas</th><th>Vitórias</th><th>Derrotas</th><th>Medalhas</th><th>Situação</th><th>Mensalidade</th><th>Pago até</th></tr>
            </thead>
            <tbody>
              {filtrados.map((a) => (
                <tr key={a.id} className="clicavel" onClick={() => { setOk(''); setForm({ ...VAZIO, ...a, nascimento: a.nascimento ?? '', atestadoValidade: a.atestadoValidade ?? '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                  <td><FotoPrivada id={a.fotoId} nome={a.nome} /></td>
                  <td style={{ fontWeight: 600 }}>{a.nome}</td>
                  <td>{idade(a.nascimento) ?? '—'}</td>
                  <td>{a.horarioTreino}</td>
                  <td>{a.categoria}</td>
                  <td>{a.modalidade}</td>
                  <td>{a.campeonatos}</td>
                  <td>{a.partidas}</td>
                  <td>{a.vitorias}</td>
                  <td>{a.derrotas}</td>
                  <td>{a.medalhas}</td>
                  <td><span className={`badge ${a.situacao === 'SUSPENSO' ? 'badge-erro' : 'badge-ok'}`}>{a.situacao === 'SUSPENSO' ? 'Suspenso' : 'Ativo'}</span></td>
                  <td>
                    <button className={`badge ${a.mensalidade === 'ATRASADA' ? 'badge-alerta' : 'badge-neutro'}`} title="Clique para alternar" onClick={(e) => { e.stopPropagation(); alternarMensalidade(a); }}>
                      {a.mensalidade === 'ATRASADA' ? 'Atrasada' : 'Em dia'}
                    </button>
                  </td>
                  <td>{mesAno(a.ultimoMesPago)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="graficos">
        {montarGraficos(filtrados, punicoes).map((g) => <Grafico key={g.titulo} {...g} />)}
      </section>
    </>
  );
}
