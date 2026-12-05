import { useCallback, useEffect, useState } from 'react';
import { api, getToken } from './api';
import { iniciais } from './util';

/** Carrega dados da API e permite recarregar depois de salvar. */
export function useDados<T>(url: string, inicial: T) {
  const [dados, setDados] = useState<T>(inicial);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const recarregar = useCallback(async () => {
    try {
      setErro('');
      setDados(await api<T>(url));
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCarregando(false);
    }
  }, [url]);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  return { dados, setDados, carregando, erro, recarregar };
}

export function Mensagem({ erro, ok }: { erro?: string; ok?: string }) {
  if (erro) return <div className="aviso aviso-erro" role="alert">{erro}</div>;
  if (ok) return <div className="aviso aviso-ok" role="status">{ok}</div>;
  return null;
}

export type Barra = { rotulo: string; valor: number; cor?: string };

/** Gráfico de barras horizontais, igual ao esboço. */
export function Grafico({ titulo, sub, barras, cor = '#1f6f43' }: { titulo: string; sub?: string; barras: Barra[]; cor?: string }) {
  const max = Math.max(1, ...barras.map((b) => b.valor));
  return (
    <div className="card pilha" style={{ gap: 10 }}>
      <div>
        <h3 style={{ fontSize: 17 }}>{titulo}</h3>
        {sub && <div className="pequeno suave">{sub}</div>}
      </div>
      {barras.length === 0 && <div className="pequeno suave">Nenhum dado para estes filtros.</div>}
      {barras.map((b) => (
        <div className="barra-linha" key={b.rotulo}>
          <div className="barra-rotulo" title={b.rotulo}>{b.rotulo}</div>
          <div className="barra-trilho">
            <div className="barra" style={{ width: `${Math.round((b.valor / max) * 100)}%`, background: b.cor ?? cor }} />
          </div>
          <div className="barra-valor">{b.valor}</div>
        </div>
      ))}
    </div>
  );
}

/** Foto privada (de atleta): busca com o login da diretoria. */
export function FotoPrivada({ id, nome, tamanho = 36 }: { id?: number | null; nome: string; tamanho?: number }) {
  const [src, setSrc] = useState('');

  useEffect(() => {
    if (!id) {
      setSrc('');
      return;
    }
    let url = '';
    let ativo = true;
    fetch(`/api/arquivos/${id}`, { headers: { Authorization: `Bearer ${getToken() ?? ''}` } })
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => {
        if (b && ativo) {
          url = URL.createObjectURL(b);
          setSrc(url);
        }
      })
      .catch(() => undefined);
    return () => {
      ativo = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);

  const estilo = { width: tamanho, height: tamanho, fontSize: Math.max(12, tamanho / 3) };
  if (src) return <img className="avatar" style={estilo} src={src} alt={`Foto de ${nome}`} />;
  return (
    <div className="avatar" style={estilo} role="img" aria-label={`Sem foto: ${nome}`}>
      {iniciais(nome)}
    </div>
  );
}
