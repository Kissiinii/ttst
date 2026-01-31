"use client";

import { useState } from "react";
import { fetchJson, ApiError, getApiUrl } from "../lib/api";

export default function RegisterPage() {
  const API_URL = getApiUrl();

  const [name, setName] = useState("Novo Usuário");
  const [email, setEmail] = useState("novo@email.com");
  const [password, setPassword] = useState("123456");
  const [role, setRole] = useState<"CLIENT" | "PROVIDER">("CLIENT");

  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function register(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setLoading(true);

    try {
      await fetchJson("/users", {
        method: "POST",
        body: { name, email, password, role },
      });
      setMsg(`Cadastro feito ✅ Agora faça login na Home com: ${email}`);
    } catch (err: any) {
      setMsg(err instanceof ApiError ? err.message : "Erro ao cadastrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid">
      <div>
        <h1 className="h1">🆕 Cadastro</h1>
        <p className="p">Crie uma conta como Cliente ou Provider.</p>
        <p className="p">
          API: <span className="badge">{API_URL}</span>
        </p>
      </div>

      <section className="card">
        <div className="cardHeader">
          <h2 className="h2">Criar conta</h2>
          <span className="badge">{role}</span>
        </div>

        <form onSubmit={register} className="row">
          <label className="label">
            Nome
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <label className="label">
            Email
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>

          <label className="label">
            Senha
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>

          <label className="label">
            Tipo de conta
            <select className="input" value={role} onChange={(e) => setRole(e.target.value as any)}>
              <option value="CLIENT">CLIENT (Cliente)</option>
              <option value="PROVIDER">PROVIDER (Prestador)</option>
            </select>
          </label>

          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Cadastrando..." : "Criar conta"}
          </button>

          {msg && <p className={msg.includes("✅") ? "msgOk" : "msgErr"}>{msg}</p>}
        </form>
      </section>
    </main>
  );
}
