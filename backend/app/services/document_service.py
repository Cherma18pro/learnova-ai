"""
Extracts plain text from uploaded PDF / DOCX files so it can be
summarized and indexed for RAG.
"""
import io
from fastapi import HTTPException

SUPPORTED_TYPES = {".pdf", ".docx", ".txt"}


def extract_text(filename: str, file_bytes: bytes) -> str:
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if ext not in SUPPORTED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Please upload a PDF, DOCX, or TXT file.",
        )

    try:
        if ext == ".pdf":
            return _extract_pdf(file_bytes)
        if ext == ".docx":
            return _extract_docx(file_bytes)
        return file_bytes.decode("utf-8", errors="ignore")
    except HTTPException:
        raise
    except Exception as exc:  # noqa: BLE001
        # PRD edge case: unsupported/corrupt uploads should not crash the app
        raise HTTPException(status_code=400, detail=f"Could not read file: {exc}") from exc


def _extract_pdf(file_bytes: bytes) -> str:
    from PyPDF2 import PdfReader

    reader = PdfReader(io.BytesIO(file_bytes))
    text = "\n".join(page.extract_text() or "" for page in reader.pages)
    if not text.strip():
        raise HTTPException(status_code=400, detail="No extractable text found in PDF (it may be scanned images).")
    return text


def _extract_docx(file_bytes: bytes) -> str:
    import docx

    document = docx.Document(io.BytesIO(file_bytes))
    text = "\n".join(p.text for p in document.paragraphs)
    if not text.strip():
        raise HTTPException(status_code=400, detail="No extractable text found in the document.")
    return text
