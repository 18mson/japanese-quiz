<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted, defineAsyncComponent } from 'vue';
import { useRegisterSW } from 'virtual:pwa-register/vue';
import QuizHeader from './components/QuizHeader.vue';
import QuizQuestion from './components/QuizQuestion.vue';
import QuizOptions from './components/QuizOptions.vue';
import QuizWordInput from './components/QuizWordInput.vue';
import QuizSentenceTyping from './components/QuizSentenceTyping.vue';
import QuizResults from './components/QuizResults.vue';
import StartScreen from './components/StartScreen.vue';
import QuizBottomNav from './components/QuizBottomNav.vue';
import BadgeIcon from './components/common/BadgeIcon.vue';
import GoalCelebrationToast from './components/goals/GoalCelebrationToast.vue';
import QuizDoodleBackground from './components/quiz/QuizDoodleBackground.vue';

// Heavy views and modals loaded on-demand via code-splitting
const BattlegroundMode = defineAsyncComponent(() => import('./components/BattlegroundMode.vue'));
const DailyPracticeMode = defineAsyncComponent(() => import('./components/daily/DailyPracticeMode.vue'));
const LessonHandbookView = defineAsyncComponent(() => import('./components/lesson/LessonHandbookView.vue'));
const LessonMaterialModal = defineAsyncComponent(() => import('./components/lesson/LessonMaterialModal.vue'));
const ReferenceModal = defineAsyncComponent(() => import('./components/reference/ReferenceModal.vue'));
const QuizWritingPlayer = defineAsyncComponent(() => import('./components/writing/QuizWritingPlayer.vue'));
const QuizHitunganPlayer = defineAsyncComponent(() => import('./components/hitungan/QuizHitunganPlayer.vue'));
const QuizParticlePlayer = defineAsyncComponent(() => import('./components/particle/QuizParticlePlayer.vue'));
const QuizConjugationPlayer = defineAsyncComponent(() => import('./components/conjugation/QuizConjugationPlayer.vue'));
const KaiwaPlayer = defineAsyncComponent(() => import('./components/KaiwaPlayer.vue'));
const RenshuuPlayer = defineAsyncComponent(() => import('./components/RenshuuPlayer.vue'));
const MasteryGridModal = defineAsyncComponent(() => import('./components/MasteryGridModal.vue'));
const LeaderboardModal = defineAsyncComponent(() => import('./components/LeaderboardModal.vue'));
const AboutModal = defineAsyncComponent(() => import('./components/AboutModal.vue'));
const ProfileBadgeModal = defineAsyncComponent(() => import('./components/ProfileBadgeModal.vue'));
const SettingsModal = defineAsyncComponent(() => import('./components/SettingsModal.vue'));
const AuthModal = defineAsyncComponent(() => import('./components/AuthModal.vue'));
const LevelUpModal = defineAsyncComponent(() => import('./components/LevelUpModal.vue'));
const SyncConflictModal = defineAsyncComponent(() => import('./components/SyncConflictModal.vue'));
const PreviewCardModal = defineAsyncComponent(() => import('./components/preview/PreviewCardModal.vue'));
import { useQuizStore } from './stores/quizStore';
import { useParticleQuizStore } from './stores/particleQuizStore';
import { useAuthStore } from './stores/authStore';
import { useSettingsStore } from './stores/settingsStore';
import { useBadgeStore } from './stores/badgeStore';
import { useMasteryStore } from './stores/masteryStore';
import { useLessonStore } from './stores/lessonStore';
import { syncAllKanjiToLocal } from './services/kanjiInfoService';
import { LogOut, ChevronDown, ChevronRight, Info, Sun, Moon, Monitor, BookMarked, BookOpen, Award, Sliders, RotateCcw, Cloud, RefreshCw, LogIn, Sparkles } from '@lucide/vue';

const quizStore = useQuizStore();
const particleStore = useParticleQuizStore();
const particleProgress = computed(() => particleStore.totalQuestions > 0
  ? ((particleStore.currentIndex + 1) / particleStore.totalQuestions) * 100
  : 0);
const authStore = useAuthStore();
const settingsStore = useSettingsStore();
const badgeStore = useBadgeStore();
const masteryStore = useMasteryStore();
const lessonStore = useLessonStore();

// Auto Update Service Worker: deteksi rilis baru otomatis tanpa perlu refresh berulang kali
const { needRefresh, updateServiceWorker } = useRegisterSW({
  immediate: true,
  onRegisteredSW(_swUrl: string, r: ServiceWorkerRegistration | undefined) {
    if (r) {
      // Periksa pembaruan di server secara berkala (setiap 60 detik)
      setInterval(() => {
        r.update().catch(() => {});
      }, 60 * 1000);
    }
  }
});

// Jika sedang di home/idle saat update baru terdeteksi, reload otomatis secara mulus
watch(needRefresh, (isNeeded) => {
  if (isNeeded && !quizStarted.value && !showBattleground.value && !showDailyPractice.value) {
    updateServiceWorker(true);
  }
});

const syncToastMessage = ref<string | null>(null);
let syncToastTimeout: any = null;

const handleManualSync = async () => {
  if (!authStore.user) {
    showAuthModal.value = true;
    return;
  }
  try {
    const [res, kanjiRes] = await Promise.all([
      masteryStore.syncWithServer(authStore.user.id),
      syncAllKanjiToLocal()
    ]);
    const totalMastered = quizStore.overallMasteryStats.mastered;
    const kanjiMsg = kanjiRes.success ? ` • ${kanjiRes.count} kanji offline siap` : '';
    syncToastMessage.value = `Sinkronisasi selesai! ${totalMastered} karakter dihafal (${res.pushed} diunggah, ${res.pulled} diperbarui)${kanjiMsg}.`;
  } catch (e) {
    syncToastMessage.value = 'Gagal sinkronisasi. Periksa koneksi internet.';
  }
  if (syncToastTimeout) clearTimeout(syncToastTimeout);
  syncToastTimeout = setTimeout(() => {
    syncToastMessage.value = null;
  }, 4000);
};

const handleVisibilityChange = async () => {
  if (document.visibilityState === 'visible') {
    // Segera cek apakah ada versi web baru saat tab dibuka/difokuskan kembali
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then(reg => reg?.update()).catch(() => {});
    }
    if (authStore.user) {
      try {
        await masteryStore.syncWithServer(authStore.user.id);
      } catch (e) { }
    }
  }
};

const quizStarted = ref(false);
const showAuthModal = ref(false);
const showLeaderboardModal = ref(false);
const showMasteryGridModal = ref(false);
const initialMasteryCategory = ref<'hiragana' | 'katakana' | 'words' | 'kanji' | 'kanji_n4'>('hiragana');

const handleOpenMasteryGrid = (category?: 'hiragana' | 'katakana' | 'words' | 'kanji' | 'kanji_n4') => {
  if (category) {
    initialMasteryCategory.value = category;
  }
  showMasteryGridModal.value = true;
};
const showAboutModal = ref(false);
const showReferenceModal = ref(false);
const showBattleground = ref(false);
const showDailyPractice = ref(false);
const showHandbook = ref(false);
const selectedHandbookLesson = ref(1);
const showSettingsModal = ref(false);

const showUserDropdown = ref(false);
const userDropdownRef = ref<HTMLElement | null>(null);

const handleDocumentClick = (event: MouseEvent) => {
  if (userDropdownRef.value && !userDropdownRef.value.contains(event.target as Node)) {
    showUserDropdown.value = false;
  }
};

const handleLogout = async () => {
  showUserDropdown.value = false;
  await authStore.logout();
};

const openBadgeModal = () => {
  showUserDropdown.value = false;
  badgeStore.openProfileBadgeModal();
};

const openBattleground = () => {
  showBattleground.value = true;
  localStorage.setItem('active_screen', 'battleground');
  if (!window.location.pathname.includes('/battleground')) {
    history.pushState(null, '', '/battleground');
  }
};

const closeBattleground = () => {
  showBattleground.value = false;
  localStorage.removeItem('active_screen');
  if (window.location.pathname.includes('/battleground') || window.location.search.includes('mode=battleground')) {
    history.pushState(null, '', '/');
  }
};

const openDailyPractice = () => {
  showDailyPractice.value = true;
  localStorage.setItem('active_screen', 'daily');
  if (!window.location.pathname.includes('/daily')) {
    history.pushState(null, '', '/daily');
  }
};

const closeDailyPractice = () => {
  showDailyPractice.value = false;
  localStorage.removeItem('active_screen');
  if (window.location.pathname.includes('/daily') || window.location.search.includes('mode=daily')) {
    history.pushState(null, '', '/');
  }
};

const openHandbook = (lessonNum?: number) => {
  if (lessonNum && lessonNum >= 1 && lessonNum <= 25) {
    selectedHandbookLesson.value = lessonNum;
  } else {
    selectedHandbookLesson.value = lessonStore.getFirstUncompletedLessonNumber();
  }
  showHandbook.value = true;
  localStorage.setItem('active_screen', 'materi');
  const targetPath = `/materi?lesson=${selectedHandbookLesson.value}`;
  if (!window.location.pathname.includes('/materi')) {
    history.pushState(null, '', targetPath);
  }
};

const closeHandbook = () => {
  showHandbook.value = false;
  localStorage.removeItem('active_screen');
  if (window.location.pathname.includes('/materi') || window.location.search.includes('mode=materi') || window.location.hash.includes('materi')) {
    history.pushState(null, '', '/');
  }
};

const openAboutModal = () => {
  showAboutModal.value = true;
  if (!window.location.pathname.includes('/about') && !window.location.search.includes('mode=about') && window.location.hash !== '#about') {
    history.pushState(null, '', '/about');
  }
};

const closeAboutModal = () => {
  showAboutModal.value = false;
  if (window.location.pathname.includes('/about') || window.location.search.includes('mode=about') || window.location.hash.includes('about')) {
    history.pushState(null, '', '/');
  }
};

const openReferenceModal = () => {
  showReferenceModal.value = true;
  if (
    !window.location.pathname.includes('/furoku') &&
    !window.location.pathname.includes('/referensi') &&
    !window.location.search.includes('mode=furoku') &&
    !window.location.search.includes('mode=referensi') &&
    window.location.hash !== '#furoku' &&
    window.location.hash !== '#referensi'
  ) {
    history.pushState(null, '', '/furoku');
  }
};

const closeReferenceModal = () => {
  showReferenceModal.value = false;
  if (
    window.location.pathname.includes('/furoku') ||
    window.location.pathname.includes('/referensi') ||
    window.location.search.includes('mode=furoku') ||
    window.location.search.includes('mode=referensi') ||
    window.location.hash.includes('furoku') ||
    window.location.hash.includes('referensi')
  ) {
    history.pushState(null, '', '/');
  }
};

const handleStartLessonQuiz = async (
  lessonNumber: number,
  subType: 'words_mixed' | 'words' | 'words_meaning' | 'meaning_to_words' = 'words_mixed'
) => {
  closeHandbook();
  await quizStore.startLessonKotobaQuiz(lessonNumber, 1, subType);
  quizStarted.value = true;
};

const handleStartLessonConjugation = async (payload: {
  lessonNumber: number;
  mode: 'verb' | 'adjective' | 'casual' | 'mixed';
  formFilter?: string;
}) => {
  closeHandbook();
  await quizStore.startLessonConjugationQuiz(
    payload.lessonNumber,
    payload.mode,
    payload.formFilter || 'random',
    10
  );
  quizStarted.value = true;
};

const checkRouteState = () => {
  const pathname = window.location.pathname;
  const searchParams = new URLSearchParams(window.location.search);
  const hash = window.location.hash;

  const isBattlegroundRoute = pathname.includes('/battleground') ||
    searchParams.get('mode') === 'battleground' ||
    hash === '#battleground';

  const isDailyRoute = pathname.includes('/daily') ||
    searchParams.get('mode') === 'daily' ||
    hash === '#daily';

  const isMateriRoute = pathname.includes('/materi') ||
    searchParams.get('mode') === 'materi' ||
    hash === '#materi';

  const isAboutRoute = pathname.includes('/about') ||
    searchParams.get('mode') === 'about' ||
    hash === '#about';

  const isReferenceRoute = pathname.includes('/furoku') || 
    searchParams.get('mode') === 'furoku' || 
    hash === '#furoku' ||
    pathname.includes('/referensi') ||
    searchParams.get('mode') === 'referensi' ||
    hash === '#referensi';

  showBattleground.value = isBattlegroundRoute;
  showDailyPractice.value = isDailyRoute;
  showHandbook.value = isMateriRoute;
  showAboutModal.value = isAboutRoute;
  showReferenceModal.value = isReferenceRoute;

  if (isMateriRoute) {
    const lessonParam = parseInt(searchParams.get('lesson') || searchParams.get('bab') || '');
    if (lessonParam && lessonParam >= 1 && lessonParam <= 25) {
      selectedHandbookLesson.value = lessonParam;
    }
  }

  // Bersihkan active_screen tersimpan jika membuka root home screen agar tidak auto-redirect
  if (!isBattlegroundRoute && !isDailyRoute && !isMateriRoute) {
    localStorage.removeItem('active_screen');
  }
};

onMounted(async () => {
  window.addEventListener('popstate', checkRouteState);
  document.addEventListener('click', handleDocumentClick);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  // Reload halaman secara mulus ketika service worker baru aktif dan mengambil alih kendali
  let refreshing = false;
  navigator.serviceWorker?.addEventListener('controllerchange', () => {
    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });

  checkRouteState();
  settingsStore.applyTheme();
  await authStore.checkSession();
  await quizStore.loadStreaksFromStorage();

  // If user has unclaimed level badges from previous sessions, trigger the celebration popup
  if (badgeStore.hasUnclaimedLevels && !quizStarted.value) {
    setTimeout(() => {
      quizStore.showLevelUpScreen = true;
    }, 500);
  }
});

onUnmounted(() => {
  window.removeEventListener('popstate', checkRouteState);
  document.removeEventListener('click', handleDocumentClick);
  document.removeEventListener('visibilitychange', handleVisibilityChange);
});

const startQuiz = () => {
  quizStarted.value = true;
};

const handleStartWeakQuiz = async ({ type }: { type: string }) => {
  showMasteryGridModal.value = false;
  await quizStore.startWeakItemsQuiz(1, type);
  quizStarted.value = true;
};

const goToHome = () => {
  quizStarted.value = false;
  quizStore.quizCompleted = false;
  quizStore.isWavePreviewActive = false;
  quizStore.showMicroPreviewModal = false;
  closeBattleground();
  closeDailyPractice();
  closeHandbook();
  closeAboutModal();
  closeReferenceModal();

  // Jika ada pembaruan versi baru yang sedang menunggu, terapkan saat user kembali ke home
  if (needRefresh.value) {
    updateServiceWorker(true);
  }
};
</script>

<template>
  <div class="h-full w-screen bg-slate-50 dark:bg-slate-900 font-sans flex flex-col overflow-hidden select-none text-slate-900 dark:text-slate-100 transition-colors duration-200">
    <!-- Top Global App Bar (Hidden when Battleground, Daily Practice or Handbook is active) -->
    <header v-if="!showBattleground && !showDailyPractice && !showHandbook" class="relative bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 py-2.5 h-[59px] min-h-[59px] flex items-center justify-between shadow-xs flex-shrink-0 z-20">
      <div class="flex items-center gap-2">
        <div class="flex items-center gap-2 cursor-pointer" @click="goToHome">
          <span class="text-xl">🇯🇵</span>
          <span class="font-extrabold text-gray-900 dark:text-slate-100 tracking-tight text-sm sm:text-base">Nihongo Master</span>
        </div>

        <button 
          @click="openReferenceModal"
          class="px-2.5 py-1.5 bg-gray-50 dark:bg-slate-800 hover:bg-matcha/10 dark:hover:bg-slate-750 hover:text-matcha dark:hover:text-matcha-light border border-gray-200/80 dark:border-slate-700 rounded-xl text-xs font-bold text-gray-700 dark:text-slate-300 transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
          title="Furoku (付録) - Referensi & Lampiran"
        >
          <BookMarked class="w-3.5 h-3.5 text-matcha dark:text-matcha-light" />
          <span class="hidden sm:inline">Furoku</span>
        </button>

        <button 
          @click="openHandbook()"
          class="px-2.5 py-1.5 bg-gray-50 dark:bg-slate-800 hover:bg-torii/10 dark:hover:bg-slate-750 hover:text-torii dark:hover:text-torii-light border border-gray-200/80 dark:border-slate-700 rounded-xl text-xs font-bold text-gray-700 dark:text-slate-300 transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
          title="Buku Materi Pelajaran (Minna no Nihongo Bab 1–25)"
        >
          <BookOpen class="w-3.5 h-3.5 text-torii dark:text-torii-light" />
          <span class="hidden sm:inline">Buku Materi</span>
        </button>
      </div>

      <!-- Desktop Quiz Progress Bar (Centering perfectly via absolute positioning) -->
      <div 
        v-if="quizStarted && !quizStore.quizCompleted && !quizStore.isHitunganFinished && quizStore.selectedMode !== 'conjugation'" 
        class="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 lg:gap-4 px-3.5 py-1 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-gray-200/80 dark:border-slate-800 shadow-2xs animate-fadeIn z-10"
      >
        <template v-if="quizStore.selectedMode === 'particle'">
          <div class="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
            <span>Soal {{ particleStore.currentIndex + 1 }}</span>
            <span class="text-slate-400 dark:text-slate-500 font-normal">
              ({{ particleStore.currentIndex + 1 }}/{{ particleStore.totalQuestions }})
            </span>
          </div>

          <!-- Progress Bar Line -->
          <div class="w-24 sm:w-32 lg:w-48 h-2 bg-gray-200 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
            <div 
              class="h-full bg-gradient-to-r from-cyan-500 to-indigo-600 transition-all duration-300 ease-in-out rounded-full" 
              :style="{ width: `${particleProgress}%` }"
            ></div>
          </div>
        </template>

        <template v-else>
        <div class="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
          <span>Soal {{ quizStore.currentQuestionIndex + 1 }}</span>
          <span class="text-slate-400 dark:text-slate-500 font-normal">
            ({{ quizStore.progressStep }}/{{ quizStore.initialQuestionCount }})
          </span>
          <span v-if="quizStore.isMistakeRound" class="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/70 px-2 py-0.5 rounded-md border border-rose-200/90 dark:border-rose-800/70 shadow-2xs select-none">
            <RotateCcw class="w-3 h-3 text-rose-500 dark:text-rose-400 shrink-0" />
            <span>Babak Perbaikan</span>
          </span>
        </div>

        <!-- Progress Bar Line -->
        <div class="w-24 sm:w-32 lg:w-48 h-2 bg-gray-200 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
          <div 
            class="h-full bg-indigo-600 dark:bg-matcha transition-all duration-300 ease-in-out rounded-full" 
            :style="{ width: `${quizStore.progress}%` }"
          ></div>
        </div>

        <!-- Score Counter -->
        <div class="flex items-center gap-1 text-xs font-extrabold text-indigo-600 dark:text-torii whitespace-nowrap">
          <span>Score:</span>
          <span>{{ quizStore.score }}</span>
        </div>
        </template>
      </div>

      <!-- Subtle Bottom Progress Indicator Line on Desktop -->
      <div 
        v-if="quizStarted && !quizStore.quizCompleted && !quizStore.isHitunganFinished && quizStore.selectedMode !== 'conjugation'" 
        class="hidden md:block absolute bottom-0 left-0 right-0 h-0.5 bg-transparent overflow-hidden pointer-events-none"
      >
        <div 
          class="h-full transition-all duration-300 ease-in-out" 
          :class="quizStore.selectedMode === 'particle' ? 'bg-gradient-to-r from-cyan-500 to-indigo-600' : 'bg-indigo-600 dark:bg-matcha'"
          :style="{ width: `${quizStore.selectedMode === 'particle' ? particleProgress : quizStore.progress}%` }"
        ></div>
      </div>

      <div class="flex items-center gap-2">
        <!-- Cloud Sync Button (Hanya tampil saat proses sync sedang berjalan) -->
        <button
          v-if="authStore.user && masteryStore.isSyncing"
          type="button"
          @click="handleManualSync"
          :disabled="masteryStore.isSyncing"
          class="flex items-center gap-1.5 bg-gray-50 dark:bg-slate-850 hover:bg-gray-100/80 dark:hover:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 px-2.5 py-1.5 rounded-xl cursor-pointer transition select-none shadow-xs disabled:opacity-50"
          title="Sedang menyinkronkan data..."
        >
          <RefreshCw class="w-3.5 h-3.5 text-aizome dark:text-torii animate-spin" />
          <span class="text-xs font-bold text-gray-700 dark:text-slate-200 hidden sm:inline">
            Sinkron...
          </span>
        </button>

        <template v-if="authStore.user">
          <div class="relative" ref="userDropdownRef">
            <button 
              @click.stop="showUserDropdown = !showUserDropdown"
              class="flex items-center gap-1.5 sm:gap-2 bg-gray-50 dark:bg-slate-850 hover:bg-gray-100/80 dark:hover:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 px-2 sm:px-2.5 py-1.5 rounded-xl cursor-pointer transition select-none shadow-xs"
              :title="authStore.displayUsername"
            >
              <div class="w-6 h-6 rounded-lg bg-aizome/10 dark:bg-torii/20 border border-aizome/20 dark:border-torii/40 flex items-center justify-center font-extrabold text-xs overflow-hidden shadow-2xs p-0.5 shrink-0">
                <BadgeIcon :badge-id="badgeStore.activeAvatarBadge.id" class="w-4 h-4" />
              </div>
              <!-- Inisial saja di mobile, nama lengkap di desktop -->
              <span class="text-xs font-black text-gray-800 dark:text-slate-200 sm:hidden">
                {{ (authStore.displayUsername || 'U').charAt(0).toUpperCase() }}
              </span>
              <span class="text-xs font-bold text-gray-800 dark:text-slate-200 truncate hidden sm:inline max-w-[120px]">
                {{ authStore.displayUsername }}
              </span>
              <ChevronDown class="w-3.5 h-3.5 text-gray-500 dark:text-slate-400 transition-transform duration-200 shrink-0" :class="{ 'rotate-180': showUserDropdown }" />
            </button>

            <!-- Dropdown Menu -->
            <Transition name="dropdown">
              <div 
                v-if="showUserDropdown"
                class="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 py-2.5 px-3 z-50 text-gray-800 dark:text-slate-200"
              >
              <!-- User Summary Header -->
              <div class="px-2 pb-2.5 mb-2 border-b border-gray-100 dark:border-slate-800 flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl bg-aizome/10 dark:bg-torii/20 border border-aizome/20 dark:border-torii/40 text-white flex items-center justify-center font-extrabold text-sm shadow-xs flex-shrink-0 overflow-hidden p-1">
                  <BadgeIcon :badge-id="badgeStore.activeAvatarBadge.id" class="w-6 h-6" />
                </div>
                <div class="flex flex-col min-w-0">
                  <span class="text-xs font-extrabold text-gray-900 dark:text-slate-100 truncate">
                    {{ authStore.displayUsername }}
                  </span>
                  <span class="text-[11px] font-medium text-gray-400 dark:text-slate-500 truncate">
                    {{ authStore.user?.email || 'Akun Pengguna' }}
                  </span>
                </div>
              </div>

              <!-- Manual Cloud Sync Menu Item -->
              <div class="px-1 mb-2">
                <button
                  @click="handleManualSync"
                  :disabled="masteryStore.isSyncing"
                  class="w-full px-2.5 py-2 text-left text-xs font-bold rounded-xl transition flex items-center justify-between cursor-pointer bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40 border border-emerald-200/70 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300"
                >
                  <div class="flex items-center gap-2">
                    <RefreshCw v-if="masteryStore.isSyncing" class="w-4 h-4 text-emerald-600 dark:text-emerald-400 animate-spin flex-shrink-0" />
                    <Cloud v-else class="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                    <span>Sinkronisasi Cloud</span>
                  </div>
                  <span class="text-[10px] font-semibold text-emerald-600/80 dark:text-emerald-400/80">
                    {{ masteryStore.isSyncing ? 'Sinkron...' : 'Klik Sinkron' }}
                  </span>
                </button>
              </div>

              <!-- Profile & Badge Collection Menu Item -->
              <div class="px-1 mb-2">
                <button
                  @click="openBadgeModal"
                  class="w-full px-2.5 py-2 text-left text-xs font-bold rounded-xl transition flex items-center justify-between cursor-pointer bg-gradient-to-r from-amber-500/15 via-indigo-500/10 to-purple-500/15 hover:from-amber-500/25 hover:to-purple-500/25 border border-amber-300/40 dark:border-amber-500/30 text-slate-800 dark:text-slate-100 shadow-2xs"
                >
                  <div class="flex items-center gap-2">
                    <Award class="w-4 h-4 text-amber-500 flex-shrink-0" />
                    <span>Profil & Koleksi Badge</span>
                  </div>
                  <span class="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 dark:bg-torii dark:text-white font-black">
                    Lvl {{ badgeStore.highestLevelReached }}
                  </span>
                </button>
              </div>

              <!-- Settings Section: Theme Mode -->
              <div class="px-1 py-1">
                <div class="flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5 px-1">
                  <Moon class="w-3.5 h-3.5 text-indigo-600 dark:text-torii" />
                  <span>Tema Tampilan</span>
                </div>

                <div class="relative grid grid-cols-3 p-1 bg-gray-50 dark:bg-slate-800/80 rounded-xl border border-gray-100 dark:border-slate-700/60">
                  <!-- Sliding Pill Indicator -->
                  <div 
                    class="absolute inset-y-1 rounded-lg bg-white dark:bg-slate-700 border border-indigo-100 dark:border-slate-600 shadow-xs transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
                    :style="{
                      width: 'calc((100% - 8px) / 3)',
                      left: '4px',
                      transform: `translateX(${
                        settingsStore.themeMode === 'auto' ? '0%' :
                        settingsStore.themeMode === 'dark' ? '100%' : '200%'
                      })`
                    }"
                  ></div>

                  <button
                    @click="settingsStore.setThemeMode('auto')"
                    class="relative z-10 px-2 py-1.5 rounded-lg text-[11px] font-bold transition-colors duration-200 flex items-center justify-center gap-1 cursor-pointer select-none"
                    :class="settingsStore.themeMode === 'auto' 
                      ? 'text-indigo-600 dark:text-torii-light font-extrabold' 
                      : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'"
                    title="Otomatis Ikuti Perangkat"
                  >
                    <Monitor class="w-3 h-3 flex-shrink-0" />
                    <span>Auto</span>
                  </button>
                  <button
                    @click="settingsStore.setThemeMode('dark')"
                    class="relative z-10 px-2 py-1.5 rounded-lg text-[11px] font-bold transition-colors duration-200 flex items-center justify-center gap-1 cursor-pointer select-none"
                    :class="settingsStore.themeMode === 'dark' 
                      ? 'text-indigo-600 dark:text-torii-light font-extrabold' 
                      : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'"
                    title="Mode Gelap"
                  >
                    <Moon class="w-3 h-3 flex-shrink-0" />
                    <span>Dark</span>
                  </button>
                  <button
                    @click="settingsStore.setThemeMode('light')"
                    class="relative z-10 px-2 py-1.5 rounded-lg text-[11px] font-bold transition-colors duration-200 flex items-center justify-center gap-1 cursor-pointer select-none"
                    :class="settingsStore.themeMode === 'light' 
                      ? 'text-indigo-600 dark:text-torii-light font-extrabold' 
                      : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'"
                    title="Mode Terang"
                  >
                    <Sun class="w-3 h-3 flex-shrink-0" />
                    <span>Light</span>
                  </button>
                </div>
              </div>

              <!-- More Settings Button -->
              <div class="px-1 mt-1">
                <button
                  @click="showSettingsModal = true; showUserDropdown = false;"
                  class="w-full px-2.5 py-2 text-left text-xs font-bold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition flex items-center justify-between cursor-pointer border border-transparent hover:border-gray-200 dark:hover:border-slate-700"
                >
                  <div class="flex items-center gap-2">
                    <Sliders class="w-3.5 h-3.5 text-indigo-600 dark:text-torii" />
                    <span>Pengaturan Lainnya</span>
                  </div>
                  <ChevronRight class="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>

              <!-- About App Button -->
              <div class="px-1 mt-1">
                <button
                  @click="openAboutModal(); showUserDropdown = false;"
                  class="w-full px-2.5 py-2 text-left text-xs font-bold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition flex items-center justify-between cursor-pointer border border-transparent hover:border-gray-200 dark:hover:border-slate-700"
                >
                  <div class="flex items-center gap-2">
                    <Info class="w-3.5 h-3.5 text-indigo-600 dark:text-torii" />
                    <span>Tentang Aplikasi</span>
                  </div>
                  <ChevronRight class="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>

              <!-- Divider -->
              <div class="my-1.5 border-t border-gray-100 dark:border-slate-800"></div>

              <!-- Logout Button -->
              <button 
                @click="handleLogout"
                class="w-full px-2.5 py-2 text-left text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition flex items-center gap-2 cursor-pointer"
              >
                <LogOut class="w-4 h-4 text-rose-500 dark:text-rose-400" />
                <span>Keluar</span>
              </button>
            </div>
            </Transition>
          </div>
        </template>
        <template v-else>
          <div class="relative" ref="userDropdownRef">
            <button 
              @click.stop="showUserDropdown = !showUserDropdown"
              class="p-1.5 sm:px-2.5 sm:py-1.5 text-gray-600 dark:text-slate-300 hover:text-aizome dark:hover:text-torii-light hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition border border-gray-200 dark:border-slate-700 cursor-pointer flex items-center gap-1.5 text-xs font-bold"
              title="Pengaturan & Profil"
            >
              <div class="w-6 h-6 rounded-lg bg-aizome/10 dark:bg-slate-800 border border-aizome/20 dark:border-slate-700 flex items-center justify-center text-xs p-0.5">
                <BadgeIcon :badge-id="badgeStore.activeAvatarBadge.id" class="w-4 h-4" />
              </div>
              <ChevronDown class="w-3 h-3 text-gray-400 dark:text-slate-500 transition-transform duration-200" :class="{ 'rotate-180': showUserDropdown }" />
            </button>

            <!-- Dropdown Menu for Guest -->
            <Transition name="dropdown">
              <div 
                v-if="showUserDropdown"
                class="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 py-2.5 px-3 z-50 text-gray-800 dark:text-slate-200"
              >
              <!-- Profile & Badges Menu Item for Guest -->
              <div class="px-1 mb-2">
                <button
                  @click="openBadgeModal"
                  class="w-full px-2.5 py-2 text-left text-xs font-bold rounded-xl transition flex items-center justify-between cursor-pointer bg-gradient-to-r from-amber-500/15 via-indigo-500/10 to-purple-500/15 hover:from-amber-500/25 hover:to-purple-500/25 border border-amber-300/40 dark:border-amber-500/30 text-slate-800 dark:text-slate-100 shadow-2xs"
                >
                  <div class="flex items-center gap-2">
                    <Award class="w-4 h-4 text-amber-500 flex-shrink-0" />
                    <span>Profil & Koleksi Badge</span>
                  </div>
                  <span class="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 dark:bg-torii dark:text-white font-black">
                    Lvl {{ badgeStore.highestLevelReached }}
                  </span>
                </button>
              </div>
              <!-- Settings Section: Theme Mode -->
              <div class="px-1 py-1">
                <div class="flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5 px-1">
                  <Moon class="w-3.5 h-3.5 text-indigo-600 dark:text-torii" />
                  <span>Tema Tampilan</span>
                </div>

                <div class="grid grid-cols-3 gap-1 bg-gray-50 dark:bg-slate-800/80 p-1 rounded-xl border border-gray-100 dark:border-slate-700/60">
                  <button
                    @click="settingsStore.setThemeMode('auto')"
                    class="px-2 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                    :class="settingsStore.themeMode === 'auto' 
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-torii-light shadow-xs border border-indigo-100 dark:border-slate-600 font-extrabold' 
                      : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'"
                    title="Otomatis Ikuti Perangkat"
                  >
                    <Monitor class="w-3 h-3 flex-shrink-0" />
                    <span>Auto</span>
                  </button>
                  <button
                    @click="settingsStore.setThemeMode('dark')"
                    class="px-2 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                    :class="settingsStore.themeMode === 'dark' 
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-torii-light shadow-xs border border-indigo-100 dark:border-slate-600 font-extrabold' 
                      : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'"
                    title="Mode Gelap"
                  >
                    <Moon class="w-3 h-3 flex-shrink-0" />
                    <span>Dark</span>
                  </button>
                  <button
                    @click="settingsStore.setThemeMode('light')"
                    class="px-2 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                    :class="settingsStore.themeMode === 'light' 
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-torii-light shadow-xs border border-indigo-100 dark:border-slate-600 font-extrabold' 
                      : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'"
                    title="Mode Terang"
                  >
                    <Sun class="w-3 h-3 flex-shrink-0" />
                    <span>Light</span>
                  </button>
                </div>
              </div>

              <!-- More Settings Button -->
              <div class="px-1 mt-1">
                <button
                  @click="showSettingsModal = true; showUserDropdown = false;"
                  class="w-full px-2.5 py-2 text-left text-xs font-bold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition flex items-center justify-between cursor-pointer border border-transparent hover:border-gray-200 dark:hover:border-slate-700"
                >
                  <div class="flex items-center gap-2">
                    <Sliders class="w-3.5 h-3.5 text-indigo-600 dark:text-torii" />
                    <span>Pengaturan Lainnya</span>
                  </div>
                  <ChevronRight class="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>

              <!-- About App Button -->
              <div class="px-1 mt-1">
                <button
                  @click="openAboutModal(); showUserDropdown = false;"
                  class="w-full px-2.5 py-2 text-left text-xs font-bold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition flex items-center justify-between cursor-pointer border border-transparent hover:border-gray-200 dark:hover:border-slate-700"
                >
                  <div class="flex items-center gap-2">
                    <Info class="w-3.5 h-3.5 text-indigo-600 dark:text-torii" />
                    <span>Tentang Aplikasi</span>
                  </div>
                  <ChevronRight class="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>

              <!-- Divider -->
              <div class="my-1.5 border-t border-gray-100 dark:border-slate-800"></div>

              <!-- Login CTA inside dropdown -->
              <button 
                @click="showAuthModal = true; showUserDropdown = false;"
                class="w-full px-2.5 py-2 text-center text-xs font-bold bg-indigo-600 hover:bg-indigo-700 dark:bg-torii dark:hover:bg-torii-hover text-white rounded-xl transition shadow-xs cursor-pointer"
              >
                Masuk / Daftar
              </button>
            </div>
            </Transition>
          </div>

          <button 
            @click="showAuthModal = true"
            class="p-2 sm:px-3.5 sm:py-1.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-torii dark:hover:bg-torii-hover text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0"
            title="Masuk / Daftar"
          >
            <LogIn class="w-4 h-4 shrink-0" />
            <span class="hidden sm:inline">Masuk / Daftar</span>
          </button>
        </template>
      </div>
    </header>

    <!-- Modals -->
    <AuthModal 
      :is-open="showAuthModal" 
      @close="showAuthModal = false" 
    />
    <LeaderboardModal 
      :is-open="showLeaderboardModal" 
      @close="showLeaderboardModal = false" 
    />
    <MasteryGridModal 
      :is-open="showMasteryGridModal" 
      :initial-category="initialMasteryCategory"
      @close="showMasteryGridModal = false" 
      @start-weak-quiz="handleStartWeakQuiz"
    />
    <AboutModal
      :is-open="showAboutModal"
      @close="closeAboutModal"
    />
    <ReferenceModal
      :is-open="showReferenceModal"
      @close="closeReferenceModal"
    />
    <LevelUpModal />
    <ProfileBadgeModal />
    <SettingsModal 
      :is-open="showSettingsModal" 
      @close="showSettingsModal = false" 
    />
    <SyncConflictModal
      :is-open="authStore.showSyncConflictModal"
      :local-count="authStore.pendingLocalCount"
      :server-count="authStore.pendingServerCount"
      :loading="authStore.syncConflictLoading"
      @resolve="authStore.resolveSyncConflict"
    />

    <!-- Modals & Overlays -->
    <PreviewCardModal v-if="quizStarted && !showBattleground" />
    <LessonMaterialModal v-if="quizStarted && !showBattleground" />
    <GoalCelebrationToast />

    <!-- App Auto Update Notification Banner/Toast -->
    <transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="transform -translate-y-4 opacity-0"
      enter-to-class="transform translate-y-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="transform translate-y-0 opacity-100"
      leave-to-class="transform -translate-y-4 opacity-0"
    >
      <div 
        v-if="needRefresh" 
        class="fixed top-3 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-2xl bg-indigo-600 dark:bg-indigo-750 text-white shadow-2xl border border-indigo-400/50 flex items-center gap-2.5 text-xs font-bold max-w-sm sm:max-w-md"
      >
        <Sparkles class="w-4 h-4 text-amber-300 flex-shrink-0 animate-bounce" />
        <span class="flex-1 text-left">Pembaruan baru tersedia!</span>
        <button
          type="button"
          @click="updateServiceWorker(true)"
          class="px-2.5 py-1 bg-white text-indigo-700 hover:bg-indigo-50 rounded-xl text-xs font-black shadow-xs cursor-pointer transition flex items-center gap-1 active:scale-95"
        >
          <RefreshCw class="w-3 h-3" />
          <span>Perbarui</span>
        </button>
      </div>
    </transition>

    <!-- Cloud Sync Toast Notification -->
    <transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="transform -translate-y-4 opacity-0"
      enter-to-class="transform translate-y-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="transform translate-y-0 opacity-100"
      leave-to-class="transform -translate-y-4 opacity-0"
    >
      <div 
        v-if="syncToastMessage" 
        class="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 shadow-xl flex items-center gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 max-w-sm sm:max-w-md text-center"
      >
        <Cloud class="w-4 h-4 text-emerald-500 flex-shrink-0" />
        <span>{{ syncToastMessage }}</span>
      </div>
    </transition>

    <!-- Main Screens -->
    <BattlegroundMode
      v-if="showBattleground"
      class="flex-1 w-full h-full z-30"
      @exit="closeBattleground"
    />
    <DailyPracticeMode
      v-else-if="showDailyPractice"
      class="flex-1 w-full h-full z-30"
      @exit="closeDailyPractice"
      @open-auth="showAuthModal = true"
    />
    <LessonHandbookView
      v-else-if="showHandbook"
      class="flex-1 w-full h-full z-30"
      :initial-lesson="selectedHandbookLesson"
      @exit="closeHandbook"
      @start-lesson-quiz="handleStartLessonQuiz"
      @start-lesson-conjugation="handleStartLessonConjugation"
    />
    <StartScreen 
      v-else-if="!quizStarted" 
      @start="startQuiz" 
      @open-mastery-grid="handleOpenMasteryGrid" 
      @open-leaderboard="showLeaderboardModal = true"
      @open-about="openAboutModal"
      @open-battleground="openBattleground"
      @open-furoku="openReferenceModal"
      @open-daily-practice="openDailyPractice"
      @open-handbook="openHandbook"
    />
    <div 
      v-else 
      class="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden relative transition-all duration-300"
    >
      <!-- Dynamic Doodle Background for Quiz Modes -->
      <QuizDoodleBackground v-if="!quizStore.quizCompleted && !quizStore.isHitunganFinished" />

      <div 
        class="w-full mx-auto p-2 sm:p-4 flex flex-col items-center relative z-10 transition-all duration-300"
        :class="quizStore.activeQuestionMode === 'writing' ? 'max-w-5xl pb-44 md:pb-24' : (quizStore.selectedMode === 'hitungan' ? 'max-w-4xl lg:max-w-5xl pb-32 md:pb-20' : (quizStore.quizCompleted ? 'max-w-7xl pb-24 md:pb-24' : 'max-w-2xl md:max-w-4xl lg:max-w-5xl pb-48 md:pb-20'))"
      >
        <QuizHeader v-if="!quizStore.quizCompleted && !quizStore.isHitunganFinished" class="flex-shrink-0" />
        
        <main 
          class="w-full flex flex-col items-center flex-shrink-0 transition-all duration-300"
          :class="[
            quizStore.activeQuestionMode === 'writing' || quizStore.selectedMode === 'hitungan'
              ? 'justify-center md:my-auto bg-transparent border-0 shadow-none p-0 sm:p-0 min-h-0 mb-0'
              : 'justify-start pt-2 sm:pt-4 md:pt-6 mb-2 sm:mb-4 bg-transparent border-0 shadow-none p-1 sm:p-2'
          ]"
          v-if="!quizStore.quizCompleted"
        >
          <div v-if="quizStore.isLoading" class="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-slate-400">
            <div class="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <span class="text-sm font-bold text-gray-600 dark:text-slate-300">Memuat Soal Kuis...</span>
          </div>
          <template v-else>
            <QuizParticlePlayer v-if="quizStore.selectedMode === 'particle'" @exit="goToHome" />
            <QuizConjugationPlayer v-else-if="quizStore.selectedMode === 'conjugation'" @exit="goToHome" />
            <QuizWritingPlayer v-else-if="quizStore.activeQuestionMode === 'writing'" :key="quizStore.currentQuestionIndex" @exit="goToHome" />
            <QuizHitunganPlayer 
              v-else-if="quizStore.selectedMode === 'hitungan'"
              :initial-wave="quizStore.selectedHitunganWave"
              :initial-direction="quizStore.selectedHitunganDirection"
              :unlocked-wave-keys="quizStore.unlockedHitunganWaveKeys"
              @exit="goToHome"
            />
            <KaiwaPlayer v-else-if="quizStore.questionType === 'kaiwa'" />
            <RenshuuPlayer v-else-if="quizStore.questionType === 'renshuu'" />
            <QuizSentenceTyping v-else-if="quizStore.questionType === 'sentences'" />
            <template v-else>
              <QuizQuestion class="flex-shrink-0 w-full" />
              <div class="w-full flex flex-col justify-start items-center py-1 sm:py-2">
                <QuizWordInput v-if="quizStore.isTypingMode" />
                <QuizOptions v-else />
              </div>
            </template>
          </template>
        </main>
        
        <QuizResults v-else class="w-full flex-shrink-0" @home="goToHome" @leaderboard="showLeaderboardModal = true" />
      </div>

      <QuizBottomNav v-if="quizStore.activeQuestionMode !== 'writing' && quizStore.selectedMode !== 'hitungan' && quizStore.selectedMode !== 'conjugation'" :quiz-started="quizStarted" />
    </div>
  </div>
</template>

<style scoped>
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
@keyframes scaleUp { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
.animate-scaleUp { animation: scaleUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
</style>
