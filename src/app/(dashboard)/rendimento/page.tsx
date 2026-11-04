import { redirect } from "next/navigation";

export default function RendimentoRedirectPage() {
  // Redireciona permanentemente para Produção, onde o Rendimento Gravimétrico está integrado
  redirect("/producao");
}
