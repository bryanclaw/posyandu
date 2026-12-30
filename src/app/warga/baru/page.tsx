import Link from "next/link";
import FormWarga from "@/components/FormWarga";
import { opsiRtRw } from "@/server/warga";

export const dynamic = "force-dynamic";

export default async function Baru() {
  const wilayah = await opsiRtRw();
  return (
    <>
      <Link href="/" className="back">← Kembali</Link>
      <header><h1>Daftar warga baru</h1><div className="sub">Isi data yang wajib</div></header>
      <FormWarga wilayahDb={wilayah} />
    </>
  );
}
