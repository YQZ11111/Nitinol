import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { usePrefsStore } from '@/stores/auth'
import './assets/main.css'

const app = createApp(App)
app.use(createPinia())

const prefs = usePrefsStore()
prefs.apply()
prefs.watchSystem()

app.use(router)
app.mount('#app')
