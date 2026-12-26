"use client";

import { useState, type FormEvent } from "react";

export function AdminQuestionImportPreview() {
  const [fileName, setFileName] = useState("");
  const [prepared, setPrepared] = useState(false);

  function preparePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (fileName) setPrepared(true);
  }

  return <form className="admin-import-form" onSubmit={preparePreview}><label htmlFor="exam-question-file">Question file</label><input id="exam-question-file" type="file" accept=".csv,.xlsx,.xls" onChange={(event) => { setFileName(event.target.files?.[0]?.name ?? ""); setPrepared(false); }}/><p className="admin-import-format">Accepted preview formats: CSV or Excel workbook. File is only selected locally.</p><button type="submit" disabled={!fileName}>Prepare import preview</button>{prepared && <div className="admin-import-result" role="status"><strong>Local preview ready</strong><p>{fileName} is selected in this browser only. It was not uploaded, parsed, or imported.</p></div>}</form>;
}
