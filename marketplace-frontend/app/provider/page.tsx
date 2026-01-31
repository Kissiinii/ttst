"use client";

import { useEffect, useState } from "react";
import { fetchJson, ApiError } from "../lib/api";
import { getProviderToken, setProviderToken, clearProviderToken } from "../lib/tokens";

type Order = {
  id: string;
  status: string;
  createdAt: string;
  client: { name: string };
  service: { title: string; price: number };
};

export default function ProviderPage() {
  const [email, setEmail] = useState("provider1@email.com");
  const [password, setPassword] = useState("123456");

  const [token, setToken] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const saved = getProviderToken();
    if (saved) setToken(saved);
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setLoading(true);

    try {
      const data = await fetchJson<{ access_token: string }>("/auth/login", {
        method: "POST",
        body: { email, password },
      });

      setProviderToken(data.access_token);
      setToken(data.access_token);
      setMsg("Provider logado ✅");
    } catch (err: any) {
      setMsg(err instanceof ApiError ? err.message : "Erro ao logar.");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    clearProviderToken();
    setToken(null);
    setOrders([]);
    setMsg("Saiu.");
  }

  async function loadOrders() {
    const tk = token ?? getProviderToken();
    if (!tk) {
      setMsg("Faça login primeiro.");
      return;
    }

    setLoading(true);
    setMsg(null);

    try {
      const data = await fetchJson<Order[]>("/orders/me", { token: tk });
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setOrders([]);
      setMsg(err instanceof ApiError ? err.message : "Erro ao buscar pedidos.");
    } finally {
      setLoading(false);
    }
  }

  async function accept(id: string) {
    const tk = token ?? getProviderToken();
    if (!tk) return;

    setLoading(true);

    try {
      await fetchJson(`/orders/${id}/accept`, { method: "POST", token: tk });
      setMsg("Pedido aceito ✅");
      loadOrders();
    } catch (err: any) {
      setMsg(err instanceof ApiError ? err.message : "Erro ao aceitar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid">
      <h1>🧑‍🔧 Painel Provider</h1>

      {!token && (
        <form onSubmit={login} className="card row">
          <input value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button disabled={loading}>{loading ? "Entrando..." : "Login"}</button>
        </form>
      )}

      {token && (
        <div className="card">
          <button onClick={loadOrders} disabled={loading}>
            {loading ? "Carregando..." : "Carregar pedidos"}
          </button>

          <button onClick={logout}>Sair</button>
        </div>
      )}

      {msg && <p>{msg}</p>}

      <div className="card">
        <h2>Pedidos</h2>

        {orders.length === 0 && <p>Nenhum pedido.</p>}

        {orders.map((o) => (
          <div key={o.id} style={{ border: "1px solid #333", padding: 10, marginBottom: 10 }}>
            <b>{o.service.title}</b>
            <p>Cliente: {o.client.name}</p>
            <p>Status: {o.status}</p>
            <p>R$ {o.service.price}</p>

            <button onClick={() => accept(o.id)}>Aceitar</button>
          </div>
        ))}
      </div>
    </main>
  );
}
