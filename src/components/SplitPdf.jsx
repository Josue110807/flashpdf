import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import ToolHeader from "./ToolHeader.jsx";
import StatusMessage from "./StatusMessage.jsx";
import PrivacyNote from "./PrivacyNote.jsx";

function SplitPdf() {
  const [file, setFile] = useState(null);
  const [pdfBytes, setPdfBytes] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [selectedPages, setSelectedPages] = useState([]);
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

  const togglePage = (pageIndex) => {
    setSelectedPages((current) => current.includes(pageIndex)
      ? current.filter((page) => page !== pageIndex)
      : [...current, pageIndex].sort((a, b) => a - b));
    setMessage("");
  };

  const downloadSelected = async () => {
    if (!pdfBytes || selectedPages.length === 0) {
      setMessage("Selecciona al menos una página.");
      setSuccess(false);
      return;
    }

    try {
      setIsProcessing(true);
      const source = await PDFDocument.load(pdfBytes);
      const output = await PDFDocument.create();
      const pages = await output.copyPages(source, [...selectedPages].sort((a, b) => a - b));
      pages.forEach((page) => output.addPage(page));
      downloadPdf(await output.save(), `${file.name.replace(/\.pdf$/i, "")}-paginas-seleccionadas.pdf`);
      setMessage(`${selectedPages.length} ${selectedPages.length === 1 ? "página descargada" : "páginas descargadas"} correctamente.`);
      setSuccess(true);
    } catch (error) {
      console.error(error);
      setMessage("No se pudieron extraer las páginas seleccionadas.");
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
    setMessage("");
  };

  return (
    <>
      <ToolHeader
        label="FlashPDF Split"
        title="Dividir o extraer páginas"
        description="Selecciona visualmente las páginas que deseas guardar en un nuevo PDF."
      />

      {!file ? (
        <label
          className={`uploadBox ${isDragging ? "uploadBoxDragging" : ""}`}
          onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
          onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
          onDragLeave={(event) => { event.preventDefault(); setIsDragging(false); }}
          onDrop={(event) => { event.preventDefault(); setIsDragging(false); loadPdf(event.dataTransfer.files?.[0]); }}
        >
          <div className="uploadIcon">✂</div>
          <strong>Selecciona o arrastra un PDF</strong>
          <span>Después podrás elegir las páginas que deseas conservar.</span>
          <div className="uploadButton">Elegir archivo PDF</div>
          <input type="file" accept="application/pdf,.pdf" onChange={(event) => { loadPdf(event.target.files?.[0]); event.target.value = ""; }} />
        </label>
      ) : (
        <>
          <FileSummary file={file} pageCount={pageCount} onReset={reset} disabled={isProcessing} />
          <SelectionToolbar
            pageCount={pageCount}
            selectedCount={selectedPages.length}
            onAll={() => setSelectedPages(Array.from({ length: pageCount }, (_, index) => index))}
            onNone={() => setSelectedPages([])}
            onInvert={() => setSelectedPages(Array.from({ length: pageCount }, (_, index) => index).filter((page) => !selectedPages.includes(page)))}
            disabled={isProcessing}
          />
          <PageGrid pageCount={pageCount} selectedPages={selectedPages} onToggle={togglePage} disabled={isProcessing} />
          <button className="primaryButton" type="button" onClick={downloadSelected} disabled={isProcessing || selectedPages.length === 0}>
            {isProcessing ? <><span className="spinner" />Preparando PDF...</> : <><span>✂</span>Descargar páginas seleccionadas</>}
          </button>
        </>
      )}

      <StatusMessage message={message} success={success} />
      <PrivacyNote />
    </>
  );
}

function FileSummary({ file, pageCount, onReset, disabled }) {
  return (
    <div className="selectedPdfHeader">
      <div className="selectedPdfInformation">
        <div className="fileIcon">PDF</div>
        <div><strong title={file.name}>{file.name}</strong><span>{(file.size / 1024 / 1024).toFixed(2)} MB · {pageCount} {pageCount === 1 ? "página" : "páginas"}</span></div>
      </div>
      <button className="removeButton" type="button" onClick={onReset} disabled={disabled}>Cambiar PDF</button>
    </div>
  );
}

function SelectionToolbar({ pageCount, selectedCount, onAll, onNone, onInvert, disabled }) {
  return (
    <div className="selectionToolbar">
      <div><strong>{selectedCount} de {pageCount} páginas seleccionadas</strong><span>Presiona una página para seleccionarla o quitarla.</span></div>
      <div className="selectionActions">
        <button type="button" onClick={onAll} disabled={disabled}>Todas</button>
        <button type="button" onClick={onNone} disabled={disabled}>Ninguna</button>
        <button type="button" onClick={onInvert} disabled={disabled}>Invertir</button>
      </div>
    </div>
  );
}

function PageGrid({ pageCount, selectedPages, onToggle, disabled }) {
  return (
    <div className="pageGrid">
      {Array.from({ length: pageCount }, (_, index) => {
        const selected = selectedPages.includes(index);
        return (
          <button key={index} type="button" className={`pageTile ${selected ? "pageTileSelected" : ""}`} onClick={() => onToggle(index)} disabled={disabled} aria-pressed={selected}>
            <span className="pageSheet"><span className="pageLines" /><span className="pageLines shortLine" /><span className="pageLines" /><span className="pageLines shortLine" /></span>
            <strong>Página {index + 1}</strong>
            <span className="pageSelectionStatus">{selected ? "✓ Seleccionada" : "No seleccionada"}</span>
          </button>
        );
      })}
    </div>
  );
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

export default SplitPdf;
