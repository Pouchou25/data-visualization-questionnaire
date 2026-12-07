<template>
  <div class="question-wrapper">
    <h1 class="page-title">Data Visualization Questionnaire</h1>
    <ProgressTimeline :step="step" />
    <SurveyComponent v-if="questionNumber" :model="survey" />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { SurveyComponent } from 'survey-vue3-ui'
import { Model } from 'survey-core'
import 'survey-core/survey-core.min.css'
import { useRoute, useRouter } from 'vue-router'
import ProgressTimeline from '../components/ProgressTimeline.vue'
import { useBlockBack, allowNavigation } from '../composables/useBlockBack.js'
useBlockBack()
import { timings, answers, questionOrder } from '../store/survey.js'
import { stimuli } from '../data/stimuli.js'
import { questionTitles } from '../data/questions.js'

const route = useRoute()
const router = useRouter()

const step = Number(route.params.step)
const questionNumber = questionOrder.value[step - 1]

if (!Number.isInteger(step) || step < 1 || step > 4 || questionOrder.value.length !== 4 || !questionNumber) {
  router.replace({ name: 'consent' })
}

let startTime = 0
onMounted(() => { startTime = Date.now() })

const survey = new Model({
  showQuestionNumbers: false,
  showNavigationButtons: 'bottom',
  showCompletedPage: false,
  completeText: 'Next',
  pages: [
    {
      elements: [
        {
          type: 'html',
          name: `image${questionNumber}`,
          html: stimuli[route.params.type]?.[questionNumber] ?? '',
        },
        {
          type: 'comment',
          name: `answer${questionNumber}`,
          title: `Question ${step} : ${questionTitles[questionNumber]}`,
          isRequired: true,
          rows: 1,
        },
      ],
    },
  ],
})

survey.onComplete.add(() => {
  answers[questionNumber] = survey.data[`answer${questionNumber}`] ?? ''
  timings[questionNumber] = Date.now() - startTime
  allowNavigation()
  router.replace({ name: 'recall', params: { type: route.params.type, questionNumber: String(questionNumber) } })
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
  margin-bottom: 0.5rem;
}

.timer {
  font-size: 1rem;
  font-weight: 600;
  color: #888;
  letter-spacing: 2px;
  margin-bottom: 1.5rem;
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
  min-height: unset;
  resize: none;
}
</style>
