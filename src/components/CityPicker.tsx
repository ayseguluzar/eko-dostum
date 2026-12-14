import { useMemo, useState } from "react";
import { Check, ChevronDown, MapPin, Search, X } from "lucide-react";
import { CITY_LIST, CITIES, PILOT_CITIES, type CityId } from "../lib/cities";
import { playPop } from "../lib/feedback";

type Props = {
  value: CityId;
  onChange: (cityId: CityId) => void;
  /** compact = ana ekran / demo; panel = giriş akışı */
  variant?: "compact" | "panel";
};

export function CityPicker({ value, onChange, variant = "panel" }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr");
    if (!q) return CITY_LIST;
    return CITY_LIST.filter((city) => city.name.toLocaleLowerCase("tr").includes(q));
  }, [query]);

  function select(id: CityId) {
    playPop();
    onChange(id);
    setOpen(false);
    setQuery("");
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          playPop();
          setOpen(true);
        }}
        className={
          variant === "compact"
            ? "inline-flex items-center gap-1.5 rounded-full bg-sky-300 px-2.5 py-1 text-xs font-semibold text-slate-900"
            : "flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-[#d7e8c8] bg-white px-4 py-3 text-left text-sm font-bold text-[#2f4a32]"
        }
      >
        <span className="inline-flex items-center gap-1.5">
          <MapPin size={variant === "compact" ? 14 : 18} />
          {CITIES[value].name}
        </span>
        <ChevronDown size={variant === "compact" ? 14 : 18} />
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:items-center">
          <div
            role="dialog"
            aria-label="İl seç"
            className="flex max-h-[85svh] w-full max-w-md flex-col overflow-hidden rounded-[1.75rem] bg-[#fffef8] shadow-2xl ring-2 ring-[#cfe8a8]"
          >
            <div className="flex items-center justify-between border-b border-[#e5efd6] px-4 py-3">
              <div>
                <p className="text-[10px] font-bold tracking-wide text-[#5d7a45] uppercase">Türkiye · 81 il</p>
                <p className="text-base font-bold text-[#2f4a32]">Şehrini seç</p>
              </div>
              <button
                type="button"
                aria-label="Kapat"
                className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-600"
                onClick={() => setOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="border-b border-[#e5efd6] px-3 py-2">
              <label className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2 ring-2 ring-[#d7e8c8]">
                <Search size={16} className="text-[#5d7a45]" />
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="İl ara… (ör. Konya)"
                  className="w-full bg-transparent text-sm font-semibold text-[#2f4a32] outline-none placeholder:text-slate-400"
                />
              </label>
              {!query && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PILOT_CITIES.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => select(id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        value === id ? "bg-[#62c46a] text-white" : "bg-[#eaf6d8] text-[#2f4a32]"
                      }`}
                    >
                      {CITIES[id].name}
                      {id === "antalya" ? " · COP31" : id === "erzurum" ? " · pilot" : ""}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-2">
              {filtered.length === 0 && (
                <p className="px-3 py-6 text-center text-sm font-semibold text-slate-500">İl bulunamadı</p>
              )}
              {filtered.map((city) => {
                const active = city.id === value;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => select(city.id)}
                    className={`mb-1 flex w-full items-center justify-between rounded-2xl px-3 py-3 text-left text-sm font-bold ${
                      active ? "bg-[#62c46a] text-white" : "bg-white text-[#2f4a32] hover:bg-[#eaf6d8]"
                    }`}
                  >
                    <span>{city.name}</span>
                    {active && <Check size={18} />}
                  </button>
                );
              })}
            </div>

            <p className="border-t border-[#e5efd6] px-4 py-2 text-center text-[11px] font-semibold text-[#5d7a45]">
              Canlı hava Open-Meteo ile seçilen il merkezinden gelir
            </p>
          </div>
        </div>
      )}
    </>
  );
}
