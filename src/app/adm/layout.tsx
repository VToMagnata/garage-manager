import type { ReactNode } from "react";
import { ControlerProvider } from "./provider/HeaderControler";

export default function AdmLayout({ children }: { children: ReactNode }) {
  return (
    <ControlerProvider>
      <div className="min-h-screen flex flex-col">{children}</div>
    </ControlerProvider>
  );
}