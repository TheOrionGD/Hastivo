import React from "react";
import {
  LayoutDashboard,
  UploadCloud,
  Cpu,
  FileEdit,
  UserCheck,
  Layers,
  Film,
  Download,
} from "lucide-react";

export function StudioNavbar({ activeTab, onSelectTab, counts = {} }) {
  const tabs = [
    { id: "overview", label: "Studio Overview", icon: LayoutDashboard },
    { id: "upload", label: "New Translation", icon: UploadCloud },
    { id: "analysis", label: "AI Analysis", icon: Cpu },
    { id: "editor", label: "Transcript Editor", icon: FileEdit },
    { id: "avatar", label: "Avatar Motion Studio", icon: UserCheck },
    { id: "batch", label: "Batch Queue", icon: Layers },
    { id: "library", label: "Video Library", icon: Film, count: counts.historyCount },
    { id: "export", label: "Export Center", icon: Download },
  ];

  return (
    <div className="w-full overflow-x-auto no-scrollbar pb-2">
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/[0.05] dark:bg-black/30 border border-white/10 backdrop-blur-xl min-w-max">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 select-none ${
                isActive
                  ? "bg-coral text-charcoal shadow-lg shadow-coral/25 font-bold"
                  : "text-text-2 hover:text-foreground hover:bg-white/[0.06] dark:hover:bg-white/[0.04]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {typeof tab.count === "number" && tab.count > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive
                      ? "bg-black/20 text-charcoal font-bold"
                      : "bg-surface text-text-3 border border-white/10"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default StudioNavbar;
