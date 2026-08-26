import { Logo } from "@/components/layout/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden">
      {/* Imagem de Fundo (enviada pelo usuário) com Overlay */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: "url('/background.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-carvao-profundo/80 backdrop-blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-t from-carvao-profundo via-carvao-profundo/60 to-transparent" />
      </div>

      {/* Brilho radial para destacar o centro */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-brasa/10 blur-[100px] pointer-events-none z-0" />

      {/* Conteúdo Glassmorphism */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-md px-8 py-12 rounded-3xl bg-superficie/40 backdrop-blur-md border border-white/10 shadow-2xl">
        <div className="mb-10">
          <Logo />
        </div>
        {children}
      </div>

      {/* Footer */}
      <p className="relative z-10 mt-8 pb-8 text-xs text-white/50">
        &copy; {new Date().getFullYear()} CarvoTrack. Todos os direitos reservados.
      </p>
    </div>
  );
}
