export function showToast(message: string, type: "info" | "success" | "warning" | "error" = "info") {
  if (typeof window === "undefined") return;

  // Evita duplicatas se spammar
  const existing = document.getElementById("ct-toast-container");
  const container = existing || document.createElement("div");
  
  if (!existing) {
    container.id = "ct-toast-container";
    container.className = "fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  
  const bgColors = {
    info: "bg-superficie-elevada border-madeira-clara text-texto",
    success: "bg-[#1B271A] border-verde-ambiental/30 text-verde-ambiental",
    warning: "bg-ambar/10 border-ambar/30 text-ambar",
    error: "bg-red-500/10 border-red-500/30 text-red-400"
  };

  toast.className = `px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-3 backdrop-blur-md transition-all duration-300 translate-y-4 opacity-0 ${bgColors[type]}`;
  
  toast.innerHTML = `
    <span class="text-sm font-bold">${message}</span>
  `;

  container.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    toast.classList.remove("translate-y-4", "opacity-0");
  });

  // Animate out and remove
  setTimeout(() => {
    toast.classList.add("translate-y-2", "opacity-0");
    setTimeout(() => {
      toast.remove();
      if (container.childNodes.length === 0) {
        container.remove();
      }
    }, 300);
  }, 3000);
}
