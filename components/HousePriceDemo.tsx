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

const TOOLS = [
  "FastAPI",
  "scikit-learn",
  "Ames Housing",
  "Next.js",
  "Vercel",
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
              : data?.detail?.error || "Failed to fetch prediction"
          );
        }

        setRawPred(Number(data.predicted_price));
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Prediction error");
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

  const resolveEstimatedUsd = (prediction: number | null): number | null => {
    if (prediction === null) {
      return null;
    }
    return prediction < 25 ? Math.expm1(prediction) : prediction;
  };

  const estimatedUsd = resolveEstimatedUsd(rawPred);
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
    <section className="mx-auto w-full max-w-7xl px-6 py-[calc(var(--panel-gap)/2)]">
      {/* Satu kotak luar glassy transparan untuk seluruh segment */}
      <div className="glass p-6 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* Kiri: Penjelasan proyek langsung di dalam segment (tanpa kotak dalam) */}
          <div className="space-y-5 lg:col-span-4">
            <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              House price prediction (DEMO)
            </h2>

            <p className="text-sm leading-relaxed text-neutral-200/90">
              An end-to-end MLOps demo serving a 79-feature Ames Housing
              scikit-learn pipeline through FastAPI on Vercel, mapped from
              compact property sliders in real time.
            </p>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#E59BC6]">
                What I built
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-neutral-200/85">
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C43B8B]" />
                  <span>
                    Automatic 6-input to 79-column Ames schema mapping &amp;
                    imputation in <code className="text-white">api/predict.py</code>
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C43B8B]" />
                  <span>
                    Debounced live inference with log1p inverse scaling and
                    configurable USD → IDR conversion
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C43B8B]" />
                  <span>
                    Preview-first branch deployment workflow isolated from
                    production
                  </span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#E59BC6]">
                Tools
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {TOOLS.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-lg border border-[#1F5454]/70 bg-[#1F5454]/35 px-2.5 py-1 text-xs text-neutral-100"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Kanan: Satu jendela model rounded */}
          <div className="rounded-2xl border border-white/10 bg-[#2A2B30]/35 p-5 backdrop-blur-md md:p-6 lg:col-span-8">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-300/85">
                Property Parameters
              </span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <div className="grid gap-5 md:grid-cols-12">
              {/* Kontrol di dalam kotak model */}
              <div className="space-y-3.5 md:col-span-7">
                <div className="rounded-2xl border border-white/10 bg-[#223036]/45 p-4 backdrop-blur-sm">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">
                      Land Area
                    </span>
                    <div className="flex items-center gap-1.5 rounded-lg border border-[#C43B8B]/35 bg-[#532336]/45 px-2.5 py-1 text-xs">
                      <span className="font-semibold text-[#F2B5D8]">
                        {landAreaM2}
                      </span>
                      <span className="text-neutral-300">m²</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={500}
                    step={5}
                    value={landAreaM2}
                    onChange={(e) => setLandAreaM2(Number(e.target.value))}
                    className="w-full cursor-pointer accent-[#C43B8B]"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-neutral-400">
                    <span>20 m²</span>
                    <span>500 m²</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#223036]/45 p-4 backdrop-blur-sm">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">
                      Building Area
                    </span>
                    <div className="flex items-center gap-1.5 rounded-lg border border-[#C43B8B]/35 bg-[#532336]/45 px-2.5 py-1 text-xs">
                      <span className="font-semibold text-[#F2B5D8]">
                        {buildingAreaM2}
                      </span>
                      <span className="text-neutral-300">m²</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={600}
                    step={5}
                    value={buildingAreaM2}
                    onChange={(e) => setBuildingAreaM2(Number(e.target.value))}
                    className="w-full cursor-pointer accent-[#C43B8B]"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-neutral-400">
                    <span>20 m²</span>
                    <span>600 m²</span>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#223036]/45 p-4 backdrop-blur-sm">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">
                        Bedrooms
                      </span>
                      <span className="text-sm font-semibold text-[#F2B5D8]">
                        {bedrooms}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={6}
                      step={1}
                      value={bedrooms}
                      onChange={(e) => setBedrooms(Number(e.target.value))}
                      className="w-full cursor-pointer accent-[#C43B8B]"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-neutral-400">
                      <span>Min</span>
                      <span>Max</span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#223036]/45 p-4 backdrop-blur-sm">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">
                        Bathrooms
                      </span>
                      <span className="text-sm font-semibold text-[#F2B5D8]">
                        {bathrooms}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={4}
                      step={1}
                      value={bathrooms}
                      onChange={(e) => setBathrooms(Number(e.target.value))}
                      className="w-full cursor-pointer accent-[#C43B8B]"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-neutral-400">
                      <span>Min</span>
                      <span>Max</span>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#223036]/45 p-4 backdrop-blur-sm">
                    <label
                      htmlFor="house-neighborhood"
                      className="mb-1.5 block text-xs text-neutral-300"
                    >
                      Neighborhood
                    </label>
                    <select
                      id="house-neighborhood"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#223036]/80 px-3 py-2 text-xs text-white outline-none focus:border-[#C43B8B]"
                    >
                      {NEIGHBORHOODS.map((n) => (
                        <option key={n.code} value={n.code}>
                          {n.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#223036]/45 p-4 backdrop-blur-sm">
                    <label
                      htmlFor="house-kurs"
                      className="mb-1.5 block text-xs text-neutral-300"
                    >
                      Kurs USD → IDR
                    </label>
                    <input
                      id="house-kurs"
                      type="number"
                      min={1000}
                      step={100}
                      value={kurs}
                      onChange={(e) => setKurs(Number(e.target.value) || 0)}
                      className="w-full rounded-xl border border-white/15 bg-[#223036]/80 px-3 py-2 text-xs text-white outline-none focus:border-[#C43B8B]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#223036]/45 p-4 backdrop-blur-sm">
                  <span className="text-sm font-semibold text-white">
                    Central Air Conditioning
                  </span>
                  <div className="grid grid-cols-2 rounded-xl border border-white/10 bg-[#223036]/75 p-1">
                    <button
                      type="button"
                      onClick={() => setCentralAc(1)}
                      className={`rounded-lg px-5 py-1.5 text-xs font-semibold transition ${
                        centralAc === 1
                          ? "bg-[#B8297A] text-white shadow-sm"
                          : "text-neutral-300 hover:text-white"
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setCentralAc(0)}
                      className={`rounded-lg px-5 py-1.5 text-xs font-semibold transition ${
                        centralAc === 0
                          ? "bg-[#B8297A] text-white shadow-sm"
                          : "text-neutral-300 hover:text-white"
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>
              </div>

              {/* Panel hasil di dalam kotak model */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#1F5454]/60 bg-gradient-to-b from-[#1F5454]/35 to-[#532336]/30 p-6 backdrop-blur-sm md:col-span-5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F2B5D8]">
                  Estimated Property Price
                </div>

                <div className="my-10 flex flex-col items-center text-center">
                  <div className="mb-4 rounded-xl border border-white/15 bg-[#223036]/65 px-3 py-1 text-[11px] text-neutral-100">
                    Kurs: {kurs.toLocaleString("id-ID")} · Model Ames AS
                  </div>

                  {(() => {
                    if (loading) {
                      return (
                        <div className="text-2xl font-semibold text-[#F2B5D8]">
                          Counting...
                        </div>
                      );
                    }
                    if (estimatedIdr !== null && estimatedUsd !== null) {
                      return (
                        <>
                          <div className="text-4xl font-extrabold tracking-tight text-white lg:text-5xl">
                            {formatRupiahShort(estimatedIdr)}
                          </div>
                          <div className="mt-3 text-xs text-neutral-200/85">
                            US$ {Math.round(estimatedUsd).toLocaleString("en-US")} = Rp{" "}
                            {Math.round(estimatedIdr).toLocaleString("id-ID")}
                          </div>
                        </>
                      );
                    }
                    return (
                      <div className="text-4xl font-bold text-neutral-400">—</div>
                    );
                  })()}

                  {error && (
                    <p className="mt-4 rounded-xl border border-[#B8297A]/50 bg-[#532336]/75 px-3 py-2 text-xs text-white">
                      {error}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-white/15 pt-3.5 text-xs text-neutral-200/80">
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

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-neutral-300/85">
              <span>Feature Importance:</span>
              <span className="rounded-lg border border-[#1F5454]/70 bg-[#1F5454]/35 px-2.5 py-1 text-white">
                Ames, US Dataset
              </span>
              <span className="rounded-lg border border-[#B8297A]/45 bg-[#532336]/45 px-2.5 py-1 text-[#F2B5D8]">
                Inference: Live
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}