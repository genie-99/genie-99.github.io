---
title: "Seven rules for a knowledge base"
pubDate: 2027-01-01
tags: [ai]
---

Before I build a knowledge base for a large language model (LLM), I need rules for how the knowledge is split, stored, connected, updated, and found.

They matter because the LLM can only answer well if it gets the right information. The rules apply to retrieval-augmented generation (RAG), graph databases, and LLM wikis, which I compared in [What an LLM wiki is](/til/what-an-llm-wiki-is/). Not every system needs all seven. For example, a small wiki can work without embeddings.

| Rule | Question it answers |
|---|---|
| 1. Chunking | How do I split the data? |
| 2. Metadata | What extra information do I store with it? |
| 3. Embedding | What do I turn into vectors? |
| 4. Knowledge structure | How do I organize the knowledge? |
| 5. Relationship | How do I connect it? |
| 6. Lifecycle | How do I keep it up to date? |
| 7. Retrieval | How do I choose what the LLM reads? |

## 1. Chunking rule

A chunk is one piece of a document that can be found by itself. Documents can be split by a fixed size, by headings, by changes in topic, or by function for code.

The main rule is that a chunk must keep its meaning when it is read alone. For example, these two sentences should stay together:

```text
You can get a refund within 14 days.
However, used products cannot be refunded.
```

If they are split, a search can find only the first one, and the answer will be wrong for used products.

## 2. Metadata rule

If I store only vectors, the data is hard to manage later. I can't tell where a chunk came from, whether it is still correct, or who is allowed to read it. So each chunk also needs information like this:

```json
{
  "chunk_id": "chunk-001",
  "document_id": "doc-123",
  "source_url": "https://example.com/refund",
  "version": 3,
  "status": "approved",
  "updated_at": "2026-03-01",
  "access_level": "internal"
}
```

With it, I can search only approved documents, show the source, and process only the documents that changed.

## 3. Embedding rule

An **embedding** is a list of numbers (a vector) that represents the meaning of a text. A program can use it to find text with a similar meaning.

The same sentence is easier to find when its context is included in the embedding:

```text
Text only:     You can apply within 14 days.
With context:  [Customer service > Payment > Refund policy] You can apply within 14 days.
```

I also need to record which embedding model I used. Vectors from different models can't be compared, so changing the model means embedding all the data again.

## 4. Knowledge structure rule

This rule matters most for an LLM wiki. It decides the page types, such as concepts, decisions, and guides, and the sections each page must have, such as a summary, exceptions, and sources. With fixed types and sections, the LLM writes pages in the same form each time.

## 5. Relationship rule

A plain link only says that two pages are related. A named relationship also says how:

| Relationship | Meaning |
|---|---|
| `PART_OF` | A is a part of B |
| `DEPENDS_ON` | A needs B to work |
| `CAUSED_BY` | A happened because of B |
| `SUPERSEDES` | A replaces B |
| `CONTRADICTS` | A and B disagree |
| `DERIVED_FROM` | A was made from B |

Defining the types of items and relationships is called **ontology** design. It matters most for a graph database, but a wiki can use it too.

## 6. Lifecycle rule

| What happens | What to do |
|---|---|
| A document is added | Compare it with the existing knowledge, then create or merge |
| A document changes | Embed the changed chunks again and review the related pages |
| A document is deleted | Delete or rebuild everything made from it |
| Two sources disagree | Mark the conflict and ask for a review |
| Knowledge gets old | Check whether it is still correct |

Text written by an LLM must also be kept separate from the original sources. Otherwise, the LLM can later use its own mistake as evidence.

## 7. Retrieval rule

This rule decides which information reaches the LLM. One possible order is:

1. Filter by access level and metadata.
2. Search by keyword and by vector.
3. Add related pages or the larger section around a chunk.
4. Sort the results again by how well they match the question (**reranking**).
5. Remove duplicates and outdated information.
6. Answer with sources, or say that there is not enough evidence.

The best chunk size and number of results depend on the data. I should test them with real questions instead of copying numbers from an example.
