import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './publico/Layout';
import Inicio from './publico/Inicio';
import Noticias from './publico/Noticias';
import Agenda from './publico/Agenda';
import Galeria from './publico/Galeria';
import Sobre from './publico/Sobre';
import Mensalidade from './publico/Mensalidade';
import Login from './publico/Login';
import PainelLayout from './painel/PainelLayout';
import Resumo from './painel/Resumo';
import Atletas from './painel/Atletas';
import Punicoes from './painel/Punicoes';
import MensalidadePainel from './painel/MensalidadePainel';
import Viagens from './painel/Viagens';
import TermoViagem from './painel/TermoViagem';
import Publicar from './painel/Publicar';
import Diretoria from './painel/Diretoria';
import DadosClube from './painel/DadosClube';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/noticias" element={<Noticias />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/galeria" element={<Galeria />} />
        <Route path="/o-clube" element={<Sobre />} />
        <Route path="/mensalidade" element={<Mensalidade />} />
        <Route path="/login" element={<Login />} />
      </Route>

      <Route path="/painel" element={<PainelLayout />}>
        <Route index element={<Resumo />} />
        <Route path="atletas" element={<Atletas />} />
        <Route path="punicoes" element={<Punicoes />} />
        <Route path="mensalidade" element={<MensalidadePainel />} />
        <Route path="viagens" element={<Viagens />} />
        <Route path="publicar" element={<Publicar />} />
        <Route path="diretoria" element={<Diretoria />} />
        <Route path="clube" element={<DadosClube />} />
      </Route>
      <Route path="/painel/viagens/:viagemId/termo/:inscricaoId" element={<TermoViagem />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
