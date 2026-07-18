function StatusMessage({ message, success = false }) {
  if (!message) return null;

  return (
    <p className={`message ${success ? "successMessage" : "errorMessage"}`}>
      {message}
    </p>
  );
}

export default StatusMessage;
