import { useState } from "react";
import MergePdf from "./components/MergePdf.jsx";
import SplitPdf from "./components/SplitPdf.jsx";
import RotatePdf from "./components/RotatePdf.jsx";
import "./App.css";

const TOOLS = {
  merge: {
    label: "Unir PDF",
    icon: "+",
    component: <MergePdf />,
  },
  split: {
    label: "Dividir PDF",
    icon: "✂",
    component: <SplitPdf />,
  },
  rotate: {
    label: "Rotar PDF",
    icon: "↻",
    component: <RotatePdf />,
  },
};

function App() {
  const [activeTool, setActiveTool] = useState("merge");

  return (
    <div className="app">
      <header className="navbar">
        <div className="navbarContent">
          <a className="brand" href="#inicio" aria-label="FlashPDF inicio">
            <span className="brandIcon">F</span>
            <span>
              Flash<span>PDF</span>
            </span>
          </a>

          <nav className="navigation" aria-label="Navegación principal">
            <a href="#herramientas">Herramientas</a>
            <a href="#ventajas">Ventajas</a>
            <a href="#preguntas">Preguntas</a>
          </nav>
        </div>
      </header>

      <main id="inicio">
        <section className="hero">
          <div className="heroGlow heroGlowOne" />
          <div className="heroGlow heroGlowTwo" />

          <div className="heroContent">
            <div className="badge">
              <span>⚡</span>
              Rápido, privado y gratis
            </div>

            <h1>
              Trabaja con tus archivos PDF
              <span> en segundos</span>
            </h1>

            <p className="heroDescription">
              Une, divide y rota documentos directamente desde tu navegador. No
              necesitas crear una cuenta ni subir tus archivos a un servidor.
            </p>

            <div className="featureChips">
              <div className="featureChip"><span>🔒</span>100% privado</div>
              <div className="featureChip"><span>⚡</span>Procesamiento rápido</div>
              <div className="featureChip"><span>✓</span>Sin registro</div>
            </div>
          </div>
        </section>

        <section className="toolSection" id="herramientas">
          <div className="toolCard">
            <div className="toolTabs" role="tablist" aria-label="Herramientas PDF">
              {Object.entries(TOOLS).map(([key, tool]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={activeTool === key}
                  className={activeTool === key ? "toolTab activeToolTab" : "toolTab"}
                  onClick={() => setActiveTool(key)}
                >
                  <span>{tool.icon}</span>
                  {tool.label}
                </button>
              ))}
            </div>

            <div role="tabpanel">{TOOLS[activeTool].component}</div>
          </div>
        </section>

        <section className="benefitsSection" id="ventajas">
          <div className="sectionHeading">
            <span className="sectionLabel">¿Por qué FlashPDF?</span>
            <h2>Simple, rápido y respetuoso con tus archivos</h2>
            <p>Sin formularios innecesarios, cuentas ni tiempos de espera.</p>
          </div>

          <div className="benefitGrid">
            <article className="benefitCard">
              <div className="benefitIcon">🔒</div>
              <h3>Completamente privado</h3>
              <p>Los documentos se procesan localmente y nunca salen de tu dispositivo.</p>
            </article>

            <article className="benefitCard">
              <div className="benefitIcon">⚡</div>
              <h3>Rápido y sencillo</h3>
              <p>Selecciona tus archivos, aplica el cambio y descarga el resultado.</p>
            </article>

            <article className="benefitCard">
              <div className="benefitIcon">✓</div>
              <h3>Gratis y sin registro</h3>
              <p>Usa las herramientas sin crear cuenta ni introducir una tarjeta.</p>
            </article>
          </div>
        </section>

        <section className="comingSoonSection">
          <div className="comingSoonCard">
            <div>
              <span className="sectionLabel">Próximamente</span>
              <h2>Más herramientas gratuitas</h2>
              <p>FlashPDF seguirá creciendo con nuevas funciones útiles.</p>
            </div>

            <div className="comingSoonGrid">
              <div>Comprimir PDF</div>
              <div>Imagen a PDF</div>
              <div>PDF a imagen</div>
              <div>Marca de agua</div>
              <div>Eliminar páginas</div>
              <div>Proteger PDF</div>
            </div>
          </div>
        </section>

        <section className="faqSection" id="preguntas">
          <div className="sectionHeading">
            <span className="sectionLabel">Preguntas frecuentes</span>
            <h2>Lo que necesitas saber</h2>
          </div>

          <div className="faqGrid">
            <details>
              <summary>¿Mis archivos se suben a Internet?</summary>
              <p>No. El proceso se realiza directamente dentro del navegador.</p>
            </details>
            <details>
              <summary>¿Funciona desde el celular?</summary>
              <p>Sí, funciona en navegadores modernos de computadora, tableta y teléfono.</p>
            </details>
            <details>
              <summary>¿Puedo cambiar el orden de los PDF?</summary>
              <p>Sí. En Unir PDF puedes utilizar las flechas antes de descargar.</p>
            </details>
            <details>
              <summary>¿Puedo rotar solo algunas páginas?</summary>
              <p>Sí. Selecciona las páginas y luego el ángulo que deseas aplicar.</p>
            </details>
          </div>
        </section>
      </main>

      <footer>
        <div className="footerContent">
          <a className="brand footerBrand" href="#inicio">
            <span className="brandIcon">F</span>
            <span>Flash<span>PDF</span></span>
          </a>
          <p>Herramientas PDF rápidas, gratuitas y privadas.</p>
          <span>© {new Date().getFullYear()} FlashPDF</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
