---
title: "I attended the AutoRAG Agent conference"
description: "Four talks at the AutoRAG Agent conference all said RAG is not dead, and all four brought up grep."
pubDate: 2026-12-15
tags: [ai]
heroImage: ../../assets/blog/i-attend-to-ai-auto-rag-conference/IMG_9243.jpg
heroAlt: "The title slide of the AutoRAG Agent Open-source Conference 2026, with the host logos at the bottom"
---

**tl;dr:** On December 14, 2026, I attended the AutoRAG Agent Open-source Conference 2026. I listened to four talks, and together they answered one question: is RAG dead? Their answer was no. RAG did not die. It moved.

RAG means retrieval-augmented generation: an AI model first searches documents, then answers with what it found. People say that RAG is important. I went to see how teams design its internal structure and where they use it in practice.

What I heard felt close to grep, the command-line tool that finds exact text in files. In fact, grep came up in all four talks.

## The conference

The full name was the AutoRAG Agent Open-source Conference 2026. It took place at the Textile Center in Seoul, from 13:00 to 18:00. Markr and Braincrew hosted it. The partners were nomadamas, Upstage, and Sionic AI. The Ministry of Science and ICT and the National IT Industry Promotion Agency (NIPA) sponsored it.

The program had ten speakers. This post covers the four talks I heard, from about 13:10 to 14:15.

![The official poster: AutoRAG Agent Open-source Conference 2026, December 14, 13:00 to 18:00](../../assets/blog/i-attend-to-ai-auto-rag-conference/event-poster.jpg)

*The official poster, from the [event page on Luma](https://luma.com/1j9tw0oj).*

Here is my attendee badge:

![My attendee badge on a black AutoRAG lanyard](../../assets/blog/i-attend-to-ai-auto-rag-conference/lanyard.jpg)

## A librarian for my computer

The first talk was by Dongkyu Kim, who leads the AutoRAG development team at Markr. His title said that your computer now needs a librarian too.

![Speaker card: Dongkyu Kim, "AutoRAG Agent: your computer now needs a librarian too", 13:10 to 13:30](../../assets/blog/i-attend-to-ai-auto-rag-conference/speaker-dongkyu-kim.jpg)

*The speaker card, from the [conference post on K-DEVCON](https://k-devcon.com/channel/6/post/837).*

He started with a problem. AI tools like Claude Code, ChatGPT, and NotebookLM are quite accurate, but slow. File search tools like Finder are fast, but they often find the wrong files. AutoRAG Agent wants both: fast and accurate.

Its design is a loop of six steps:

![AutoRAG architecture slide: six steps in a loop, from connecting data to a self-learning ranker](../../assets/blog/i-attend-to-ai-auto-rag-conference/IMG_9246.jpg)

1. **Connect**: it searches each source in place, such as KakaoTalk, Slack, mail, and files. Nothing is copied into one central database. He called this zero-copy search.
2. **Parse**: Word, PDF, Excel, and Hangul files become Markdown. Images go through optical character recognition (OCR), and audio and video are transcribed.
3. **Search**: four channels run together. BM25 matches keywords, SPLADE matches keywords with their meaning, dense vectors match meaning, and grep matches exact text. A reranker then picks the key evidence.
4. **Verify**: it answers fast first, then checks the answer again in the background. If the answer was wrong, it gets fixed.
5. **Remember**: it does not remember the user. It remembers which source had the answer, and searches that source first next time.
6. **Rank**: a small model, such as XGBoost, learns to rank results on your own laptop. This is called learning to rank (LTR).

grep runs on the parsed Markdown, not on the raw binary files. He said this keeps it fast, even when it runs dozens of times.

![Diagram: AutoRAG Agent's six steps in a loop (connect, parse, search, verify, remember, rank). In step 3, BM25, SPLADE, dense vectors, and grep run together, and a reranker keeps the key evidence.](../../assets/blog/i-attend-to-ai-auto-rag-conference/diagram-autorag-search.png)

*My diagram, drawn from the talk's slides.*

He gave two numbers. After about 300 questions, the ranker improved search by up to 32.1%, depending on the dataset. He also showed Dazzi, a file explorer built on AutoRAG Agent, and said it is 2.6 times faster than Claude Code. These are the speaker's numbers. I did not test them.

## Agent RAG at scale

The second talk came from Kyung-rok Lee, known online as TeddyNote, the CEO of Braincrew. His talk was about building agentic RAG with grep search. Braincrew builds document search for banks and insurance companies, where documents are large and security matters.

He started with the scale. They had 110,000 documents and more than 10 million chunks. One long document can have about 3,000 pages. The customer wanted about 98% accuracy.

He showed the usual way first: vector search. It turns text into numbers and finds chunks with a similar meaning. At this scale, it split into two ways.

First, similar chunks push the right answer down. With few candidates, the right chunk ranked 2nd. After similar chunks were added, it dropped to 4th, outside the top 3:

![Slide: with few candidates the correct chunk ranks 2nd; after similar chunks are added, it ranks 4th](../../assets/blog/i-attend-to-ai-auto-rag-conference/IMG_9252.jpg)

Second, a high score does not mean the right product. A chunk can match the question well but come from another product's terms. Taking more results does not fix this. Going from the top 6 to the top 10, precision (the share of correct chunks) dropped from 50% to 30%.

His fix came from coding agents. To find something in code, a coding assistant runs a search like this:

```bash
rg -n -C 2 "apply_rate" src/
```

`rg` is [ripgrep](https://github.com/BurntSushi/ripgrep/blob/master/GUIDE.md), a fast version of grep. `-n` prints line numbers, and `-C 2` prints two lines around each match. On his slide, this found where `apply_rate` is called in `rates.py`, and the condition one line above it.

Code is easy to grep because function names are fixed. Document wording is not. So Braincrew shapes the chunks for grep when it loads them, with fields such as the year and the product name.

Their tool, `grep_documents`, works in two steps. Take the question "Do I get the salary transfer bonus rate in my first month with product A?" First, it filters to product A's document ID, so products B and C drop out. Then it searches for the exact words "salary transfer" and finds chunk #122: a bonus rate of 0.5 percentage points a year.

![Slide: grep_documents first limits the search to product A's terms, then finds "salary transfer" in chunk #122](../../assets/blog/i-attend-to-ai-auto-rag-conference/IMG_9258.jpg)

After that, it reads around the hit. In vector search, the order of chunks means nothing. With grep, #122 is a place, so the agent reads the chunks before and after it to find conditions and exceptions.

![Diagram: vector search over more than 10 million chunks also returns other products' terms. grep_documents first filters to product A, then greps for salary transfer to find chunk #122, then reads the chunks around it.](../../assets/blog/i-attend-to-ai-auto-rag-conference/diagram-braincrew-grep.png)

*My diagram, drawn from the talk's slides.*

He also cited a May 2026 paper, DR-DCI. It loads only the related documents into a workspace before it searches. Compared with searching the whole corpus, accuracy rose from 62.9% to 71.2%. The average time fell from 3,139 seconds to 146 seconds.

grep has a cost, though: it explores more than it searches, so it is slow. Braincrew first narrowed the candidates with a keyword index, then ran the regular expression only on those lines. A search for a rare keyword went from over 60 seconds to under 0.7 seconds. A pure regular expression search stayed at 30 seconds.

More tool calls also mean longer waits. The average response time rose by 66%, from 31.6 seconds to 52.4 seconds. They are now looking at caching repeated lookups and stopping early.

## Is RAG dead?

The third talk came from Dae-hyun Nam, a lead solutions architect at Upstage. His title asked the question from the top of this post in another way: "Is grep enough? RAG in the age of agents."

He began with the words people use. They now say "context" and "memory" more often than "RAG".

Coding agents show why. Early coding agents kept a local RAG system. Most of them, including Claude Code, have since dropped it for an agent loop: search, edit, check, and repeat. The speaker called this agentic search: finding things the way a developer does. To find a "change your password every 90 days" notice, the agent greps for "password" and follows a constant. Then it opens the config file to read the number of days.

In code, grep wins for three reasons. Code changes many times a day, so re-indexing a vector database each time is expensive. The index gets old fast. And running a large language model (LLM), embeddings, and a vector database together is a burden.

The speaker also showed the other side. Cursor found that semantic search still helps in large codebases, even with frontier models. The speaker noted that this material was about a year old. Claude Projects and GPT also turn on RAG automatically behind the scenes when you upload hundreds or thousands of files. So the real question is not RAG or grep. It is when and how you fetch the information.

Company documents are harder than code. In code, you usually know which file holds what. Company documents come in many formats, each team uses its own words, and access rules are complex. The speaker named four problems:

1. **Parsing**: PDF and Excel files hide numbers in images, tables, and charts.
2. **Size**: insurance terms average about 150 pages, and some Excel files are hundreds of megabytes.
3. **Korean**: synonyms such as the Korean words for "vacation" and "annual leave" give different results. Both LLMs and embeddings are also sensitive to spacing.
4. **Multi-hop questions**: one answer can need several documents, such as my insurance, then the year I joined, then its cancellation terms. The loop cannot run forever, and it is hard to decide when to stop.

Upstage's answer is to do the work in advance. They read documents ahead of time with their own parser. They extract facts ahead of time, such as the dates and amounts on expense claims. And they link documents ahead of time into an ontology: a rough map of which documents connect to which. The map helps the agent loop run fewer times.

![Diagram: for code, an agent loop greps and reads when the question comes. For company documents, Upstage reads, indexes, extracts, and links them before the question, so the agent loop with the map runs fewer times.](../../assets/blog/i-attend-to-ai-auto-rag-conference/diagram-upstage-before-question.png)

*My diagram, drawn from the talk's slides.*

![Slide: four lessons from Upstage's early tests](../../assets/blog/i-attend-to-ai-auto-rag-conference/IMG_9287.jpg)

Their early tests found four things. The map helped most on questions that join several documents, and on small models. It worked when the agent used the graph as a path, but not when they added graph facts to the answer. And the linking rules needed domain knowledge.

The closing slide gave the answer:

![Closing slide: RAG is not dead. It just moved to work done before the question.](../../assets/blog/i-attend-to-ai-auto-rag-conference/IMG_9288.jpg)

> RAG is not dead. It just moved to the work you do before the question.

For code, you can search when the question comes, with grep and read. For company documents, you read, index, extract, and link them before anyone asks.

## From answers to finished work

The last talk zoomed out. Seok-bin Yoon is the CEO of Trust Connector, and he teaches at Sogang University's graduate school of AI and software.

He described four stages of RAG. Naive RAG gives an answer. Advanced RAG, like AutoRAG, compares pipelines on evaluation data and gives a checked answer. Agentic RAG picks a tool, such as grep, vector search, or SQL (Structured Query Language), and searches again when evidence is missing. AI orchestration, the stage he says we are in now, finishes the work.

His slide compared RAG with orchestration:

| | RAG system | AI orchestration |
|---|---|---|
| Input | A question | A goal: a task to do |
| Output | An answer with sources | A finished task and an action log |
| Unit of work | One search and one answer | A multi-step workflow: plan, act, check |
| Measured by | Search accuracy, faithful answers | Completion rate, cost, risk |
| Typical failure | Hallucination: a wrong answer | A wrong action: too much access, a malfunction |
| Needs | Good data and pipelines | Plus tool connections, permissions, and audits |

Then he showed a 9-layer agentic stack. RAG does not disappear. It becomes layer 3, data and context. He said its quality is required but not enough, and the value is moving up to orchestration, trust, and governance.

![Slide: the 9-layer agentic stack, with data and context (RAG) at layer 3 and orchestration at layer 5](../../assets/blog/i-attend-to-ai-auto-rag-conference/IMG_9297.jpg)

In his design, a router picks grep, vector search, or SQL for each type of question. He said this is where the search-method debate ends. Before any action that cannot be undone, a person approves it.

![Diagram: an orchestrator takes a goal, makes a plan, routes each step to a tool (RAG, grep, vector search, SQL, expert agents, or human approval), verifies the result, and finishes with an audit log. If a check fails, it plans again.](../../assets/blog/i-attend-to-ai-auto-rag-conference/diagram-orchestrator.png)

*My diagram, drawn from the talk's slides.*

He also showed where companies are today. According to Okta (2026), 91% of companies already use AI agents, but only 10% have a good plan to manage them.

His first principle was to build an evaluation set first. Without measurement, you cannot optimize, and you cannot trust an agent. He ended with advice he once gave his son: be someone who directs AI well, not just an AI developer.

## What all four talks shared

So, is RAG dead? None of the four talks said yes. Upstage said it moved to before the question. Seok-bin Yoon said it became one layer of the stack. The real question was when and how to search.

grep came up in all four talks:

- AutoRAG runs grep on parsed Markdown.
- Braincrew narrows the scope, greps, then reads around the hit.
- Upstage uses grep for code and prepares company documents in advance.
- Seok-bin Yoon puts grep, vector search, and SQL behind one router.

The speakers also talked about how grep and RAG differ. Put together, the talks drew this line:

| | grep | RAG (vector search) |
|---|---|---|
| Finds | The exact text you type | Text with a similar meaning |
| Index | Not needed; it reads the files directly | Built ahead of time; it gets old when data changes |
| Good at | Fixed names, like function names in code | Different words for the same thing |
| Weak at | Words you don't know yet, like "paycheck account" for "salary transfer" | Many similar chunks, like another product's terms |
| Chunk order | Matters: read around a hit | Does not matter |

What I heard today felt close to grep, so I want to go deeper. I put the Linux grep command ([GNU grep manual](https://www.gnu.org/software/grep/manual/grep.html)) on my study list.

A few more ideas came up again and again:

- **Narrow the scope first**: Braincrew's document ID filter, the DR-DCI workspace, AutoRAG's source memory, and Upstage's ontology map.
- **Parsing still matters**: AutoRAG, Braincrew, and Upstage each built their own parser.
- **Korean is still hard**: synonyms and spacing change the results.
- **Speed against accuracy**: AutoRAG answers first and checks later. Braincrew fights slow grep. Upstage draws a map to cut loops, and Yoon sets limits on attempts and cost.
- **Measure first**: AutoRAG's ranker learns from about 300 questions, and Yoon's first principle is an evaluation set.

The most important lesson for me was this: how you design the architecture matters. None of the four teams relied on one model or one search method. AutoRAG built a loop of six steps. Braincrew narrowed the scope before it searched. Upstage moved the work to before the question.

Seok-bin Yoon said it directly. Models are getting easier to swap, so the skill to design the whole stack is what counts:

> The person who sees the whole stack is the architect.

I think what I am building comes down to one question: what is the right way to study these days?

Today, I saw how AI agents find what they need. They narrow the scope first, search for the exact words, and then read around what they found. I want to study the same way, and grep is my first step.

So, is RAG dead? Not at all. It moved, and I want to follow it.

## Questions I still have

- When should an agent loop stop searching? Upstage said this is hard to decide, and Braincrew is testing early stopping.
- Why did the keyword index not speed up the pure regular expression search?
