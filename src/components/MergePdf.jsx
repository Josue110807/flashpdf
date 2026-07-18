import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import ToolHeader from "./ToolHeader.jsx";
import StatusMessage from "./StatusMessage.jsx";
import PrivacyNote from "./PrivacyNote.jsx";

function MergePdf() {
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const addFiles = (selectedFiles) => {
    const pdfFiles = Array.from(selectedFiles).filter(
      (file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"),
    );

    if (pdfFiles.length === 0) {
      setMessage("Selecciona archivos PDF válidos.");
      setSuccess(false);
      return;
    }

    setFiles((current) => [...current, ...pdfFiles]);
    setMessage("");
  };

  const handleInput = (event) => {
    addFiles(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    addFiles(event.dataTransfer.files);
  };

  const removeFile = (index) => {
    setFiles((current) => current.filter((_, currentIndex) => currentIndex !== index));
    setMessage("");
  };

  const move = (index, direction) => {
    setFiles((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const copy = [...current];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const mergePdfs = async () => {
    if (files.length < 2) {
      setMessage("Selecciona al menos dos archivos PDF.");
      setSuccess(false);
      return;
    }

    try {
      setIsProcessing(true);
      setMessage("");
      const output = await PDFDocument.create();

      for (const file of files) {
        const source = await PDFDocument.load(await file.arrayBuffer());
        const pages = await output.copyPages(source, source.getPageIndices());
        pages.forEach((page) => output.addPage(page));
      }

      downloadPdf(await output.save(), `flashpdf-unido-${Date.now()}.pdf`);
      setMessage("Tu PDF fue unido y descargado correctamente.");
      setSuccess(true);
    } catch (error) {
      console.error(error);
      setMessage("No se pudieron unir los archivos. Revisa que no estén dañados o protegidos.");
      setSuccess(false);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <ToolHeader
        label="FlashPDF Merge"
        title="Combinar archivos PDF"
        description="Agrega tus documentos y ordénalos antes de crear el PDF final."
      />

      <label
        className={`uploadBox ${isDragging ? "uploadBoxDragging" : ""}`}
        onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
        onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
        onDragLeave={(event) => { event.preventDefault(); setIsDragging(false); }}
        onDrop={handleDrop}
      >
        <div className="uploadIcon">＋</div>
        <strong>Selecciona o arrastra tus PDF</strong>
        <span>El orden de la lista será el orden del documento final.</span>
        <div className="uploadButton">Elegir archivos PDF</div>
        <input type="file" accept="application/pdf,.pdf" multiple onChange={handleInput} />
      </label>

      {files.length > 0 && (
        <div className="fileSection">
          <div className="fileSectionHeader">
            <div><h3>Archivos seleccionados</h3><p>Usa las flechas para cambiar el orden.</p></div>
            <button className="clearButton" type="button" onClick={() => setFiles([])} disabled={isProcessing}>Limpiar todo</button>
          </div>

          <div className="fileList">
            {files.map((file, index) => (
              <article className="fileItem" key={`${file.name}-${file.size}-${index}`}>
                <div className="filePosition">{index + 1}</div>
                <div className="fileIcon">PDF</div>
                <div className="fileInformation">
                  <strong title={file.name}>{file.name}</strong>
                  <span>{formatSize(file.size)}</span>
                </div>
                <div className="fileActions">
                  <button className="orderButton" type="button" onClick={() => move(index, -1)} disabled={index === 0 || isProcessing} aria-label="Subir">↑</button>
                  <button className="orderButton" type="button" onClick={() => move(index, 1)} disabled={index === files.length - 1 || isProcessing} aria-label="Bajar">↓</button>
                  <button className="removeButton" type="button" onClick={() => removeFile(index)} disabled={isProcessing}>Eliminar</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <button className="primaryButton" type="button" onClick={mergePdfs} disabled={isProcessing || files.length < 2}>
        {isProcessing ? <><span className="spinner" />Uniendo archivos...</> : <><span>⚡</span>Unir y descargar PDF</>}
      </button>

      <StatusMessage message={message} success={success} />
      <PrivacyNote />
    </>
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

function formatSize(size) {
  return `${(size / 1024 / 1024).toFixed(2)} MB`;
}

export default MergePdf;
