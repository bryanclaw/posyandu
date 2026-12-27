export default async function Login({ searchParams }: { searchParams: Promise<{ salah?: string }> }) {
  const { salah } = await searchParams;
  return (
    <div style={{ minHeight: "70vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
      <header style={{ textAlign: "center" }}>
        <h1>Masuk Kader Posyandu</h1>
        <div className="sub">Gunakan akun kader Anda</div>
      </header>
      <form action="/api/auth/login" method="post" className="card" style={{ width: "100%", maxWidth: 480 }}>
        {salah && <div className="warn" role="alert">Nama pengguna atau kata sandi salah.</div>}
        <label>Nama pengguna<input type="text" name="user" autoComplete="username" required /></label>
        <label>Kata sandi<input type="password" name="sandi" autoComplete="current-password" required /></label>
        <button className="btn" type="submit">Masuk</button>
      </form>
    </div>
  );
}