<template>
  <div class="question-wrapper">
    <h1 class="page-title">Data Visualization Questionnaire</h1>
    <h2 class="section-title">Background</h2>
    <SurveyComponent :model="survey" />
  </div>
</template>

<script setup>
import { SurveyComponent } from 'survey-vue3-ui'
import { Model } from 'survey-core'
import 'survey-core/survey-core.min.css'
import { useRoute, useRouter } from 'vue-router'
import { useBlockBack, allowNavigation } from '../composables/useBlockBack.js'
useBlockBack()
import { background } from '../store/survey.js'

const route = useRoute()
const router = useRouter()

const survey = new Model({
  showQuestionNumbers: true,
  showNavigationButtons: 'bottom',
  showCompletedPage: false,
  completeText: 'Next',
  pages: [
    {
      elements: [
        {
          type: 'radiogroup',
          name: 'gender',
          title: 'What is your gender?',
          isRequired: true,
          choices: ['Female', 'Male', 'Other', 'Prefer not to say'],
        },
        {
          // Collected as a bracket, not an exact age: the anonymised data may be
          // published, and an exact age alongside condition, gender and education
          // would narrow a participant down too far.
          type: 'radiogroup',
          name: 'age',
          title: 'What is your age?',
          isRequired: true,
          choices: ['18-29', '30-39', '40-49', '50 or older'],
        },
        {
          type: 'radiogroup',
          name: 'education',
          title: 'What is your highest level of education?',
          isRequired: true,
          choices: [
            'High school (or equivalent)',
            'BSc (or equivalent)',
            'MSc (or equivalent)',
            'PhD (or equivalent)',
          ],
        },
        {
          type: 'radiogroup',
          name: 'readingFrequency',
          title: 'How often do you read scientific papers?',
          isRequired: true,
          choices: ['Never', 'A few times a year', 'Monthly', 'Weekly', 'Daily'],
        },
      ],
    },
  ],
})

survey.onComplete.add((sender) => {
  background.gender = sender.data.gender ?? ''
  background.age = sender.data.age ?? ''
  background.education = sender.data.education ?? ''
  background.readingFrequency = sender.data.readingFrequency ?? ''
  allowNavigation()
  router.replace({ name: 'question-1', params: { type: route.params.type } })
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

.section-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 1.5rem;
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
</style>
