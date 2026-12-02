import {
  pushNotification,
  type NotificationCategory,
  type NotificationSeverity,
} from "./notifications";

export interface ShowToastOptions {
  title?: string;
  durationMs?: number;
  notifyCenter?: boolean;
  category?: NotificationCategory;
  href?: string;
}

const DEFAULT_TITLES: Record<NotificationSeverity, string> = {
  success: "Operação concluída",
  info: "Informação",
  warning: "Atenção",
  error: "Alerta / Erro",
};

const ICON_PATHS: Record<NotificationSeverity, string> = {
  success:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  info:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  warning:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  error:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function showToast(
  message: string,
  type: NotificationSeverity = "info",
  options?: ShowToastOptions
) {
  if (typeof window === "undefined") return;

  if (options?.notifyCenter) {
    pushNotification({
      title: options.title || DEFAULT_TITLES[type],
      message,
      category: options.category ?? "sistema",
      severity: type,
      href: options.href,
    });
  }

  const existing = document.getElementById("ct-toast-container");
  const container = existing || document.createElement("div");

  if (!existing) {
    container.id = "ct-toast-container";
    container.className =
      "fixed top-24 right-4 sm:right-6 z-[9999] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none";
    document.body.appendChild(container);
  }

  const styles: Record<
    NotificationSeverity,
    { card: string; iconWrap: string; title: string; bar: string }
  > = {
    success: {
      card: "bg-[#152016]/95 border-emerald-500/40 text-emerald-50 shadow-emerald-950/40",
      iconWrap: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
      title: "text-emerald-300",
      bar: "bg-emerald-400",
    },
    info: {
      card: "bg-[#1C1917]/95 border-madeira-clara/50 text-texto shadow-black/50",
      iconWrap: "bg-brasa/15 text-brasa border-brasa/30",
      title: "text-brasa",
      bar: "bg-brasa",
    },
    warning: {
      card: "bg-[#221B12]/95 border-amber-500/45 text-amber-50 shadow-amber-950/40",
      iconWrap: "bg-amber-500/15 text-amber-400 border-amber-500/30",
      title: "text-amber-300",
      bar: "bg-amber-400",
    },
    error: {
      card: "bg-[#241315]/95 border-red-500/45 text-red-50 shadow-red-950/40",
      iconWrap: "bg-red-500/15 text-red-400 border-red-500/30",
      title: "text-red-300",
      bar: "bg-red-400",
    },
  };

  const theme = styles[type];
  const duration = options?.durationMs ?? (type === "error" ? 5000 : 3800);

  const toast = document.createElement("div");
  toast.className = `pointer-events-auto relative overflow-hidden rounded-2xl border p-3.5 shadow-2xl backdrop-blur-md transition-all duration-300 ease-out translate-x-6 opacity-0 ${theme.card}`;

  const titleHtml = options?.title
    ? `<p class="text-xs font-bold leading-tight mb-0.5 ${theme.title}">${escapeHtml(options.title)}</p>`
    : "";

  toast.innerHTML = `
    <div class="flex items-start gap-3">
      <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${theme.iconWrap}">
        ${ICON_PATHS[type]}
      </div>
      <div class="flex-1 min-w-0 pt-0.5">
        ${titleHtml}
        <p class="text-xs font-medium leading-snug text-texto/90 break-words">${escapeHtml(message)}</p>
      </div>
      <button type="button" aria-label="Fechar notificação" class="ct-toast-close shrink-0 rounded-lg p-1 text-texto-secundario hover:text-texto hover:bg-white/10 transition-colors cursor-pointer">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="ct-toast-progress absolute bottom-0 left-0 h-0.5 ${theme.bar} opacity-75" style="width: 100%; transition: width ${duration}ms linear;"></div>
  `;

  container.appendChild(toast);

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    toast.classList.add("translate-x-6", "opacity-0");
    setTimeout(() => {
      toast.remove();
      if (container.childNodes.length === 0) {
        container.remove();
      }
    }, 280);
  };

  const closeBtn = toast.querySelector(".ct-toast-close");
  closeBtn?.addEventListener("click", dismiss);

  requestAnimationFrame(() => {
    toast.classList.remove("translate-x-6", "opacity-0");
    const progressEl = toast.querySelector(".ct-toast-progress") as HTMLElement | null;
    if (progressEl) {
      requestAnimationFrame(() => {
        progressEl.style.width = "0%";
      });
    }
  });

  setTimeout(dismiss, duration);
}
