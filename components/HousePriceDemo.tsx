"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_PREDICT_API_URL || "/api/predict";

const NEIGHBORHOODS = [
  "NAmes",
  "CollgCr",
  "OldTown",
  "Somerst",
  "NridgHt",
  "Edwards",
  "Gilbert",
];

export default function HousePriceDemo() {
  const [landArea, setLandArea] = useState(8500);
  const [buildingArea, setBuildingArea] = useState(1600);
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [neighborhood, setNeighborhood] = useState("NAmes");
  const [centralAc, setCentralAc] = useState(1);

  const [rawPred, setRawPred] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
            land_area: landArea,
            building_area: buildingArea,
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
  }, [landArea, buildingArea, bedrooms, bathrooms, neighborhood, centralAc]);

  const estimatedUsd =
    rawPred !== null && rawPred < 25 ? Math.expm1(rawPred) : rawPred;

  return (
    <section className="rounded-xl border border-neutral-800 bg-neutral-950 p-6 text-neutral-100">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">
            House Price Predictor (MLOps Demo)
          </h2>
          <p className="text-sm text-neutral-400">
            Terhubung ke FastAPI + scikit-learn pipeline di Vercel Serverless.
          </p>
        </div>

        <div className="rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-2 text-right">
          <div className="text-xs text-neutral-400">
            {loading ? "Menghitung..." : "Estimasi Harga"}
          </div>
          <div className="text-xl font-bold text-white">
            {estimatedUsd !== null
              ? `$${Math.round(estimatedUsd).toLocaleString("en-US")}`
              : "—"}
          </div>
          {rawPred !== null && (
            <div className="text-[11px] text-neutral-500">
              raw: {rawPred.toFixed(3)}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span>
            Lot Area (sq ft): <strong>{landArea}</strong>
          </span>
          <input
            type="range"
            min={1500}
            max={30000}
            step={250}
            value={landArea}
            onChange={(e) => setLandArea(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span>
            Building Area / GrLivArea: <strong>{buildingArea}</strong>
          </span>
          <input
            type="range"
            min={500}
            max={4000}
            step={50}
            value={buildingArea}
            onChange={(e) => setBuildingArea(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span>
            Bedrooms: <strong>{bedrooms}</strong>
          </span>
          <input
            type="range"
            min={1}
            max={6}
            step={1}
            value={bedrooms}
            onChange={(e) => setBedrooms(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span>
            Bathrooms: <strong>{bathrooms}</strong>
          </span>
          <input
            type="range"
            min={1}
            max={4}
            step={1}
            value={bathrooms}
            onChange={(e) => setBathrooms(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span>Neighborhood</span>
          <select
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            className="w-full rounded border border-neutral-700 bg-neutral-900 px-3 py-2"
          >
            {NEIGHBORHOODS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 pt-6 text-sm">
          <input
            type="checkbox"
            checked={centralAc === 1}
            onChange={(e) => setCentralAc(e.target.checked ? 1 : 0)}
          />
          <span>Central AC</span>
        </label>
      </div>

      {error && (
        <p className="mt-4 rounded border border-red-800 bg-red-950/60 p-3 text-sm text-red-300">
          {error}
        </p>
      )}
    </section>
  );
}