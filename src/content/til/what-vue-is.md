---
title: "What Vue is"
pubDate: 2026-12-21
tags: [vue]
---

Vue is a JavaScript framework for building user interfaces. I describe the screen in a template, and Vue keeps it in sync with my JavaScript values.

Vue has two core features ([Vue docs](https://vuejs.org/guide/introduction.html)):

- **Declarative rendering**: the template describes what the HTML should look like for the current state.
- **Reactivity**: Vue tracks changes to that state and updates the page when a value changes.

## Single-file components

A Vue component usually lives in one `.vue` file with three parts: `<script>` for the logic, `<template>` for the HTML, and `<style>` for the CSS.

Inside `<script setup>`, two functions do most of the work:

- `ref()` makes a reactive value. In the script, I read and change it through `.value`.
- `computed()` makes a value from other reactive values. Vue calculates it again when they change.

## In Kift

Our team project Kift uses Vue 3 and Vite to build an [SPA](/til/what-spa-is/). The backend is a separate Spring server, so the frontend is only static files. We write the components in JavaScript with `<script setup>`.

Here is our payment timer (shortened):

```vue
<script setup>
import { computed } from 'vue'

const props = defineProps({
  expiresAt: Number, // payment deadline (epoch ms)
  now: Number, // current time, based on the server clock
})

const remainingSeconds = computed(() =>
  Math.max(0, Math.ceil((props.expiresAt - props.now) / 1000)),
)
</script>

<template>
  <p v-if="remainingSeconds === 0">Payment time is over.</p>
  <p v-else>Time left to pay: {{ remainingSeconds }}s</p>
</template>
```

The checkout page passes in `now`. It is a `ref` that a shared function updates every second with the server time. When `now` changes, Vue calculates `remainingSeconds` again and redraws the text. I never change the HTML myself.

## Questions I still have

- Vue wraps reactive objects in a JavaScript Proxy. When can that cause problems?
