"use client";

import { useEffect, useState } from "react";
import { fetchJson, ApiError, getApiUrl } from "./lib/api";
import { getClientToken, setClientToken, clearClientToken } from "./lib/tokens";

type Service = {
  id: string;
  title: string;
  description: string;
  price: number;
  provider: { id: string; name: string; email: string; role: string };
  createdAt: string;
};

export default function Home() {
  const API_URL = getApiUrl();

  const [email, setEmail] = useState("lucas@email.com");
  const [password, setPassword] = useState("123456");

  const [token, setToken] = useState<string | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadServices() {
    setLoading(true);
    setMsg(null);
    try {
      const data = await fetchJson<Service[]>("/services");
      setServices(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setServices([]);
      setMsg(err instanceof ApiError ? err.message : "Erro ao carregar serviços.");
    } finally {
      setLoading(false);
    }
  }

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    try {
      const data = await fetchJson<{ access_token: string }>("/auth/login", {
        method: "POST",
        body: { email, password },
      });

      setClientToken(data.access_token);
      setToken(data.access_token);
      setMsg("Logado ✅");
    } catch (err: any) {
      setMsg(err instanceof ApiError ? err.message : "Erro ao logar.");
      setToken(null);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    clearClientToken();
    setToken(null);
    setMsg("Saiu ✅");
  }

  async function hire(serviceId: string) {
    const tk = token ?? getClientToken();
    if (!tk) {
      setMsg("Você precisa logar para contratar.");
      return;
    }

    setLoading(true);
    setMsg(null);

    try {
      const data = await fetchJson<{ id: string; status: string }>("/orders", {
        method: "POST",
        token: tk,
        body: { serviceId },
      });

      setMsg(`Pedido criado ✅ (#${data.id.slice(0, 6)})`);
    } catch (err: any) {
      setMsg(err instanceof ApiError ? err.message : "Erro ao contratar.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const saved = getClientToken();
    if (saved) setToken(saved);
    loadServices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="grid">
      <div>
        <h1 className="h1">🏠 Home</h1>
        <p className="p">
          API: <span className="badge">{API_URL}</span>
        </p>
      </div>

      <section className="card">
        <div className="cardHeader">
          <h2 className="h2">Login Cliente</h2>
          {token ? <span className="badge">JWT ativo</span> : <span className="badge">Deslogado</span>}
        </div>

        {!token ? (
          <form onSubmit={login} className="row">
            <label className="label">
              Email
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>

            <label className="label">
              Senha
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>

            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Entrando..." : "Entrar"}
            </button>

            {msg && <p className={msg.includes("✅") ? "msgOk" : "msgErr"}>{msg}</p>}
          </form>
        ) : (
          <div className="actions">
            <button className="btnGhost" onClick={logout} disabled={loading}>
              Sair
            </button>
            {msg && <p className={msg.includes("✅") ? "msgOk" : "msgErr"}>{msg}</p>}
          </div>
        )}
      </section>

      <section className="card">
        <div className="cardHeader">
          <h2 className="h2">Serviços</h2>
          <button className="btnGhost" onClick={loadServices} disabled={loading}>
            {loading ? "Carregando..." : "Recarregar"}
          </button>
        </div>

        {loading && <p className="p">Carregando…</p>}
        {!loading && services.length === 0 && <p className="p">Nenhum serviço cadastrado.</p>}

        <div className="list">
          {services.map((s) => (
            <div key={s.id} className="item">
              <p className="itemTitle">{s.title}</p>
              <p className="itemDesc">{s.description}</p>

              <div className="itemMeta">
                <span className="badge">R$ {s.price}</span>
                <span className="badge">Provider: {s.provider?.name}</span>
              </div>

              <div className="actions">
                <button className="btn" onClick={() => hire(s.id)} disabled={loading}>
                  Contratar
                </button>
              </div>

              <p className="small" style={{ marginTop: 10 }}>
                Código: {s.id.slice(0, 6)}
              </p>
            </div>
          ))}
        </div>

        {msg && <p className={msg.includes("✅") ? "msgOk" : "msgErr"}>{msg}</p>}
      </section>
    </main>
  );
}
