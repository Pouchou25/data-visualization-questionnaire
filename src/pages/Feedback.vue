<template>
  <div class="question-wrapper">
    <h1 class="page-title">Data Visualization Questionnaire</h1>
    <ProgressTimeline :step="step" />
    <SurveyComponent :model="survey" />
  </div>
</template>

<script setup>
import { SurveyComponent } from 'survey-vue3-ui'
import { Model } from 'survey-core'
import 'survey-core/survey-core.min.css'
import { useRoute, useRouter } from 'vue-router'
import ProgressTimeline from '../components/ProgressTimeline.vue'
import { useBlockBack, allowNavigation } from '../composables/useBlockBack.js'
useBlockBack()
import { prolificId, participantNumber, selectedType, questionOrder, background, answers, timings, recallAnswers, recallTimings, feedbackData } from '../store/survey.js'
import { SHEETS_URL } from '../config.js'
import { stimuli } from '../data/stimuli.js'
import { takeawayChoices } from '../data/questions.js'

const route = useRoute()
const router = useRouter()

const questionNumber = Number(route.params.questionNumber)
const type = route.params.type
const step = questionOrder.value.indexOf(questionNumber) + 1
const isLastStep = step === questionOrder.value.length

const ATTENTION_CHECK_QUESTION = step === 2
const ATTENTION_CHECK_ANSWER = 'b'

const elements = [
  {
    type: 'html',
    name: `q${questionNumber}_takeaways_image`,
    html: stimuli[type]?.[questionNumber] ?? '',
  },
  {
    type: 'rating',
    name: `q${questionNumber}_presentation`,
    title: 'How much did you like the way data was presented?',
    isRequired: true,
    rateMin: 1,
    rateMax: 5,
    minRateDescription: 'Not at all',
    maxRateDescription: 'Very much',
  },
  {
    type: 'rating',
    name: `q${questionNumber}_confidence`,
    title: 'How confident are you about your answer?',
    isRequired: true,
    rateMin: 1,
    rateMax: 5,
    minRateDescription: 'Not at all',
    maxRateDescription: 'Very much',
  },
]

if (ATTENTION_CHECK_QUESTION) {
  elements.push({
    type: 'radiogroup',
    name: `q${questionNumber}_attention_check`,
    title: 'Please choose the answer "b".',
    isRequired: true,
    choices: ['a', 'b', 'c', 'd'],
  })
}

elements.push(
  takeawayChoices[questionNumber]
    ? {
        type: 'checkbox',
        name: `q${questionNumber}_takeaways`,
        title: 'What are the main takeaways from what you just read? Select all the takeaways you think are proper.',
        isRequired: true,
        choices: takeawayChoices[questionNumber],
      }
    : {
        type: 'comment',
        name: `q${questionNumber}_takeaways`,
        title: 'What are the main takeaways from what you just read?',
        isRequired: true,
        rows: 5,
      }
)

const survey = new Model({
  widthMode: 'static',
  showQuestionNumbers: false,
  showNavigationButtons: 'bottom',
  showCompletedPage: false,
  completeText: isLastStep ? 'Submit' : 'Next Question',
  pages: [{ elements }],
})

survey.onTextMarkdown.add((_, options) => {
  options.html = options.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
})

survey.onComplete.add((sender) => {
  const rawTakeaway = sender.data[`q${questionNumber}_takeaways`] ?? ''
  const extractLetter = (value) => {
    const match = value.match(/^\*\*([a-d])\.\*\*/)
    return match ? match[1] : value
  }
  const takeaways = Array.isArray(rawTakeaway)
    ? rawTakeaway.map(extractLetter).join(', ')
    : extractLetter(rawTakeaway)
  feedbackData[questionNumber] = {
    presentation: sender.data[`q${questionNumber}_presentation`] ?? '',
    confidence:   sender.data[`q${questionNumber}_confidence`]   ?? '',
    takeaways,
  }

  if (ATTENTION_CHECK_QUESTION) {
    const attentionCheckAnswer = sender.data[`q${questionNumber}_attention_check`] ?? ''
    feedbackData[questionNumber].attentionCheckAnswer = attentionCheckAnswer
    feedbackData[questionNumber].attentionCheckPassed = attentionCheckAnswer === ATTENTION_CHECK_ANSWER
  }

  if (isLastStep) {
    const payload = {
      prolificId:    prolificId.value,
      participantNumber: participantNumber.value,
      type:          selectedType.value ?? type,
      order:         questionOrder.value.join(','),
      background:    { ...background },
      position:      Object.fromEntries(questionOrder.value.map((qn, idx) => [qn, idx + 1])),
      answers:       { ...answers },
      timings:       { ...timings },
      recallAnswers: { ...recallAnswers },
      recallTimings: { ...recallTimings },
      feedback:      { ...feedbackData },
    }
    fetch(SHEETS_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    allowNavigation()
    router.replace({ name: 'thank-you' })
  } else {
    allowNavigation()
    router.replace({ name: 'question', params: { type, step: String(step + 1) } })
  }
})
</script>

<style scoped>
.question-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  padding: 2rem;
  background-color: #f0f2f5;
  box-sizing: border-box;
}

.page-title {
  font-size: 1.4rem;
  font-weight: 700;
  color: #4a90e2;
  margin-bottom: 2rem;
}

:deep(.sd-root-modern) {
  width: 100%;
  max-width: 750px;
  background: transparent;
}

:deep(.sd-body) {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 2rem;
}

:deep(textarea) {
  min-height: 120px;
}
</style>
