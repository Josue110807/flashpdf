import { useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import ToolHeader from "./ToolHeader.jsx";
import StatusMessage from "./StatusMessage.jsx";
import PrivacyNote from "./PrivacyNote.jsx";

const ROTATIONS = [90, 180, 270];

function RotatePdf() {
  const [file, setFile] = useState(null);
  const [pdfBytes, setPdfBytes] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [selectedPages, setSelectedPages] = useState([]);
  const [angle, setAngle] = useState(90);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const loadPdf = async (selectedFile) => {
    if (!selectedFile) return;
    const isPdf = selectedFile.type === "application/pdf" || selectedFile.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setMessage("Selecciona un archivo PDF válido.");
      setSuccess(false);
      return;
    }

    try {
      setIsProcessing(true);
      const bytes = await selectedFile.arrayBuffer();
      const document = await PDFDocument.load(bytes);
      const count = document.getPageCount();
      setFile(selectedFile);
      setPdfBytes(bytes);
      setPageCount(count);
      setSelectedPages(Array.from({ length: count }, (_, index) => index));
      setMessage(`PDF cargado correctamente. Contiene ${count} ${count === 1 ? "página" : "páginas"}.`);
      setSuccess(true);
    } catch (error) {
      console.error(error);
      reset();
      setMessage("No se pudo abrir el PDF. Verifica que no esté dañado o protegido.");
      setSuccess(false);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPdfBytes(null);
    setPageCount(0);
    setSelectedPages([]);
    setAngle(90);
    setMessage("");
  };

  const togglePage = (pageIndex) => {
    setSelectedPages((current) => current.includes(pageIndex)
      ? current.filter((page) => page !== pageIndex)
      : [...current, pageIndex].sort((a, b) => a - b));
    setMessage("");
  };

  const rotatePdf = async () => {
    if (!pdfBytes || selectedPages.length === 0) {
      setMessage("Selecciona al menos una página para rotar.");
      setSuccess(false);
      return;
    }

    try {
      setIsProcessing(true);
      const document = await PDFDocument.load(pdfBytes);
      const pages = document.getPages();

      selectedPages.forEach((pageIndex) => {
        const current = pages[pageIndex].getRotation().angle;
        pages[pageIndex].setRotation(degrees(normalizeAngle(current + angle)));
      });

      downloadPdf(await document.save(), `${file.name.replace(/\.pdf$/i, "")}-rotado-${angle}.pdf`);
      setMessage(`${selectedPages.length} ${selectedPages.length === 1 ? "página rotada" : "páginas rotadas"} correctamente.`);
      setSuccess(true);
    } catch (error) {
      console.error(error);
      setMessage("No se pudo rotar el documento.");
      setSuccess(false);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <ToolHeader
        label="FlashPDF Rotate"
        title="Rotar páginas PDF"
        description="Selecciona las páginas, elige el ángulo y descarga el documento modificado."
      />

      {!file ? (
        <label
          className={`uploadBox ${isDragging ? "uploadBoxDragging" : ""}`}
          onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
          onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
          onDragLeave={(event) => { event.preventDefault(); setIsDragging(false); }}
          onDrop={(event) => { event.preventDefault(); setIsDragging(false); loadPdf(event.dataTransfer.files?.[0]); }}
        >
          <div className="uploadIcon">↻</div>
          <strong>Selecciona o arrastra un PDF</strong>
          <span>Podrás rotar todas las páginas o solamente las que elijas.</span>
          <div className="uploadButton">Elegir archivo PDF</div>
          <input type="file" accept="application/pdf,.pdf" onChange={(event) => { loadPdf(event.target.files?.[0]); event.target.value = ""; }} />
        </label>
      ) : (
        <>
          <div className="selectedPdfHeader">
            <div className="selectedPdfInformation">
              <div className="fileIcon">PDF</div>
              <div><strong title={file.name}>{file.name}</strong><span>{(file.size / 1024 / 1024).toFixed(2)} MB · {pageCount} {pageCount === 1 ? "página" : "páginas"}</span></div>
            </div>
            <button className="removeButton" type="button" onClick={reset} disabled={isProcessing}>Cambiar PDF</button>
          </div>

          <div className="rotationControls">
            <div><strong>Ángulo de rotación</strong><span>La rotación se sumará a la orientación actual de cada página.</span></div>
            <div className="rotationButtons">
              {ROTATIONS.map((rotation) => (
                <button key={rotation} type="button" className={angle === rotation ? "rotationButton activeRotationButton" : "rotationButton"} onClick={() => setAngle(rotation)} disabled={isProcessing}>
                  ↻ {rotation}°
                </button>
              ))}
            </div>
          </div>

          <div className="selectionToolbar">
            <div><strong>{selectedPages.length} de {pageCount} páginas seleccionadas</strong><span>Selecciona solo las páginas que deseas rotar.</span></div>
            <div className="selectionActions">
              <button type="button" onClick={() => setSelectedPages(Array.from({ length: pageCount }, (_, index) => index))} disabled={isProcessing}>Todas</button>
              <button type="button" onClick={() => setSelectedPages([])} disabled={isProcessing}>Ninguna</button>
              <button type="button" onClick={() => setSelectedPages(Array.from({ length: pageCount }, (_, index) => index).filter((page) => !selectedPages.includes(page)))} disabled={isProcessing}>Invertir</button>
            </div>
          </div>

          <div className="pageGrid">
            {Array.from({ length: pageCount }, (_, index) => {
              const selected = selectedPages.includes(index);
              return (
                <button key={index} type="button" className={`pageTile ${selected ? "pageTileSelected" : ""}`} onClick={() => togglePage(index)} disabled={isProcessing} aria-pressed={selected}>
                  <span className="pageSheet rotatePreview" style={{ transform: selected ? `rotate(${angle}deg)` : "none" }}>
                    <span className="pageLines" /><span className="pageLines shortLine" /><span className="pageLines" /><span className="pageLines shortLine" />
                  </span>
                  <strong>Página {index + 1}</strong>
                  <span className="pageSelectionStatus">{selected ? `↻ ${angle}°` : "Sin cambios"}</span>
                </button>
              );
            })}
          </div>

          <button className="primaryButton" type="button" onClick={rotatePdf} disabled={isProcessing || selectedPages.length === 0}>
            {isProcessing ? <><span className="spinner" />Rotando PDF...</> : <><span>↻</span>Rotar y descargar PDF</>}
          </button>
        </>
      )}

      <StatusMessage message={message} success={success} />
      <PrivacyNote />
    </>
  );
}

function normalizeAngle(angle) {
  return ((angle % 360) + 360) % 360;
}

function downloadPdf(bytes, filename) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default RotatePdf;
