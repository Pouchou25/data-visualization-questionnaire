import { ref, reactive } from 'vue'

// Prolific appends ?PROLIFIC_PID=... to the study URL. Read it once at module load,
// before any router.replace() drops the query string.
const urlParams = new URLSearchParams(window.location.search)
export const prolificId = ref(urlParams.get('PROLIFIC_PID') ?? '')

export const consented = ref(false)        // informed consent given on the consent form
export const selectedType = ref(null)
export const participantNumber = ref(null)
export const questionOrder = ref([])      // presentation order of content slots, e.g. [4,2,5,3]
export const background = reactive({ gender: '', age: '', education: '', readingFrequency: '' })
export const answers = reactive({})       // reading answers { 1..5: 'text' }
export const timings = reactive({})       // reading timings { 1..5: ms }
export const recallAnswers = reactive({}) // recall answers  { 1..5: 'text' }
export const recallTimings = reactive({}) // recall timings  { 1..5: ms }
export const feedbackData = reactive({})  // { 1..5: { likeability, presentation, confidence, takeaways } }
