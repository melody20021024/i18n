import { createApp } from 'vue'

import App from './App.vue'
import { setupI18n } from './plugins/i18n'
import './style.css'

const app = createApp(App)

setupI18n(app)

app.mount('#app')

