import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import SplitPdf from "./components/SplitPdf";
import "./App.css";

function App() {
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTool, setActiveTool] = useState("merge");

  const addFiles = (selectedFiles) => {
    const newPdfFiles = Array.from(selectedFiles).filter(
      (file) =>
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf"),
    );

    if (newPdfFiles.length === 0) {
      setMessage("Selecciona archivos PDF válidos.");
      return;
    }

    setFiles((currentFiles) => [...currentFiles, ...newPdfFiles]);
    setMessage("");
  };

  const handleFiles = (event) => {
    addFiles(event.target.files);
    event.target.value = "";
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    addFiles(event.dataTransfer.files);
  };

  const removeFile = (indexToRemove) => {
    setFiles((currentFiles) =>
      currentFiles.filter((_, index) => index !== indexToRemove),
    );
    setMessage("");
  };

  const moveFileUp = (index) => {
    if (index === 0) {
      return;
    }

    setFiles((currentFiles) => {
      const updatedFiles = [...currentFiles];

      [updatedFiles[index - 1], updatedFiles[index]] = [
        updatedFiles[index],
        updatedFiles[index - 1],
      ];

      return updatedFiles;
    });
  };

  const moveFileDown = (index) => {
    setFiles((currentFiles) => {
      if (index === currentFiles.length - 1) {
        return currentFiles;
      }

      const updatedFiles = [...currentFiles];

      [updatedFiles[index], updatedFiles[index + 1]] = [
        updatedFiles[index + 1],
        updatedFiles[index],
      ];

      return updatedFiles;
    });
  };

  const clearFiles = () => {
    setFiles([]);
    setMessage("");
  };

  const mergePdfs = async () => {
    if (files.length < 2) {
      setMessage("Selecciona al menos dos archivos PDF.");
      return;
    }

    try {
      setIsProcessing(true);
      setMessage("");

      const mergedPdf = await PDFDocument.create();

      for (const file of files) {
        const fileBytes = await file.arrayBuffer();

        const pdf = await PDFDocument.load(fileBytes, {
          ignoreEncryption: false,
        });

        const copiedPages = await mergedPdf.copyPages(
          pdf,
          pdf.getPageIndices(),
        );

        copiedPages.forEach((page) => {
          mergedPdf.addPage(page);
        });
      }

      const mergedPdfBytes = await mergedPdf.save();

      const blob = new Blob([mergedPdfBytes], {
        type: "application/pdf",
      });

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = `flashpdf-unido-${Date.now()}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(downloadUrl);
      }, 1000);

      setMessage("Tu PDF fue unido y descargado correctamente.");
    } catch (error) {
      console.error(error);

      setMessage(
        "No se pudieron unir los archivos. Revisa que los PDF no estén dañados ni protegidos con contraseña.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="app">
      <header className="navbar">
        <div className="navbarContent">
          <a className="brand" href="#inicio">
            <span className="brandIcon">F</span>

            <span>
              Flash<span>PDF</span>
            </span>
          </a>

          <nav className="navigation">
            <a href="#herramienta">Herramientas</a>
            <a href="#funciones">Funciones</a>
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
              Une o divide documentos PDF directamente desde tu navegador. No
              necesitas crear una cuenta ni subir tus archivos a un servidor.
            </p>

            <div className="featureChips">
              <div className="featureChip">
                <span>🔒</span>
                100% privado
              </div>

              <div className="featureChip">
                <span>⚡</span>
                Procesamiento rápido
              </div>

              <div className="featureChip">
                <span>✓</span>
                Sin registro
              </div>
            </div>
          </div>
        </section>

        <section className="toolSection" id="herramienta">
          <div className="toolCard">
            <div className="toolTabs">
              <button
                type="button"
                className={
                  activeTool === "merge"
                    ? "toolTab activeToolTab"
                    : "toolTab"
                }
                onClick={() => setActiveTool("merge")}
              >
                <span>＋</span>
                Unir PDF
              </button>

              <button
                type="button"
                className={
                  activeTool === "split"
                    ? "toolTab activeToolTab"
                    : "toolTab"
                }
                onClick={() => setActiveTool("split")}
              >
                <span>✂</span>
                Dividir PDF
              </button>
            </div>

            {activeTool === "merge" ? (
              <>
                <div className="toolHeader">
                  <div>
                    <span className="sectionLabel">FlashPDF Merge</span>
                    <h2>Combinar archivos PDF</h2>

                    <p>
                      Agrega tus documentos y ordénalos antes de crear el PDF
                      final.
                    </p>
                  </div>

                  <div className="securityBadge">
                    <span>🔐</span>
                    Procesamiento local
                  </div>
                </div>

                <label
                  className={`uploadBox ${
                    isDragging ? "uploadBoxDragging" : ""
                  }`}
                  onDragOver={handleDragOver}
                  onDragEnter={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <div className="uploadIcon">＋</div>

                  <strong>Selecciona o arrastra tus PDF</strong>

                  <span>
                    Puedes agregar varios archivos. El orden mostrado será el
                    orden del documento final.
                  </span>

                  <div className="uploadButton">Elegir archivos PDF</div>

                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    multiple
                    onChange={handleFiles}
                  />
                </label>

                {files.length > 0 && (
                  <div className="fileSection">
                    <div className="fileSectionHeader">
                      <div>
                        <h3>Archivos seleccionados</h3>
                        <p>Usa las flechas para cambiar el orden.</p>
                      </div>

                      <button
                        className="clearButton"
                        type="button"
                        onClick={clearFiles}
                        disabled={isProcessing}
                      >
                        Limpiar todo
                      </button>
                    </div>

                    <div className="fileList">
                      {files.map((file, index) => (
                        <article
                          className="fileItem"
                          key={`${file.name}-${file.size}-${index}`}
                        >
                          <div className="filePosition">{index + 1}</div>

                          <div className="fileIcon">PDF</div>

                          <div className="fileInformation">
                            <strong title={file.name}>{file.name}</strong>

                            <span>
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </span>
                          </div>

                          <div className="fileActions">
                            <button
                              type="button"
                              className="orderButton"
                              onClick={() => moveFileUp(index)}
                              disabled={index === 0 || isProcessing}
                              aria-label="Subir archivo"
                              title="Subir"
                            >
                              ↑
                            </button>

                            <button
                              type="button"
                              className="orderButton"
                              onClick={() => moveFileDown(index)}
                              disabled={
                                index === files.length - 1 || isProcessing
                              }
                              aria-label="Bajar archivo"
                              title="Bajar"
                            >
                              ↓
                            </button>

                            <button
                              type="button"
                              className="removeButton"
                              onClick={() => removeFile(index)}
                              disabled={isProcessing}
                            >
                              Eliminar
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  className="mergeButton"
                  type="button"
                  onClick={mergePdfs}
                  disabled={isProcessing || files.length < 2}
                >
                  {isProcessing ? (
                    <>
                      <span className="spinner" />
                      Uniendo archivos...
                    </>
                  ) : (
                    <>
                      <span>⚡</span>
                      Unir y descargar PDF
                    </>
                  )}
                </button>

                {message && (
                  <p
                    className={`message ${
                      message.includes("correctamente")
                        ? "successMessage"
                        : "errorMessage"
                    }`}
                  >
                    {message}
                  </p>
                )}

                <p className="privacyNote">
                  <span>🔒</span>
                  Tus documentos se procesan dentro de tu navegador y no se
                  guardan en nuestros servidores.
                </p>
              </>
            ) : (
              <SplitPdf />
            )}
          </div>
        </section>

        <section className="benefitsSection" id="funciones">
          <div className="sectionHeading">
            <span className="sectionLabel">¿Por qué FlashPDF?</span>
            <h2>Una herramienta simple que respeta tus archivos</h2>
            <p>
              Sin formularios innecesarios, sin cuentas y sin tiempos de
              espera.
            </p>
          </div>

          <div className="benefitGrid">
            <article className="benefitCard">
              <div className="benefitIcon">🔒</div>
              <h3>Completamente privado</h3>
              <p>
                Los archivos nunca salen de tu dispositivo durante el proceso.
              </p>
            </article>

            <article className="benefitCard">
              <div className="benefitIcon">⚡</div>
              <h3>Rápido y sencillo</h3>
              <p>
                Selecciona, procesa y descarga tus archivos en pocos segundos.
              </p>
            </article>

            <article className="benefitCard">
              <div className="benefitIcon">✓</div>
              <h3>Gratis y sin registro</h3>
              <p>
                Puedes utilizar las herramientas sin crear una cuenta ni pagar.
              </p>
            </article>
          </div>
        </section>

        <section className="comingSoonSection">
          <div className="comingSoonCard">
            <div>
              <span className="sectionLabel">Próximamente</span>
              <h2>Más herramientas para trabajar con PDF</h2>
              <p>
                FlashPDF seguirá creciendo con nuevas funciones gratuitas.
              </p>
            </div>

            <div className="comingSoonGrid">
              <div>Comprimir PDF</div>
              <div>Rotar PDF</div>
              <div>PDF a imagen</div>
              <div>Imagen a PDF</div>
              <div>Agregar marca de agua</div>
              <div>Eliminar páginas</div>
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
              <p>
                No. El proceso se realiza directamente en tu navegador y los
                archivos no se almacenan en un servidor.
              </p>
            </details>

            <details>
              <summary>¿Cuántos PDF puedo combinar?</summary>
              <p>
                Puedes combinar varios archivos, aunque el límite dependerá de
                la memoria de tu dispositivo y del tamaño de los documentos.
              </p>
            </details>

            <details>
              <summary>¿Puedo extraer páginas específicas?</summary>
              <p>
                Sí. En la herramienta Dividir PDF puedes seleccionar las páginas
                que deseas conservar y descargarlas en un documento nuevo.
              </p>
            </details>

            <details>
              <summary>¿Funciona desde el celular?</summary>
              <p>
                Sí. Puedes utilizar FlashPDF desde navegadores modernos en
                computadora, tableta o teléfono.
              </p>
            </details>
          </div>
        </section>
      </main>

      <footer>
        <div className="footerContent">
          <a className="brand footerBrand" href="#inicio">
            <span className="brandIcon">F</span>

            <span>
              Flash<span>PDF</span>
            </span>
          </a>

          <p>Herramientas PDF rápidas, gratuitas y privadas.</p>

          <span>© {new Date().getFullYear()} FlashPDF</span>
        </div>
      </footer>
    </div>
  );
}

export default App;