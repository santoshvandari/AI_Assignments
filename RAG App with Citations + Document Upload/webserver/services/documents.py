from database import vector_store


def list_documents():
    docs_by_name = {}
    id_to_docstore_id = vector_store.index_to_docstore_id
    store = vector_store.docstore._dict

    for docstore_id in id_to_docstore_id.values():
        doc = store.get(docstore_id)
        if not doc:
            continue

        doc_name = doc.metadata.get("doc_name", "unknown")
        if doc_name not in docs_by_name:
            docs_by_name[doc_name] = {"doc_name": doc_name, "chunks": 0}
        docs_by_name[doc_name]["chunks"] += 1

    return sorted(docs_by_name.values(), key=lambda item: item["doc_name"].lower())


def delete_document(doc_name: str):
    id_to_docstore_id = vector_store.index_to_docstore_id
    store = vector_store.docstore._dict

    delete_ids = []
    for docstore_id in id_to_docstore_id.values():
        doc = store.get(docstore_id)
        if doc and doc.metadata.get("doc_name") == doc_name:
            delete_ids.append(docstore_id)

    if not delete_ids:
        return 0

    vector_store.delete(delete_ids)
    return len(delete_ids)
