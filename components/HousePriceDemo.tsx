"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_PREDICT_API_URL || "/api/predict";
const SQM_TO_SQFT = 10.7639;

const NEIGHBORHOODS = [
  { code: "NAmes", label: "NAmes (North Ames)" },
  { code: "CollgCr", label: "CollgCr (College Creek)" },
  { code: "OldTown", label: "OldTown (Old Town)" },
  { code: "Somerst", label: "Somerst (Somerset)" },
  { code: "NridgHt", label: "NridgHt (Northridge Heights)" },
  { code: "Edwards", label: "Edwards" },
  { code: "Gilbert", label: "Gilbert" },
];

export default function HousePriceDemo() {
  const [landAreaM2, setLandAreaM2] = useState(100);
  const [buildingAreaM2, setBuildingAreaM2] = useState(146);
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [neighborhood, setNeighborhood] = useState("Somerst");
  const [kurs, setKurs] = useState(18445);
  const [centralAc, setCentralAc] = useState(1);

  const [rawPred, setRawPred] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildingAreaSqft = Math.round(buildingAreaM2 * SQM_TO_SQFT);
  const landAreaSqft = Math.round(landAreaM2 * SQM_TO_SQFT);

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            land_area: landAreaSqft,
            building_area: buildingAreaSqft,
            bedrooms,
            bathrooms,
            neighborhood,
            central_ac: centralAc,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            typeof data?.detail === "string"
              ? data.detail
              : data?.detail?.error || "Gagal memanggil API prediksi"
          );
        }

        setRawPred(Number(data.predicted_price));
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Terjadi kesalahan");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [landAreaSqft, buildingAreaSqft, bedrooms, bathrooms, neighborhood, centralAc]);

  const estimatedUsd =
    rawPred !== null ? (rawPred < 25 ? Math.expm1(rawPred) : rawPred) : null;
  const estimatedIdr = estimatedUsd !== null ? estimatedUsd * kurs : null;

  const formatRupiahShort = (val: number) => {
    if (val >= 1_000_000_000) {
      return `Rp ${(val / 1_000_000_000).toFixed(2)} M`;
    }
    if (val >= 1_000_000) {
      return `Rp ${(val / 1_000_000).toFixed(0)} Jt`;
    }
    return `Rp ${Math.round(val).toLocaleString("id-ID")}`;
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="mb-6">
        <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
          House Prices Prediction
        </h2>
        <div className="mt-2 flex items-center gap-3">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-400">
            Property Parameters
          </span>
          <span className="h-px flex-1 bg-white/10" />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Kiri: Kontrol Parameter */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          {/* Land Area */}
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Land Area</span>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-1.5 text-sm">
                <span className="font-bold text-amber-400">{landAreaM2}</span>
                <span className="text-neutral-400">m²</span>
              </div>
            </div>
            <input
              type="range"
              min={20}
              max={500}
              step={5}
              value={landAreaM2}
              onChange={(e) => setLandAreaM2(Number(e.target.value))}
              className="w-full cursor-pointer accent-amber-400"
            />
            <div className="mt-1.5 flex justify-between text-xs text-neutral-400">
              <span>20 m²</span>
              <span>500 m²</span>
            </div>
          </div>

          {/* Building Area */}
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Building Area</span>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-1.5 text-sm">
                <span className="font-bold text-amber-400">{buildingAreaM2}</span>
                <span className="text-neutral-400">m²</span>
              </div>
            </div>
            <input
              type="range"
              min={20}
              max={600}
              step={5}
              value={buildingAreaM2}
              onChange={(e) => setBuildingAreaM2(Number(e.target.value))}
              className="w-full cursor-pointer accent-amber-400"
            />
            <div className="mt-1.5 flex justify-between text-xs text-neutral-400">
              <span>20 m²</span>
              <span>600 m²</span>
            </div>
          </div>

          {/* Bedrooms & Bathrooms */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Bedrooms</span>
                <span className="text-sm font-bold text-amber-400">{bedrooms}</span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={1}
                value={bedrooms}
                onChange={(e) => setBedrooms(Number(e.target.value))}
                className="w-full cursor-pointer accent-amber-400"
              />
              <div className="mt-1.5 flex justify-between text-xs text-neutral-400">
                <span>Min</span>
                <span>Max</span>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Bathrooms</span>
                <span className="text-sm font-bold text-amber-400">{bathrooms}</span>
              </div>
              <input
                type="range"
                min={1}
                max={4}
                step={1}
                value={bathrooms}
                onChange={(e) => setBathrooms(Number(e.target.value))}
                className="w-full cursor-pointer accent-amber-400"
              />
              <div className="mt-1.5 flex justify-between text-xs text-neutral-400">
                <span>Min</span>
                <span>Max</span>
              </div>
            </div>
          </div>

          {/* Neighborhood & Kurs */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
              <label className="mb-2 block text-xs font-medium text-neutral-400">
                Neighborhood
              </label>
              <select
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
              >
                {NEIGHBORHOODS.map((n) => (
                  <option key={n.code} value={n.code} className="bg-neutral-900">
                    {n.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
              <label className="mb-2 block text-xs font-medium text-neutral-400">
                Kurs USD → IDR
              </label>
              <input
                type="number"
                min={1000}
                step={100}
                value={kurs}
                onChange={(e) => setKurs(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
              />
            </div>
          </div>

          {/* Central Air Conditioning */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
            <span className="text-sm font-semibold text-white">
              Central Air Conditioning
            </span>
            <div className="grid grid-cols-2 rounded-xl border border-white/10 bg-black/25 p-1">
              <button
                type="button"
                onClick={() => setCentralAc(1)}
                className={`rounded-lg px-6 py-2 text-sm font-semibold transition ${
                  centralAc === 1
                    ? "bg-gradient-to-r from-rose-300 to-amber-300 text-neutral-950"
                    : "text-neutral-300 hover:text-white"
                }`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setCentralAc(0)}
                className={`rounded-lg px-6 py-2 text-sm font-semibold transition ${
                  centralAc === 0
                    ? "bg-gradient-to-r from-rose-300 to-amber-300 text-neutral-950"
                    : "text-neutral-300 hover:text-white"
                }`}
              >
                No
              </button>
            </div>
          </div>

          {/* Footer badges */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-neutral-400">
            <span>Feature Importance:</span>
            <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-neutral-200 backdrop-blur-md">
              Ames, US Dataset
            </span>
            <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-neutral-200 backdrop-blur-md">
              Inference: Live
            </span>
          </div>
        </div>

        {/* Kanan: Hasil Estimasi */}
        <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-md lg:col-span-5">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
            Estimated Property Price
          </div>

          <div className="my-12 flex flex-col items-center text-center">
            <div className="mb-4 rounded-xl border border-white/10 bg-black/25 px-3.5 py-1.5 text-xs text-neutral-300">
              Kurs: {kurs.toLocaleString("id-ID")} · Model Ames AS
            </div>

            {loading ? (
              <div className="text-2xl font-semibold text-neutral-300">
                Menghitung...
              </div>
            ) : estimatedIdr !== null && estimatedUsd !== null ? (
              <>
                <div className="text-5xl font-extrabold tracking-tight text-white md:text-6xl">
                  {formatRupiahShort(estimatedIdr)}
                </div>
                <div className="mt-3 text-sm text-neutral-400">
                  US$ {Math.round(estimatedUsd).toLocaleString("en-US")} = Rp{" "}
                  {Math.round(estimatedIdr).toLocaleString("id-ID")}
                </div>
              </>
            ) : (
              <div className="text-4xl font-bold text-neutral-500">—</div>
            )}

            {error && (
              <p className="mt-4 rounded-xl border border-red-500/30 bg-red-950/50 px-3 py-2 text-xs text-red-200">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-neutral-400">
            <span>
              Area:{" "}
              <strong className="text-white">
                {buildingAreaSqft.toLocaleString("en-US")} sqft
              </strong>
            </span>
            <span>
              Lokasi: <strong className="text-white">{neighborhood}</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}