---
title: "What Ollama is"
pubDate: 2026-12-10
tags: [ollama]
---

Ollama is a tool that helps us run and test large language models (LLMs) locally.

I learned about it because I want to test an LLM for a chat moderation service.

I'm currently setting up Ollama in my project, and I'll see how it works.

```bash
brew install ollama
ollama serve
```

```bash
ollama pull hf.co/LGAI-EXAONE/EXAONE-4.0-1.2B-GGUF:Q4_K_M
ollama pull hf.co/google/gemma-4-E4B-it-qat-q4_0-gguf

# check model in ollama
ollama list

ollama run hf.co/LGAI-EXAONE/EXAONE-4.0-1.2B-GGUF:Q4_K_M "Classify this chat message as profanity, ad, personal info, or normal. Answer in one word: Contact me at 010-1234-5678"
ollama run hf.co/google/gemma-4-E4B-it-qat-q4_0-gguf "Classify this chat message as profanity, ad, personal info, or normal. Answer in one word: Contact me at 010-1234-5678"
```
https://ollama.com/
