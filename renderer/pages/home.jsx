"use client";

import { useMemo, useState, useCallback } from "react";

const FIELD_LABELS = {
  statuscode: "Status Code",
  iporigen: "IP Origen",
};

export default function Home() {
  const [rows, setRows] = useState([]);
  const [formatErrors, setFormatErrors] = useState([]);
  const [fileName, setFileName] = useState("");

  const [filters, setFilters] = useState({
    statuscode: "",
    iporigen: "",
  });

  const onPickFile = useCallback(async (archive) => {
    const file = archive.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const text = await file.text();

    const lines = text.replace(/\r\n/g, "\n").split("\n").filter(l => l.trim().length > 0);
    const parsed = [];
    const errs = [];

    const ipV4Regex = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
    const statusregex = /^(1\d{2}|2\d{2}|3\d{2}|4\d{2}|5\d{2})$/;
    const fechaRegex = /^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
    const descripcionRegex = /^"(.*)"$/;

    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      const parts = line.split(";");
      if (parts.length !== 4) {
        errs.push(`Línea ${lineNumber}: formato inválido (se esperaban 4 campos separados por ';').`);
        return;
      }
      // eslint-disable-next-line prefer-const
      let [fecha, statuscode, descripcion, iporigen] = parts.map(p => p.trim());

      // Validaciones
      if (!fechaRegex.test(fecha)) {
        errs.push(`Línea ${lineNumber}: fecha inválida (formato esperado yyyy-mm-dd).`);
        return;
      }
      if (!statusregex.test(statuscode)) {
        errs.push(`Línea ${lineNumber}: statuscode inválido (deben ser códigos HTTP válidos).`);
        return;
      }
      if (!ipV4Regex.test(iporigen)) {
        errs.push(`Línea ${lineNumber}: iporigen inválido (IPv4).`);
        return;
      }
      if (!descripcionRegex.test(descripcion)) {
        errs.push(`Línea ${lineNumber}: descripción inválida (debe empezar y terminar con comillas).`);
        return;
      }
      descripcion = descripcion.replace(/^"|"$/g, "");

      parsed.push({ raw: line, fecha, statuscode, descripcion, iporigen, lineNumber });
    });

    setRows(parsed);
    setFormatErrors(errs);
  }, []);


  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (filters.statuscode && !r.statuscode.includes(filters.statuscode)) return false;
      if (filters.iporigen && !r.iporigen.includes(filters.iporigen)) return false;
      return true;
    });
  }, [rows, filters]);

return (
  <div className="container bg">
    <div className="wrapper frosted-backdrop">
      <header className="header mayor">
        <h1>Filtro Expresiones Regulares (Regex)</h1>
        <p>
          Formato requerido por línea:{" "}
          <code>fecha;statuscode;descripcion;iporigen</code>
        </p>
      </header>

      <main className="main">
        <div className="two-cols">
          {/* Carga de archivo */}
          <section className="section frosted-backdrop-inside">
            <h2>Archivo de carga</h2>
            <div>
              <label className="file-label">
                <input
                  type="file"
                  accept=".txt"
                  onChange={onPickFile}
                  className="file-input"
                />
              </label>
            </div>
            <div className="file-text">
              {fileName ? `Archivo: ${fileName}` : "Selecciona un archivo .txt"}
            </div>
          </section>

          {/* Filtros */}
          <section className="section frosted-backdrop-inside filters">
            <h2>Filtros</h2>
            <div className="two-cols">
              {(
                [
                  ["statuscode", "Ej: 200"],
                  ["iporigen", "Ej: 192.168.120.100"],
                ]
              ).map(([field, placeholder]) => (
                <div key={field} className="filter-group">
                  <label className="filter-label">{FIELD_LABELS[field]}</label>
                  <input
                    value={filters[field]}
                    onChange={(e) =>
                      setFilters((s) => ({ ...s, [field]: e.target.value }))
                    }
                    placeholder={placeholder}
                    className="filter-input"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Resultados */}
        <section className="results frosted-backdrop-inside">
          <div className="results-header">
            <h2>Resultados</h2>
            <div className="results-summary">
              Total leídas: <span>{rows.length}</span> · &nbsp; Coincidencias:{" "}
              <span>{filtered.length}</span>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="results-empty">Sin resultados…</div>
          ) : (
            <div className="results-list">
              <ul className="two-cols">
                {filtered.map((r) => (
                  <li
                    key={`${r.lineNumber}-${r.raw}`}
                    className="result-item"
                  >
                    <div className="line">Línea {r.lineNumber}</div>
                    <div className="raw">{r.raw}</div>
                    <div className="details">
                      Fecha: <span>{r.fecha}</span> · Status:{" "}
                      <span>{r.statuscode}</span> · Ip:{" "}
                      <span>{r.iporigen}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">Isabella Collante Mendez :)</footer>
    </div>
  </div>
);

}
