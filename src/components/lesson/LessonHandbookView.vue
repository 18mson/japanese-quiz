<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { Layers, Compass, Languages, Table2, Sparkles } from '@lucide/vue';
import { 
  lessonGrammarBookData, 
  getLessonChapterData, 
  LessonGrammarChapter 
} from '../../data/lessonGrammarBook';
import { wordsData, JapaneseWord } from '../../data/words';
import { useLessonStore } from '../../stores/lessonStore';

import type { HandbookTabId, HandbookTabItem } from './handbook/types';
import type { KotobaSubModeType } from '../start/panels/KotobaSubModePanel.vue';
import HandbookHeader from './handbook/HandbookHeader.vue';
import HandbookChapterDropdown from './handbook/HandbookChapterDropdown.vue';
import HandbookHeroBanner from './handbook/HandbookHeroBanner.vue';
import HandbookSidebar from './handbook/HandbookSidebar.vue';
import HandbookMobileNav from './handbook/HandbookMobileNav.vue';
import HandbookCompletionBar from './handbook/HandbookCompletionBar.vue';
import TabBunkei from './handbook/tabs/TabBunkei.vue';
import TabParticles from './handbook/tabs/TabParticles.vue';
import TabVocab from './handbook/tabs/TabVocab.vue';
import TabPhrases from './handbook/tabs/TabPhrases.vue';
import TabTables from './handbook/tabs/TabTables.vue';

const props = defineProps<{
  initialLesson?: number;
}>();

const emit = defineEmits<{
  (e: 'exit'): void;
  (e: 'startLessonQuiz', lessonNumber: number, subType: KotobaSubModeType): void;
  (e: 'startLessonConjugation', payload: { lessonNumber: number; mode: 'verb' | 'adjective' | 'casual' | 'mixed'; formFilter?: string }): void;
}>();

const lessonStore = useLessonStore();

// Current Selected Lesson (1 - 25): jika tidak diberikan atau default, buka bab berikutnya yang belum selesai
const currentLessonNumber = ref<number>(
  props.initialLesson && props.initialLesson >= 1 && props.initialLesson <= 25 
    ? props.initialLesson 
    : (lessonStore.getFirstUncompletedLessonNumber() || 1)
);

const handleStartKotobaQuiz = (subType: KotobaSubModeType) => {
  emit('startLessonQuiz', currentLessonNumber.value, subType);
};

// Active Tab: 'bunkei' | 'particles' | 'vocab' | 'phrases' | 'tables'
const activeTab = ref<HandbookTabId>('bunkei');

// Search & Filter state
const searchQuery = ref('');
const selectedVocabCategory = ref<string>('all');
const isChapterDropdownOpen = ref(false);
const isMobileSearchOpen = ref(false);
const headerRef = ref<InstanceType<typeof HandbookHeader> | null>(null);

const toggleMobileSearch = () => {
  isMobileSearchOpen.value = !isMobileSearchOpen.value;
  if (isMobileSearchOpen.value) {
    headerRef.value?.focusSearch();
  } else {
    searchQuery.value = '';
  }
};

// Active Chapter Data
const currentChapter = computed<LessonGrammarChapter>(() => {
  return getLessonChapterData(currentLessonNumber.value) || lessonGrammarBookData[0];
});

// Vocabulary for current lesson
const currentLessonWords = computed<JapaneseWord[]>(() => {
  const lessonKey = `Pelajaran ${currentLessonNumber.value}`;
  return wordsData.filter(w => w.lesson === lessonKey);
});

// Categories available in current lesson's vocabulary
const vocabCategories = computed<string[]>(() => {
  const cats = new Set<string>();
  currentLessonWords.value.forEach(w => {
    if (w.category_word) {
      cats.add(w.category_word);
    }
  });
  return Array.from(cats);
});

// Filtered Vocabulary
const filteredVocabulary = computed<JapaneseWord[]>(() => {
  let list = currentLessonWords.value;
  if (selectedVocabCategory.value !== 'all') {
    list = list.filter(w => w.category_word === selectedVocabCategory.value);
  }
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return list;

  return list.filter(item => {
    const romajiStr = Array.isArray(item.romaji) ? item.romaji.join(' ') : (item.romaji || '');
    return (
      item.character.toLowerCase().includes(q) ||
      item.kana.toLowerCase().includes(q) ||
      romajiStr.toLowerCase().includes(q) ||
      item.meaning.toLowerCase().includes(q) ||
      (item.sub_category && item.sub_category.toLowerCase().includes(q))
    );
  });
});

// Filtered Bunkei items
const filteredBunkei = computed(() => {
  const list = currentChapter.value.bunkei || [];
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return list;

  return list.filter(b => {
    const matchesPattern = b.pattern.toLowerCase().includes(q) || b.meaning.toLowerCase().includes(q) || b.explanation.toLowerCase().includes(q);
    const matchesExamples = b.examples.some(ex => ex.japanese.toLowerCase().includes(q) || ex.meaning.toLowerCase().includes(q) || ex.romaji.toLowerCase().includes(q));
    return matchesPattern || matchesExamples;
  });
});

// Filtered Particle guides
const filteredParticles = computed(() => {
  const list = currentChapter.value.particles || [];
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return list;

  return list.filter(p => {
    return (
      p.particle.toLowerCase().includes(q) ||
      p.role.toLowerCase().includes(q) ||
      p.explanation.toLowerCase().includes(q)
    );
  });
});

// Phrases / Situational Expressions
const situationalPhrases = computed(() => {
  return currentLessonWords.value.filter(w => w.category_word === 'Ungkapan' || w.category_word === 'Kata Seru');
});

const filteredPhrases = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return situationalPhrases.value;
  return situationalPhrases.value.filter(p => {
    const romajiStr = Array.isArray(p.romaji) ? p.romaji.join(' ') : (p.romaji || '');
    return (
      p.character.toLowerCase().includes(q) ||
      p.kana.toLowerCase().includes(q) ||
      romajiStr.toLowerCase().includes(q) ||
      p.meaning.toLowerCase().includes(q)
    );
  });
});

// Scroll Container State
const scrollContainerRef = ref<HTMLElement | null>(null);

const availableTabs = computed<HandbookTabItem[]>(() => {
  const activeTabStyle = 'bg-indigo-700 text-white border-indigo-700 dark:bg-indigo-600 dark:border-indigo-500 shadow-xs';
  const tabs: HandbookTabItem[] = [
    {
      id: 'bunkei',
      name: 'Pola & Rumus',
      jpName: '文型 · Rumus Kalimat',
      icon: Layers,
      count: currentChapter.value.bunkei?.length || 0,
      activeClass: activeTabStyle,
      color: 'indigo',
      isCompleted: lessonStore.isCategoryCompleted(currentLessonNumber.value, 'bunkei')
    },
    {
      id: 'particles',
      name: 'Partikel & Kaidah',
      jpName: '助詞 · Tata Bahasa',
      icon: Compass,
      count: currentChapter.value.particles?.length || 0,
      activeClass: activeTabStyle,
      color: 'indigo',
      isCompleted: lessonStore.isCategoryCompleted(currentLessonNumber.value, 'particles')
    },
    {
      id: 'vocab',
      name: 'Kosakata Bab',
      jpName: '単語 · Kosakata Resmi',
      icon: Languages,
      count: currentLessonWords.value.length,
      activeClass: activeTabStyle,
      color: 'indigo',
      isCompleted: lessonStore.isCategoryCompleted(currentLessonNumber.value, 'vocab')
    },
    {
      id: 'phrases',
      name: 'Ungkapan & Percakapan',
      jpName: '会話 · Kaiwa & Frasa',
      icon: Sparkles,
      count: situationalPhrases.value.length,
      activeClass: activeTabStyle,
      color: 'indigo',
      isCompleted: lessonStore.isCategoryCompleted(currentLessonNumber.value, 'phrases')
    },
    {
      id: 'tables',
      name: 'Lampiran Khusus',
      jpName: '付録 · Tabel Ringkasan',
      icon: Table2,
      count: currentChapter.value.tables?.length || 0,
      activeClass: activeTabStyle,
      color: 'indigo',
      isCompleted: lessonStore.isCategoryCompleted(currentLessonNumber.value, 'tables')
    }
  ];

  return tabs;
});

const activeTabInfo = computed<HandbookTabItem>(() => {
  return availableTabs.value.find(t => t.id === activeTab.value) || availableTabs.value[0];
});

const scrollToTop = () => {
  scrollContainerRef.value?.scrollTo({ top: 0, behavior: 'smooth' });
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

const selectTab = (tabId: HandbookTabId) => {
  activeTab.value = tabId;
  scrollToTop();
};

// Navigation Handlers
const goToPreviousLesson = () => {
  if (currentLessonNumber.value > 1) {
    currentLessonNumber.value--;
    activeTab.value = 'bunkei';
    searchQuery.value = '';
    selectedVocabCategory.value = 'all';
    scrollToTop();
  }
};

const goToNextLesson = () => {
  if (currentLessonNumber.value < 25) {
    currentLessonNumber.value++;
    activeTab.value = 'bunkei';
    searchQuery.value = '';
    selectedVocabCategory.value = 'all';
    scrollToTop();
  }
};

const selectLesson = (num: number) => {
  currentLessonNumber.value = num;
  isChapterDropdownOpen.value = false;
  searchQuery.value = '';
  selectedVocabCategory.value = 'all';
  scrollToTop();
};

// Sync when props change
watch(() => props.initialLesson, (newVal) => {
  if (newVal && newVal >= 1 && newVal <= 25) {
    currentLessonNumber.value = newVal;
  }
});

// Sync chapter with URL query params so refresh stays on the current chapter without polluting history
watch(currentLessonNumber, (newLesson) => {
  if (typeof window !== 'undefined' && (window.location.pathname.includes('/materi') || window.location.search.includes('mode=materi'))) {
    history.replaceState(null, '', `/materi?lesson=${newLesson}`);
  }
});

onMounted(() => {
  scrollContainerRef.value?.scrollTo({ top: 0, behavior: 'smooth' });
});
</script>

<template>
  <div 
    ref="scrollContainerRef"
    class="w-full h-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 overflow-y-auto overflow-x-hidden transition-colors duration-200 relative"
  >
    <!-- TOP STICKY APP BAR / HEADER -->
    <HandbookHeader
      ref="headerRef"
      :current-lesson-number="currentLessonNumber"
      :is-chapter-dropdown-open="isChapterDropdownOpen"
      :search-query="searchQuery"
      :is-mobile-search-open="isMobileSearchOpen"
      @exit="emit('exit')"
      @update:search-query="(val) => searchQuery = val"
      @toggle-chapter-dropdown="isChapterDropdownOpen = !isChapterDropdownOpen"
      @prev-lesson="goToPreviousLesson"
      @next-lesson="goToNextLesson"
      @toggle-mobile-search="toggleMobileSearch"
    />

    <!-- Chapter Grid Modal Dropdown -->
    <HandbookChapterDropdown
      :is-open="isChapterDropdownOpen"
      :current-lesson-number="currentLessonNumber"
      @select="selectLesson"
      @close="isChapterDropdownOpen = false"
    />

    <!-- HERO CHAPTER HEADER (FULL WIDTH) -->
    <HandbookHeroBanner :chapter="currentChapter" />

    <!-- STICKY MOBILE HORIZONTAL TAB BAR (md:hidden) -->
    <HandbookMobileNav
      :tabs="availableTabs"
      :active-tab="activeTab"
      @select-tab="selectTab"
    />

    <!-- BODY WRAPPER: DESKTOP SIDEBAR + MAIN CONTENT -->
    <div class="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-5 flex flex-col md:flex-row items-start gap-5 lg:gap-6">
      
      <!-- DESKTOP SIDEBAR (md:flex) -->
      <HandbookSidebar
        :tabs="availableTabs"
        :active-tab="activeTab"
        :current-lesson-number="currentLessonNumber"
        @select-tab="selectTab"
      />

      <!-- MAIN BODY CONTENT -->
      <main class="flex-1 min-w-0 w-full flex flex-col gap-4 sm:gap-6 pb-10 md:pb-16">
        <TabBunkei 
          v-if="activeTab === 'bunkei'" 
          :items="filteredBunkei" 
        />
        <TabParticles 
          v-else-if="activeTab === 'particles'" 
          :items="filteredParticles" 
          :grammar-notes="currentChapter.grammarNotes"
        />
        <TabVocab 
          v-else-if="activeTab === 'vocab'" 
          :words="filteredVocabulary"
          :categories="vocabCategories"
          :selected-category="selectedVocabCategory"
          :total-words-count="currentLessonWords.length"
          :lesson-number="currentLessonNumber"
          @select-category="(cat) => selectedVocabCategory = cat"
          @start-quiz="handleStartKotobaQuiz"
        />
        <TabPhrases 
          v-else-if="activeTab === 'phrases'" 
          :phrases="filteredPhrases" 
        />
        <TabTables 
          v-else-if="activeTab === 'tables'" 
          :tables="currentChapter.tables"
          @start-conjugation="(p) => emit('startLessonConjugation', { lessonNumber: currentLessonNumber, mode: p.mode, formFilter: p.formFilter })"
        />

        <!-- Interactive Category Completion Bar with Next Category / Next Lesson Navigation at the bottom of content -->
        <HandbookCompletionBar
          :lesson-number="currentLessonNumber"
          :active-tab="activeTab"
          :active-tab-info="activeTabInfo"
          :tabs="availableTabs"
          @select-tab="selectTab"
          @next-lesson="goToNextLesson"
          @prev-lesson="goToPreviousLesson"
        />
      </main>
    </div>
  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
