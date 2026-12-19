"""
Retrieval-Augmented Generation for the "Notes Assistant" feature.

- Splits note text into overlapping chunks
- Embeds chunks with a free, local Sentence-Transformers model
- Stores/searches vectors with FAISS (a local, open-source vector DB —
  no external service, no API key)
- Each note gets its own FAISS index file on disk under vector_store/
"""
import os
import pickle
from functools import lru_cache

import numpy as np

VECTOR_STORE_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "vector_store")
os.makedirs(VECTOR_STORE_DIR, exist_ok=True)

EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"  # small, fast, free, open-source


@lru_cache(maxsize=1)
def _get_embedder():
    from sentence_transformers import SentenceTransformer

    return SentenceTransformer(EMBEDDING_MODEL_NAME)


def _chunk_text(text: str, chunk_size: int = 800, overlap: int = 150) -> list[str]:
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start = end - overlap
    return [c.strip() for c in chunks if c.strip()]


def build_index(note_id: str, text: str) -> str:
    """Chunks the note, embeds it, builds a FAISS index, saves it to disk."""
    import faiss

    chunks = _chunk_text(text)
    embedder = _get_embedder()
    embeddings = embedder.encode(chunks, convert_to_numpy=True, normalize_embeddings=True)

    dim = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)  # cosine similarity via normalized inner product
    index.add(embeddings.astype(np.float32))

    index_path = os.path.join(VECTOR_STORE_DIR, f"{note_id}.faiss")
    meta_path = os.path.join(VECTOR_STORE_DIR, f"{note_id}.pkl")

    faiss.write_index(index, index_path)
    with open(meta_path, "wb") as f:
        pickle.dump(chunks, f)

    return index_path


def query_index(note_id: str, question: str, top_k: int = 4) -> list[str]:
    """Returns the most relevant text chunks for a question."""
    import faiss

    index_path = os.path.join(VECTOR_STORE_DIR, f"{note_id}.faiss")
    meta_path = os.path.join(VECTOR_STORE_DIR, f"{note_id}.pkl")

    if not (os.path.exists(index_path) and os.path.exists(meta_path)):
        return []

    index = faiss.read_index(index_path)
    with open(meta_path, "rb") as f:
        chunks = pickle.load(f)

    embedder = _get_embedder()
    query_vec = embedder.encode([question], convert_to_numpy=True, normalize_embeddings=True).astype(np.float32)

    k = min(top_k, len(chunks))
    if k == 0:
        return []

    _, indices = index.search(query_vec, k)
    return [chunks[i] for i in indices[0] if i != -1]
