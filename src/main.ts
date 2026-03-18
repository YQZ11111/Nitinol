import './assets/main.css'
import './assets/fonts.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import MainHeader from './components/header.vue'
import DoubleWave from './components/DoubleWave.vue'

const app = createApp(App)
app.component('MainHeader', MainHeader)
app.component('DoubleWave', DoubleWave)

app.use(createPinia())
app.use(router)

app.mount('#app')
