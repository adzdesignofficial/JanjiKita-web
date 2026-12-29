import { ServerCog } from "lucide-react";

/**
 * Shown on the auth pages while no Supabase project is connected yet.
 * Gives the exact setup steps in plain language.
 */
export default function SetupNotice() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-left">
      <p className="flex items-center gap-2 font-bold text-amber-900">
        <ServerCog className="h-5 w-5" aria-hidden />
        Server database belum terhubung
      </p>
      <p className="mt-2 text-sm leading-6 text-amber-800">
        Pendaftaran akun akan aktif setelah proyek Supabase gratis dibuat.
        Langkahnya (sekali saja, ±10 menit):
      </p>
      <ol className="mt-3 list-inside list-decimal space-y-1.5 text-sm leading-6 text-amber-800">
        <li>Buka <span className="font-semibold">supabase.com</span> → daftar akun gratis → <em>New project</em>.</li>
        <li>Di proyek baru, menu <em>SQL Editor</em> → jalankan isi file <span className="font-mono text-[13px]">supabase/migrations/20261228120000_initial_schema.sql</span>, lalu file <span className="font-mono text-[13px]">supabase/seed.sql</span>.</li>
        <li>Menu <em>Project Settings → API</em> → salin <em>Project URL</em> dan kunci <em>anon public</em>.</li>
        <li>Tulis keduanya ke file <span className="font-mono text-[13px]">.env.local</span> (ikuti contoh di <span className="font-mono text-[13px]">.env.example</span>), lalu jalankan ulang <span className="font-mono text-[13px]">npm.cmd run dev</span>.</li>
      </ol>
      <p className="mt-3 text-sm text-amber-800">
        Selama belum terhubung, editor tetap bisa dipakai dalam mode lokal di browser ini.
      </p>
    </div>
  );
}
