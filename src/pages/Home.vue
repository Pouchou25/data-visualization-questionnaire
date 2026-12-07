<template>
  <div class="login-container">
    <div class="login-box">
      <h1 class="page-title">Data Visualization Questionnaire</h1>
      <h2>Welcome</h2>
      <div class="form-group">
        <label for="participantNumber">Participant Number</label>
        <input
          id="participantNumber"
          v-model="participantInput"
          type="number"
          min="1"
          :max="PARTICIPANT_COUNT"
          step="1"
          placeholder="Enter your participant number"
        />
        <p v-if="error" class="error-text">{{ error }}</p>
      </div>
      <button class="next-btn" :disabled="!isValid" @click="handleNext">
        Next
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { consented, participantNumber, selectedType, questionOrder } from '../store/survey.js'
import { resolveParticipant, PARTICIPANT_COUNT } from '../data/participants.js'

const participantInput = ref('')
const error = ref('')
const router = useRouter()

if (!consented.value) {
  router.replace({ name: 'consent' })
}

const isValid = computed(() => {
  const n = Number(participantInput.value)
  return participantInput.value !== '' && Number.isInteger(n) && n >= 1 && n <= PARTICIPANT_COUNT
})

function handleNext() {
  if (!isValid.value) {
    error.value = 'Please enter a valid participant number.'
    return
  }
  error.value = ''
  const n = Number(participantInput.value)
  const { type, order } = resolveParticipant(n)
  participantNumber.value = n
  selectedType.value = type
  questionOrder.value = order
  router.push({ name: 'select-type' })
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f0f2f5;
}

.login-box {
  background: #fff;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.page-title {
  margin: 0;
  text-align: center;
  font-size: 1.2rem;
  font-weight: 700;
  color: #4a90e2;
  letter-spacing: 0.5px;
}

h2 {
  margin: 0;
  text-align: center;
  font-size: 1.5rem;
  color: #1a1a2e;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #444;
}

input {
  padding: 0.65rem 0.9rem;
  border: 1.5px solid #d0d0d0;
  border-radius: 8px;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s;
}

input:focus {
  border-color: #4a90e2;
}

.error-text {
  margin: 0;
  font-size: 0.82rem;
  color: #d9534f;
}

.next-btn {
  margin-top: 0.5rem;
  padding: 0.75rem;
  background-color: #4a90e2;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.next-btn:hover:not(:disabled) {
  background-color: #357abd;
}

.next-btn:disabled {
  background-color: #b0c8e8;
  cursor: not-allowed;
}
</style>
