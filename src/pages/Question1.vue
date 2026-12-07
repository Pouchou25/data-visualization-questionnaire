<template>
  <div class="question-wrapper">
    <h1 class="page-title">Data Visualization Questionnaire</h1>
    <div class="trial-badge">Trial Question</div>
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
import { stimuli } from '../data/stimuli.js'

const route = useRoute()
const router = useRouter()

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
          name: 'image1',
          html: stimuli[route.params.type]?.[1] ?? '',
        },
        {
          type: 'comment',
          name: 'answer1',
          title: 'Trial question : Which familiarity rating has the most participants ?',
          isRequired: true,
          rows: 1,
        },
      ],
    },
  ],
})

survey.onComplete.add(() => {
  allowNavigation()
  router.replace({ name: 'trial-complete', params: { type: route.params.type } })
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

.trial-badge {
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #fff;
  background-color: #7b61ff;
  border-radius: 20px;
  padding: 0.3rem 1rem;
  margin-bottom: 0.75rem;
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
