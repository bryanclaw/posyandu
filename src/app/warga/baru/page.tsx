import Link from "next/link";
import FormWarga from "@/components/FormWarga";

export default function Baru() {
  return (
    <>
      <Link href="/" className="back">← Kembali</Link>
      <header><h1>Daftar warga baru</h1><div className="sub">Isi data yang wajib</div></header>
      <FormWarga />
    </>
  );
}
