/* Demonstração sem conta: o painel da empresa com dados inventados e sem chamar a API */
import { useState } from "react";
import Dashboard from "../Dashboard";
import { criarDemo } from "../../lib/demo";

export default function Demo() {
  const [demo] = useState(criarDemo);
  return (
    <>
      <p className="demo-aviso">Demonstração: as empresas e as pessoas são inventadas. Nada é enviado nem gravado.</p>
      <Dashboard demo={demo} />
    </>
  );
}
/* Fim de Demo/index.jsx */
