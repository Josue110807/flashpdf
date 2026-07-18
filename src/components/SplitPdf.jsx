import { useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";

function SplitPdf() {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [pdfBytes, setPdfBytes] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [selectedPages, setSelectedPages] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState("");

  const loadPdf = async (selectedFile) => {
    if (!selectedFile) {
      return;
    }

    const isPdf =
      selectedFile.type === "application/pdf" ||
      selectedFile.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setMessage("Selecciona un archivo PDF válido.");
      return;
    }

    try {
      setIsProcessing(true);
      setMessage("");

      const bytes = await selectedFile.arrayBuffer();

      const pdfDocument = await PDFDocument.load(bytes, {
        ignoreEncryption: false,
      });

      const totalPages = pdfDocument.getPageCount();

      const allPages = Array.from(
        { length: totalPages },
        (_, index) => index,
      );

      setFile(selectedFile);
      setPdfBytes(bytes);
      setPageCount(totalPages);
      setSelectedPages(allPages);

      setMessage(
        `PDF cargado correctamente. Contiene ${totalPages} ${
          totalPages === 1 ? "página" : "páginas"
        }.`,
      );
    } catch (error) {
      console.error(error);

      setFile(null);
      setPdfBytes(null);
      setPageCount(0);
      setSelectedPages([]);

      setMessage(
        "No se pudo abrir el PDF. Verifica que no esté dañado ni protegido con contraseña.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileInput = (event) => {
    const selectedFile = event.target.files?.[0];
    loadPdf(selectedFile);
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

    const selectedFile = event.dataTransfer.files?.[0];
    loadPdf(selectedFile);
  };

  const togglePage = (pageIndex) => {
    setSelectedPages((currentPages) => {
      if (currentPages.includes(pageIndex)) {
        return currentPages.filter((page) => page !== pageIndex);
      }

      return [...currentPages, pageIndex].sort((a, b) => a - b);
    });

    setMessage("");
  };

  const selectAllPages = () => {
    const allPages = Array.from(
      { length: pageCount },
      (_, index) => index,
    );

    setSelectedPages(allPages);
    setMessage("");
  };

  const deselectAllPages = () => {
    setSelectedPages([]);
    setMessage("");
  };

  const invertSelection = () => {
    const invertedPages = Array.from(
      { length: pageCount },
      (_, index) => index,
    ).filter((page) => !selectedPages.includes(page));

    setSelectedPages(invertedPages);
    setMessage("");
  };

  const removePdf = () => {
    setFile(null);
    setPdfBytes(null);
    setPageCount(0);
    setSelectedPages([]);
    setMessage("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const downloadSelectedPages = async () => {
    if (!pdfBytes || !file) {
      setMessage("Primero selecciona un archivo PDF.");
      return;
    }

    if (selectedPages.length === 0) {
      setMessage("Selecciona al menos una página.");
      return;
    }

    try {
      setIsProcessing(true);
      setMessage("");

      const originalPdf = await PDFDocument.load(pdfBytes);
      const newPdf = await PDFDocument.create();

      const orderedPages = [...selectedPages].sort((a, b) => a - b);

      const copiedPages = await newPdf.copyPages(
        originalPdf,
        orderedPages,
      );

      copiedPages.forEach((page) => {
        newPdf.addPage(page);
      });

      const resultBytes = await newPdf.save();

      const blob = new Blob([resultBytes], {
        type: "application/pdf",
      });

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      const originalName = file.name.replace(/\.pdf$/i, "");

      link.href = downloadUrl;
      link.download = `${originalName}-paginas-seleccionadas.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(downloadUrl);
      }, 1000);

      setMessage(
        `${selectedPages.length} ${
          selectedPages.length === 1
            ? "página descargada"
            : "páginas descargadas"
        } correctamente.`,
      );
    } catch (error) {
      console.error(error);

      setMessage("No se pudieron extraer las páginas seleccionadas.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="splitTool">
      <div className="toolHeader">
        <div>
          <span className="sectionLabel">FlashPDF Split</span>
          <h2>Dividir o extraer páginas</h2>

          <p>
            Selecciona visualmente las páginas que deseas guardar en un nuevo
            documento PDF.
          </p>
        </div>

        <div className="securityBadge">
          <span>🔐</span>
          Procesamiento local
        </div>
      </div>

      {!file ? (
        <label
          className={`uploadBox ${
            isDragging ? "uploadBoxDragging" : ""
          }`}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="uploadIcon">✂</div>

          <strong>Selecciona o arrastra un PDF</strong>

          <span>
            Después podrás elegir qué páginas deseas guardar en el nuevo
            documento.
          </span>

          <div className="uploadButton">Elegir archivo PDF</div>

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileInput}
          />
        </label>
      ) : (
        <>
          <div className="selectedPdfHeader">
            <div className="selectedPdfInformation">
              <div className="fileIcon">PDF</div>

              <div>
                <strong title={file.name}>{file.name}</strong>

                <span>
                  {(file.size / 1024 / 1024).toFixed(2)} MB · {pageCount}{" "}
                  {pageCount === 1 ? "página" : "páginas"}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="removeButton"
              onClick={removePdf}
              disabled={isProcessing}
            >
              Cambiar PDF
            </button>
          </div>

          <div className="selectionToolbar">
            <div>
              <strong>
                {selectedPages.length} de {pageCount} páginas seleccionadas
              </strong>

              <span>
                Presiona una página para seleccionarla o quitarla.
              </span>
            </div>

            <div className="selectionActions">
              <button
                type="button"
                onClick={selectAllPages}
                disabled={isProcessing}
              >
                Seleccionar todas
              </button>

              <button
                type="button"
                onClick={deselectAllPages}
                disabled={isProcessing}
              >
                Quitar todas
              </button>

              <button
                type="button"
                onClick={invertSelection}
                disabled={isProcessing}
              >
                Invertir
              </button>
            </div>
          </div>

          <div className="pageGrid">
            {Array.from({ length: pageCount }, (_, index) => {
              const isSelected = selectedPages.includes(index);

              return (
                <button
                  type="button"
                  className={`pageTile ${
                    isSelected ? "pageTileSelected" : ""
                  }`}
                  key={index}
                  onClick={() => togglePage(index)}
                  disabled={isProcessing}
                  aria-pressed={isSelected}
                >
                  <span className="pageSheet">
                    <span className="pageLines" />
                    <span className="pageLines shortLine" />
                    <span className="pageLines" />
                    <span className="pageLines shortLine" />
                  </span>

                  <strong>Página {index + 1}</strong>

                  <span className="pageSelectionStatus">
                    {isSelected ? "✓ Seleccionada" : "No seleccionada"}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="mergeButton"
            onClick={downloadSelectedPages}
            disabled={isProcessing || selectedPages.length === 0}
          >
            {isProcessing ? (
              <>
                <span className="spinner" />
                Preparando PDF...
              </>
            ) : (
              <>
                <span>✂</span>
                Descargar páginas seleccionadas
              </>
            )}
          </button>
        </>
      )}

      {message && (
        <p
          className={`message ${
            message.includes("correctamente") ||
            message.includes("cargado correctamente")
              ? "successMessage"
              : "errorMessage"
          }`}
        >
          {message}
        </p>
      )}

      <p className="privacyNote">
        <span>🔒</span>
        El archivo se procesa directamente dentro de tu navegador.
      </p>
    </div>
  );
}

export default SplitPdf;