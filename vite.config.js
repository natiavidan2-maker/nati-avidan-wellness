import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  root: '.',
  publicDir: 'public',
  server: {
    port: 3000,
    open: '/index.html'
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        '404': resolve(__dirname, '404.html'),
        'about': resolve(__dirname, 'about.html'),
        'accessibility': resolve(__dirname, 'accessibility.html'),
        'article_breaking_plateau': resolve(__dirname, 'article-breaking-plateau.html'),
        'article_hiit_myth': resolve(__dirname, 'article-hiit-myth.html'),
        'article_imbody_ai': resolve(__dirname, 'article-imbody-ai.html'),
        'article_infrabike_explained': resolve(__dirname, 'article-infrabike-explained.html'),
        'article_morning_routine': resolve(__dirname, 'article-morning-routine.html'),
        'article_nutrition_myth': resolve(__dirname, 'article-nutrition-myth.html'),
        'article_recovery_vs_training': resolve(__dirname, 'article-recovery-vs-training.html'),
        'article_results_beyond_scale': resolve(__dirname, 'article-results-beyond-scale.html'),
        'article_sleep_and_training': resolve(__dirname, 'article-sleep-and-training.html'),
        'article_strength_training_for_women': resolve(__dirname, 'article-strength-training-for-women.html'),
        'article_supplements_truth': resolve(__dirname, 'article-supplements-truth.html'),
        'article_training_over_50': resolve(__dirname, 'article-training-over-50.html'),
        'contact': resolve(__dirname, 'contact.html'),
        'enter': resolve(__dirname, 'enter.html'),
        'gallery': resolve(__dirname, 'gallery.html'),
        'imbody': resolve(__dirname, 'imbody.html'),
        'index': resolve(__dirname, 'index.html'),
        'infrabike': resolve(__dirname, 'infrabike.html'),
        'journal': resolve(__dirname, 'journal.html'),
        'nutrition': resolve(__dirname, 'nutrition.html'),
        'privacy': resolve(__dirname, 'privacy.html'),
        'refer': resolve(__dirname, 'refer.html'),
        'shop': resolve(__dirname, 'shop.html'),
        'studio': resolve(__dirname, 'studio.html'),
        'terms': resolve(__dirname, 'terms.html'),
        'en_index': resolve(__dirname, 'en/index.html'),
      }
    }
  }
})
