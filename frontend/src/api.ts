const CHAVE_TOKEN = 'aerb_token';

export function getToken(): string | null {
  try {
    return localStorage.getItem(CHAVE_TOKEN);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(CHAVE_TOKEN, token);
    else localStorage.removeItem(CHAVE_TOKEN);
  } catch {
    /* navegador sem armazenamento: segue sem salvar */
  }
}

type Opcoes = { method?: string; body?: unknown; form?: FormData };

/** Chama a API do Spring Boot. Lança Error com a mensagem do servidor. */
export async function api<T = unknown>(url: string, opcoes: Opcoes = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: BodyInit | undefined;
  if (opcoes.form) {
    body = opcoes.form;
  } else if (opcoes.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opcoes.body);
  }

  const res = await fetch(url, { method: opcoes.method ?? (body ? 'POST' : 'GET'), headers, body });

  if (res.status === 401 && url.startsWith('/api/painel')) {
    setToken(null);
    window.location.href = '/login';
    throw new Error('Sessão expirada. Entre de novo.');
  }
  if (!res.ok) {
    let msg = 'Algo deu errado. Tente de novo.';
    try {
      const dados = await res.json();
      if (dados?.mensagem) msg = dados.mensagem;
    } catch {
      /* resposta sem JSON */
    }
    throw new Error(msg);
  }
  const texto = await res.text();
  return (texto ? JSON.parse(texto) : null) as T;
}

/** Envia uma foto e devolve o id dela. Fotos de atletas vão como privadas. */
export async function enviarFoto(arquivo: File, publico: boolean): Promise<number> {
  const form = new FormData();
  form.append('arquivo', arquivo);
  form.append('publico', String(publico));
  const r = await api<{ id: number }>('/api/painel/arquivos', { form });
  return r.id;
}

export const urlFoto = (id?: number | null) => (id ? `/api/arquivos/${id}` : '');
