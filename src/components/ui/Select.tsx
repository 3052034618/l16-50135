import * as React from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, Search, X, Check } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  placeholder?: string;
  searchable?: boolean;
  multiple?: boolean;
  disabled?: boolean;
  className?: string;
}

export default function Select({
  options,
  value,
  onChange,
  placeholder = "请选择",
  searchable = false,
  multiple = false,
  disabled = false,
  className,
}: SelectProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);

  const isSelected = (v: string) =>
    multiple ? Array.isArray(value) && value.includes(v) : value === v;

  const toggle = (v: string) => {
    if (multiple) {
      const arr = Array.isArray(value) ? [...value] : [];
      const idx = arr.indexOf(v);
      if (idx >= 0) arr.splice(idx, 1);
      else arr.push(v);
      onChange?.(arr);
    } else {
      onChange?.(v);
      setOpen(false);
    }
  };

  const removeValue = (e: React.MouseEvent, v: string) => {
    e.stopPropagation();
    if (multiple && Array.isArray(value)) {
      onChange?.(value.filter((x) => x !== v));
    }
  };

  const filtered = React.useMemo(
    () =>
      searchable
        ? options.filter((o) =>
            o.label.toLowerCase().includes(search.toLowerCase())
          )
        : options,
    [options, search, searchable]
  );

  const displayLabels = React.useMemo(() => {
    if (multiple && Array.isArray(value)) {
      return options
        .filter((o) => value.includes(o.value))
        .map((o) => o.label);
    }
    if (!multiple && typeof value === "string") {
      return [options.find((o) => o.value === value)?.label || ""];
    }
    return [];
  }, [value, multiple, options]);

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(!open)}
        className={cn(
          "w-full h-10 px-3 text-sm bg-white border rounded-lg flex items-center justify-between transition-all duration-200",
          disabled
            ? "bg-gray-100 border-gray-200 cursor-not-allowed opacity-60"
            : open
            ? "border-primary-500 ring-2 ring-primary-200"
            : "border-gray-300 hover:border-primary-400"
        )}
      >
        <div
          className={cn(
            "flex-1 flex items-center gap-1.5 overflow-hidden text-left"
          )}
        >
          {displayLabels.length > 0 ? (
            multiple ? (
              displayLabels.map((label, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded-full"
                >
                  {label}
                  <span
                    onClick={(e) =>
                      removeValue(
                        e,
                        options.find((o) => o.label === label)?.value || ""
                      )
                    }
                    className="cursor-pointer hover:text-primary-900"
                  >
                    <X className="w-3 h-3" />
                  </span>
                </span>
              ))
            ) : (
              <span className="text-gray-900 truncate">{displayLabels[0]}</span>
            )
          ) : (
            <span className="text-gray-400">{placeholder}</span>
          )}
        </div>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden animate-slide-down">
          {searchable && (
            <div className="p-2 border-b border-gray-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜索..."
                  className="w-full h-9 pl-9 pr-3 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-primary-400 focus:bg-white"
                />
              </div>
            </div>
          )}
          <div className="max-h-60 overflow-auto py-1">
            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-center text-sm text-gray-400">
                暂无匹配选项
              </div>
            ) : (
              filtered.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  disabled={option.disabled}
                  onClick={() => !option.disabled && toggle(option.value)}
                  className={cn(
                    "w-full px-3 py-2 text-sm text-left flex items-center justify-between transition-colors",
                    option.disabled
                      ? "text-gray-300 cursor-not-allowed"
                      : isSelected(option.value)
                      ? "bg-primary-50 text-primary-700"
                      : "text-gray-700 hover:bg-gray-50"
                  )}
                >
                  <span>{option.label}</span>
                  {isSelected(option.value) && (
                    <Check className="w-4 h-4 text-primary-600" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
