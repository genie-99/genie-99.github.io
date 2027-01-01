---
title: "What an LLM wiki is"
pubDate: 2026-12-31
tags: [ai]
---

A large language model (LLM) does not know what is in my own documents. An LLM wiki is one way to give it that knowledge. Retrieval-augmented generation (RAG) and graph databases are two others.

The choice matters because each way stores the knowledge differently and uses models at different steps. That affects the cost, the mistakes that can happen, and the questions it answers well.

## Three ways to give an LLM knowledge

| | RAG | Graph database | LLM wiki |
|---|---|---|---|
| What is stored | Pieces of the original documents | Items and the relationships between them | Summary and topic pages with links |
| How it finds information | Searches for pieces related to the question | Follows relationships from one item to another | Reads the index, then opens related pages |
| Good for | Finding facts in many documents | Questions about connections, such as "Which services depend on this one?" | Topics that I study and update over time |
| Weak point | Has to combine the pieces again for each question | Items and relationships must be defined and kept correct | A wrong summary can be reused in later answers |

They can also work together. RAG can use a graph database for its search step, and a large wiki can use RAG-style search to find pages.

## Where the models work

Two kinds of models are common here. An **embedding model** turns text into a list of numbers, so a program can find text with a similar meaning. An **LLM** reads and writes text.

| | When I add a document | When I ask a question |
|---|---|---|
| RAG | An embedding model converts each piece | The same embedding model converts the question, a search finds similar pieces, and an LLM writes the answer |
| Graph database | An LLM can extract items and relationships from text. Data that already has a clear structure can be loaded by code | An LLM can turn the question into a database query, then write an answer from the result |
| LLM wiki | An LLM writes a summary and updates related pages | An LLM reads the related pages and writes the answer |

RAG can also use keyword search, which needs no embedding model.

## How to choose a model for each step

One system does not have to use one model for everything. Each step needs a different ability:

- **Extracting facts from one document**: the model must keep names, numbers, and dates correct.
- **Combining several documents**: the model must notice contradictions and know which information is newer. This is usually harder.
- **Answering a question**: the model must use only the sources it found, and say when they are not enough.
- **Counting or checking exact values**: code is a better choice than a model.

To compare models, I can change the model in one step, keep the rest the same, and ask the same questions. Then I can see which step caused a wrong answer.

Each way also needs rules for how the knowledge is split, stored, and updated. I wrote about them in [Seven rules for a knowledge base](/til/seven-rules-for-a-knowledge-base/).

## What an LLM wiki is

An LLM wiki is a set of linked Markdown pages that an LLM writes and keeps up to date. I choose the sources and ask questions, and the LLM does the summarizing, linking, and updating. Andrej Karpathy described this pattern in a note called [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f).

A wiki is only useful while someone maintains it. Updating links and old summaries takes a lot of time, so people often stop doing it. An LLM can update many pages at once.

### Three layers

| Layer | What it holds | Who changes it |
|---|---|---|
| Raw sources | Original articles, papers, and notes | Me. The LLM only reads them |
| Wiki | Summaries, topic pages, an index, and a log | The LLM |
| Schema | Rules for the wiki, in `CLAUDE.md` or `AGENTS.md` | Me and the LLM together |

My own notes use this pattern. The folder looks like this:

```text
second_brain/
├── CLAUDE.md      # the rules
├── raw/           # original sources
└── wiki/
    ├── index.md   # list of pages
    ├── log.md     # history of changes
    ├── sources/   # one summary per source
    ├── entities/  # people, tools, projects
    └── concepts/  # ideas and methods
```

### Three operations

- **Ingest**: the LLM reads a new source, writes a summary, and updates the related pages, the index, and the log.
- **Query**: the LLM finds the related pages and answers with links to them.
- **Lint**: the LLM checks the wiki for contradictions, old claims, and pages that nothing links to.

### What to be careful about

The LLM can write something wrong, and later answers can repeat it. That is why the original sources must stay unchanged, and why each claim needs a link to its source. In my wiki, the rules also say to keep both claims when two sources disagree, and to mark the contradiction.
