import { kataKeAngka, parseSuara } from "../src/server/suara";
let gagal = 0;
const sama = (a: unknown, b: unknown, n: string) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) { gagal++; console.log("GAGAL", n, JSON.stringify(a), "!=", JSON.stringify(b)); } };
sama(kataKeAngka("sembilan koma empat"), "9.4", "koma");
sama(kataKeAngka("enam puluh delapan"), "68", "puluh");
sama(kataKeAngka("seratus enam puluh lima"), "165", "seratus");
sama(kataKeAngka("dua belas"), "12", "belas");
sama(kataKeAngka("sebelas koma dua lima"), "11.25", "koma panjang");
sama(parseSuara("balita", "Berat sembilan koma empat kilo, panjang enam puluh delapan, lingkar kepala 44").fields,
  { panjang_tinggi_badan_cm: "68", berat_badan_kg: "9.4", lingkar_kepala_cm: "44" }, "balita");
sama(parseSuara("dewasa", "berat 68 tinggi seratus enam puluh lima tekanan darah seratus dua puluh per delapan puluh").fields,
  { berat_badan: "68", tinggi_badan: "165", tensi_sistolik: "120", tensi_diastolik: "80" }, "dewasa");
sama(parseSuara("balita", "berat badan anak ini").ambigu, ["berat_badan_kg"], "ambigu");
console.log(gagal ? `${gagal} gagal` : "semua lolos");
process.exit(gagal ? 1 : 0);
