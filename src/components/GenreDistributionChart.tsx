import React from "react";
import { Manga } from "../types";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell 
} from "recharts";
import { BarChart3, TrendingUp, Sparkles } from "lucide-react";

interface GenreDistributionChartProps {
  mangas: Manga[];
}

export default function GenreDistributionChart({ mangas }: GenreDistributionChartProps) {
  // Aggregate genre counts across the curated library list of series
  const genreCounts = React.useMemo(() => {
    const distribution: Record<string, number> = {};
    mangas.forEach((m) => {
      m.genres.forEach((genre) => {
        distribution[genre] = (distribution[genre] || 0) + 1;
      });
    });

    return Object.entries(distribution)
      .map(([name, count]) => ({
        name,
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [mangas]);

  const topGenre = genreCounts[0]?.name || "None";
  const topCount = genreCounts[0]?.count || 0;

  // Custom tooltips with dark slate background matching the visual guidelines
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-stone-900 border border-amber-500/35 px-3 py-2.5 rounded-xl shadow-2xl backdrop-blur-md">
          <p className="text-stone-300 font-mono text-[10px] uppercase tracking-wider font-extrabold">
            GENRE TRIBE
          </p>
          <p className="text-sm font-black text-stone-50 mt-0.5">
            {data.name}
          </p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span className="text-xs font-bold text-amber-300 font-mono">
              {data.count} {data.count === 1 ? "Series" : "Series"} Selected
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-stone-900 border border-stone-850 rounded-3xl p-5 md:p-6 shadow-xl relative overflow-hidden flex flex-col gap-6">
      {/* Decorative ambient gradient backdrop */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Info Layout */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-850 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider font-mono text-stone-50">
              Genre Library Analytics
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Visual distribution of story tags in our curated database.
            </p>
          </div>
        </div>

        {/* Dynamic Badge */}
        {topCount > 0 && (
          <div className="self-start sm:self-auto bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-xl flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
            <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-rose-400">
              LEADER: {topGenre} ({topCount})
            </span>
          </div>
        )}
      </div>

      {/* Core Recharts Visualizer */}
      <div className="w-full h-64 md:h-72">
        {genreCounts.length === 0 ? (
          <div className="h-full w-full flex items-center justify-center text-xs text-stone-500 italic">
            No statistics available for active records.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={genreCounts}
              margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
            >
              <XAxis
                dataKey="name"
                stroke="#a8a29e"
                fontSize={10}
                fontWeight={700}
                fontFamily="JetBrains Mono, ui-monospace, sans-serif"
                tickLine={false}
                axisLine={false}
                dy={8}
              />
              <YAxis
                stroke="#a8a29e"
                fontSize={10}
                fontWeight={700}
                fontFamily="JetBrains Mono, ui-monospace, sans-serif"
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                dx={-4}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(245, 158, 11, 0.05)" }} />
              <Bar 
                dataKey="count" 
                radius={[6, 6, 0, 0]}
                animationDuration={1200}
              >
                {genreCounts.map((entry, index) => {
                  // Cycle colors gracefully or highlight the top leader
                  const isTop = index === 0;
                  const color = isTop 
                    ? "#f59e0b" // Leader is amber
                    : index % 3 === 0 
                    ? "#ec4899" // Rose
                    : index % 3 === 1
                    ? "#6366f1" // Indigo
                    : "#14b8a6"; // Teal

                  return (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={color} 
                      style={{ opacity: 0.95 }}
                      className="transition-all hover:opacity-100 cursor-pointer"
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Brief statistical summary caption */}
      <div className="bg-stone-950/60 rounded-2xl p-3 border border-stone-850/60 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
        <span className="text-[10.5px] font-sans text-stone-400 leading-relaxed">
          The curated library spans <strong className="text-stone-250 font-bold">{genreCounts.length} diverse genres</strong>, allowing readers to traverse classic and emerging storylines alike.
        </span>
      </div>
    </div>
  );
}
