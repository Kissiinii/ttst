"use client";

export default function Nav() {
  return (
    <div className="nav">
      <div className="navInner">
        <div className="brand">
          <div className="logo" />
          <div className="brandTitle">Marketplace MVP</div>
        </div>

        <div className="links">
          <a className="link" href="/">🏠 Home</a>
          <a className="link" href="/register">🆕 Cadastro</a>
          <a className="link" href="/my-orders">📦 Meus pedidos</a>
          <a className="link" href="/provider">🧑‍🔧 Provider</a>
        </div>
      </div>
    </div>
  );
}
