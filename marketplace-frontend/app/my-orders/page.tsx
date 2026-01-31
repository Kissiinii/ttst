"use client";

import { useEffect, useState } from "react";
import { fetchJson, ApiError } from "../lib/api";
import { getClientToken } from "../lib/tokens";

type Order = {
  id: string;
  status: "PENDING" | "ACCEPTED" | "COMPLETED" | "CANCELED";
  createdAt: string;
  client: { id: string; name: string; email: string; role: string };
  service: {
    id: string;
    title: string;
    description: string;
    price: number;
    provider: { id: string; name: string; email: string; role: string };
  };
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const tk = getClientToken();
    if (!tk) {
      setOrders([]);
      setMsg("Você precisa logar na Home primeiro.");
      return;
    }

    setLoading(true);
    setMsg(null);

    try {
      const data = await fetchJson<Order[]>("/orders/me", { token: tk });
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setOrders([]);
      setMsg(err instanceof ApiError ? err.message : "Erro ao carregar pedidos.");
    } finally {
      setLoading(false);
    }
  }

  async function complete(orderId: string) {
    const tk = getClientToken();
    if (!tk) return;

    setLoading(true);
    setMsg(null);

    try {
      await fetchJson(`/orders/${orderId}/complete`, { method: "POST", token: tk });
      setMsg(`Pedido COMPLETADO ✅ (#${orderId.slice(0, 6)})`);
      await load();
    } catch (err: any) {
      setMsg(err instanceof ApiError ? err.message : "Erro ao completar.");
    } finally {
      setLoading(false);
    }
  }

  async function cancel(orderId: string) {
    const tk = getClientToken();
    if (!tk) return;

    setLoading(true);
    setMsg(null);

    try {
      await fetchJson(`/orders/${orderId}/cancel`, { method: "POST", token: tk });
      setMsg(`Pedido CANCELADO ✅ (#${orderId.slice(0, 6)})`);
      await load();
    } catch (err: any) {
      setMsg(err instanceof ApiError ? err.message : "Erro ao cancelar.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <main className="grid">
      <div>
        <h1 className="h1">📦 Meus pedidos</h1>
        <p className="p">Cliente: ver pedidos + completar/cancelar.</p>
      </div>

      <section className="card">
        <div className="cardHeader">
          <h2 className="h2">Pedidos</h2>
          <button className="btnGhost" onClick={load} disabled={loading}>
            {loading ? "Carregando..." : "Recarregar"}
          </button>
        </div>

        {msg && <p className={msg.includes("✅") ? "msgOk" : "msgErr"}>{msg}</p>}
        {loading && <p className="p">Carregando…</p>}

        {!loading && orders.length === 0 && <p className="p">Nenhum pedido encontrado.</p>}

        <div className="list">
          {orders.map((o) => (
            <div key={o.id} className="item">
              <div className="itemMeta">
                <span className="badge">Status: {o.status}</span>
                <span className="badge">Serviço: {o.service?.title}</span>
                <span className="badge">R$ {o.service?.price}</span>
                <span className="badge">Provider: {o.service?.provider?.name}</span>
              </div>

              <p className="small" style={{ marginTop: 10, marginBottom: 0 }}>
                Pedido #{o.id.slice(0, 6)} • {new Date(o.createdAt).toLocaleString("pt-BR")}
              </p>

              <div className="actions">
                <button className="btn" onClick={() => complete(o.id)} disabled={loading}>
                  Completar
                </button>
                <button className="btnDanger" onClick={() => cancel(o.id)} disabled={loading}>
                  Cancelar
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
