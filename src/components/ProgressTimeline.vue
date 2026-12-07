<template>
  <div class="timeline-wrapper">
    <template v-for="n in 4" :key="n">
      <div class="node" :class="nodeClass(n)">
        <div class="circle">
          <svg v-if="isDone(n)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span v-else>{{ n }}</span>
        </div>
        <div class="node-label">Question {{ n }}</div>
      </div>
      <div v-if="n < 4" class="connector" :class="{ done: isDone(n) || isCurrent(n) }"></div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  step: { type: Number, required: true }, // sequence position, 1–4
})

const current = computed(() => props.step)

function isCurrent(n) { return n === current.value }
function isDone(n)    { return n < current.value }
function nodeClass(n) {
  if (isDone(n))    return 'done'
  if (isCurrent(n)) return 'current'
  return 'upcoming'
}
</script>

<style scoped>
.timeline-wrapper {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  width: 100%;
  max-width: 700px;
  margin: 0 auto 1.5rem;
  padding: 0 1rem;
  box-sizing: border-box;
}

.node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
}

.circle {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  font-weight: 700;
  border: 2.5px solid #d0d0d0;
  background: #fff;
  color: #aaa;
  transition: all 0.3s;
}

.circle svg {
  width: 18px;
  height: 18px;
}

.done .circle {
  background: #4a90e2;
  border-color: #4a90e2;
  color: #fff;
}

.current .circle {
  background: #1a1a2e;
  border-color: #1a1a2e;
  color: #fff;
}

.node-label {
  font-size: 0.72rem;
  font-weight: 600;
  color: #aaa;
  white-space: nowrap;
}

.done .node-label,
.current .node-label {
  color: #1a1a2e;
}


.connector {
  flex: 1;
  height: 2.5px;
  background: #d0d0d0;
  margin-top: 18px;
  transition: background 0.3s;
}

.connector.done {
  background: #4a90e2;
}
</style>
