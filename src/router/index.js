import { createRouter, createWebHistory } from 'vue-router'
import Consent from '../pages/Consent.vue'
import Home from '../pages/Home.vue'
import SelectType from '../pages/SelectType.vue'
import Background from '../pages/Background.vue'
import Question1 from '../pages/Question1.vue'
import Question from '../pages/Question.vue'
import RecallQuestion from '../pages/RecallQuestion.vue'
import TrialComplete from '../pages/TrialComplete.vue'
import Feedback from '../pages/Feedback.vue'
import ThankYou from '../pages/ThankYou.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'consent', component: Consent },
    { path: '/participant', name: 'participant', component: Home },
    { path: '/select-type', name: 'select-type', component: SelectType },
    { path: '/question/:type/background', name: 'background', component: Background },
    { path: '/question/:type/1',               name: 'question-1',     component: Question1 },
    { path: '/question/:type/trial-complete',  name: 'trial-complete', component: TrialComplete },
    { path: '/question/:type/q/:step', name: 'question', component: Question },
    { path: '/question/:type/:questionNumber/recall',   name: 'recall',    component: RecallQuestion },
    { path: '/question/:type/:questionNumber/feedback', name: 'feedback',  component: Feedback },
    { path: '/thank-you', name: 'thank-you', component: ThankYou },
  ],
})

export default router
