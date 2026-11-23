import { Suspense } from "react";
import HomeServer from "@/app/adm/HomeServer";
import PrimaryPage from "@/app/public";

export default function Page() {
  return (
    <Suspense fallback={<p>Carregando garagem... 🚗</p>}>
      <PrimaryPage />
    </Suspense>
  );
}