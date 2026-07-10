import { invoke } from "@tauri-apps/api/core";
import { AlertCircle, CheckCircle2, ChevronDown, Globe, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { LanguageSelector } from "./components/language-selector";

const LANGUAGES: Record<string, string> = {
  de: "Deutsch",
  en: "English",
  es: "Español",
  "es-MX": "Español (México)",
  fr: "Français",
  id: "Bahasa Indonesia",
  it: "Italiano",
  ja: "日本語",
  ko: "한국어",
  pl: "Polski",
  "pt-BR": "Português (Brasil)",
  ru: "Русский",
  th: "ไทย",
  tr: "Türkçe",
  vi: "Tiếng Việt",
  "zh-Hans": "简体中文",
  "zh-Hant": "繁體中文",
};

const ENGINE_INI_PATH = "%localappdata%\\Pal\\Saved\\Config\\WinGDK\\Engine.ini";

type AppStatus = "idle" | "loading" | "saving" | "success" | "error";

export default function App() {
  const [currentLanguage, setCurrentLanguage] = useState<string>("");
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [status, setStatus] = useState<AppStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const loadCurrentLanguage = useCallback(async () => {
    setStatus("loading");
    try {
      const lang = await invoke<string>("get_current_language");
      setCurrentLanguage(lang);
      setSelectedLanguage(lang);
      setStatus("idle");
    } catch (error) {
      setErrorMessage(String(error));
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    loadCurrentLanguage();
  }, [loadCurrentLanguage]);

  async function handleApply() {
    if (!selectedLanguage || selectedLanguage === currentLanguage) return;

    setStatus("saving");
    try {
      await invoke<string>("set_language", {
        language: selectedLanguage,
      });
      setCurrentLanguage(selectedLanguage);
      setStatus("success");

      setTimeout(() => setStatus("idle"), 3000);
    } catch (error) {
      setErrorMessage(String(error));
      setStatus("error");

      setTimeout(() => setStatus("idle"), 5000);
    }
  }

  const isApplyDisabled =
    !selectedLanguage ||
    selectedLanguage === currentLanguage ||
    status === "saving" ||
    status === "loading";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[linear-gradient(135deg,#0a0e1a_0%,#1a1f3a_50%,#0d1526_100%)] p-6">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-palworld-gold/5 blur-3xl" />
        <div className="absolute right-1/4 bottom-1/4 h-80 w-80 rounded-full bg-palworld-cyan/5 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-palworld-gold/3 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md animate-fade-in">
        <div className="mb-8 space-y-4 text-center">
          <img src="/logo.png" alt="Palworld Logo" className="mx-auto h-16 w-auto" />
          <p className="mt-2 text-sm tracking-wider text-palworld-gold/70 uppercase">
            Language Switcher
          </p>
        </div>

        <div className="glass-panel glow-border space-y-6 p-6">
          <div className="text-center">
            <p className="mb-1 text-xs tracking-widest text-muted-foreground uppercase">
              Current Language
            </p>
            {status === "loading" ? (
              <div className="flex items-center justify-center gap-2 text-palworld-gold">
                <Loader2 className="h-4 w-4 animate-spin-slow" />
                <span className="text-sm">Detecting...</span>
              </div>
            ) : status === "error" ? (
              <div className="flex items-center justify-center gap-2 text-red-400">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">Detection failed</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <Globe className="h-4 w-4 text-palworld-gold" />
                <span className="text-lg font-semibold text-palworld-gold-light">
                  {LANGUAGES[currentLanguage] || currentLanguage}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-palworld-gold/20 to-transparent" />
            <ChevronDown className="h-4 w-4 text-palworld-gold/40" />
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-palworld-gold/20 to-transparent" />
          </div>

          <div>
            <p className="mb-2 text-xs tracking-widest text-muted-foreground uppercase">
              Select Language
            </p>
            <LanguageSelector
              languages={LANGUAGES}
              value={selectedLanguage}
              onValueChange={setSelectedLanguage}
              disabled={status === "saving" || status === "loading"}
            />
          </div>

          <button
            type="button"
            onClick={handleApply}
            disabled={isApplyDisabled}
            className="btn-apply flex w-full items-center justify-center gap-2"
          >
            {status === "saving" ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin-slow" />
                <span>Applying...</span>
              </>
            ) : status === "success" ? (
              <>
                <CheckCircle2 className="h-5 w-5" />
                <span>Applied!</span>
              </>
            ) : (
              <>
                <Globe className="h-5 w-5" />
                <span>Apply Language</span>
              </>
            )}
          </button>

          {status === "error" && errorMessage && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <p className="break-all">{errorMessage}</p>
            </div>
          )}
        </div>

        <div className="mt-4 text-center">
          <p className="text-xs text-muted-foreground/60">
            Config file:{" "}
            <span className="font-mono text-muted-foreground/80">{ENGINE_INI_PATH}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
