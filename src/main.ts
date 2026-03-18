import './assets/main.css'
import './assets/fonts.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import MainHeader from './components/header.vue'

const app = createApp(App)
app.component('MainHeader', MainHeader)

app.use(createPinia())
app.use(router)

app.mount('#app')
