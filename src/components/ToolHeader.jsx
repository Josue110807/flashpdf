function ToolHeader({ label, title, description }) {
  return (
    <div className="toolHeader">
      <div>
        <span className="sectionLabel">{label}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="securityBadge"><span>🔐</span>Procesamiento local</div>
    </div>
  );
}

export default ToolHeader;
