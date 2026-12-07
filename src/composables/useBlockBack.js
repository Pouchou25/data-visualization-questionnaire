import { onBeforeRouteLeave } from 'vue-router'

let _allowed = false

export function allowNavigation() {
  _allowed = true
}

export function useBlockBack() {
  onBeforeRouteLeave((to, from, next) => {
    if (_allowed) {
      _allowed = false
      next()
    } else {
      next(false)
    }
  })
}
