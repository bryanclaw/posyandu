import { jawab } from "@/server/http";
import { transaksi, satu, GalatInput } from "@/server/db";

export const DELETE = (_req: Request, { params }: { params: Promise<{ id: string }> }) =>
  jawab(async () => {
    const id = (await params).id;
    if (!id) throw new GalatInput(["ID kunjungan tidak valid."], 400);
    await transaksi(async (c) => {
      const ada = await satu<{ id_kunjungan: string }>(
        "SELECT id_kunjungan FROM kunjungan WHERE id_kunjungan = ?",
        [id],
        c
      );
      if (!ada) throw new GalatInput(["Catatan kunjungan tidak ditemukan."], 404);
      // Hapus relasi anak yang merujuk ke baris balita milik kunjungan ini (jika ada)
      await c.query(
        "DELETE FROM riwayat_pemberian_vitamin_a WHERE id_balita IN (SELECT id_balita FROM balita WHERE id_kunjungan = ?)",
        [id]
      );
      await c.query(
        "DELETE FROM riwayat_pemberian_obat_cacing WHERE id_balita IN (SELECT id_balita FROM balita WHERE id_kunjungan = ?)",
        [id]
      );
      await c.query(
        "DELETE FROM hasil_kpsp WHERE id_balita IN (SELECT id_balita FROM balita WHERE id_kunjungan = ?)",
        [id]
      );
      await c.query("DELETE FROM balita WHERE id_kunjungan = ?", [id]);
      await c.query("DELETE FROM dewasa WHERE id_kunjungan = ?", [id]);
      await c.query("DELETE FROM lansia WHERE id_kunjungan = ?", [id]);
      await c.query("DELETE FROM kunjungan WHERE id_kunjungan = ?", [id]);
    });
    return { ok: true };
  });
