import { defineStore } from 'pinia';
import { ref, computed, watch, toRef } from 'vue';
import { kanjiN5Data } from '../data/kanji';
import { kanjiN4Data } from '../data/kanjiN4';
import { playCorrectSound, playIncorrectSound } from '../utils/battleSoundManager';
import { 
  checkIsCorrect, 
  checkIsTypo, 
  checkIsMeaningCorrect, 
  checkIsMeaningTypo, 
  checkIsJapaneseCorrect, 
  checkIsJapaneseTypo, 
  checkIsWrongModeInput,
  getFallbackLocalPool, 
  buildRepeatedQuestion 
} from '../utils/quizHelpers';
import { submitLeaderboardScore } from '../services/leaderboardService';
import { useGoalsStore } from './goalsStore';
import { useMasteryStore } from './masteryStore';
import { useLessonStore } from './lessonStore';
import { useHitunganStore } from './hitunganStore';
import { prepareStandardQuestions, prepareWeakItemsQuestions } from '../utils/quizSessionBuilder';
import { useQuizPreview } from '../composables/useQuizPreview';
import { useKanjiLessonPanel } from '../composables/useKanjiLessonPanel';
import { useBadgeStore } from './badgeStore';
import { extractKanjiFromWord, prefetchKanjiForSession } from '../services/kanjiInfoService';

export const useQuizStore = defineStore('quiz', () => {
  const masteryStore = useMasteryStore();
  const lessonStore = useLessonStore();
  const hitunganStore = useHitunganStore();

  const isLoading = ref(false);
  const sentenceStats = ref<{ wpm: number; cpm: number; accuracy: number; errorCount: number; totalKeystrokes: number } | null>(null);

  // ── Quiz Configuration State ────────────────────────────────
  const questionType = ref('hiragana');
  const quizLevel = ref<'basic' | 'n5'>('basic');
  const targetDurationMinutes = ref<number>(1);
  const selectedKanaCategory = ref<'all' | 'basic' | 'dakuten' | 'combination'>('all');
  const selectedWordLessonNumber = ref<number | null>(null);
  const selectedMode = ref<'multiple_choice' | 'keyboard_typing' | 'writing' | 'sentence_typing' | 'hitungan' | 'kana_mixed' | 'particle' | 'conjugation'>('multiple_choice');
  
  const activeQuestionMode = computed<'multiple_choice' | 'keyboard_typing' | 'writing' | 'sentence_typing' | 'hitungan' | 'particle' | 'conjugation'>(() => {
    if (selectedMode.value === 'kana_mixed') {
      return (currentQuestion.value?.questionMode as any) || 'multiple_choice';
    }
    return selectedMode.value;
  });

  const isTypingMode = computed(() => 
    activeQuestionMode.value === 'keyboard_typing' || 
    quizLevel.value === 'n5' || 
    ['words', 'words_meaning', 'meaning_to_words', 'words_mixed'].includes(questionType.value) || 
    questionType.value === 'sentences' || 
    questionType.value === 'renshuu' || 
    questionType.value === 'kaiwa'
  );

  // ── Kanji Lesson Panel ──────────────────────────────────────
  const {
    selectedKanjiLessonNumber,
    activeKanjiLessonNumber,
    currentKanjiLessonLabel,
    currentKanjiLessonStats
  } = useKanjiLessonPanel(masteryStore.getMasteryStreak);

  // ── Quiz Session State ──────────────────────────────────────
  const userInput = ref('');
  const showReadingHint = ref(false);
  const isReadingHintAutoOpened = ref(false);
  const showMeaningHint = ref(false);
  const isMeaningHintAutoOpened = ref(false);
  const currentQuestionIndex = ref(0);
  const score = ref(0);
  const questions = ref<any[]>([]);
  const currentQuestion = computed(() => questions.value[currentQuestionIndex.value] || null);

  const activeQuestionType = computed<'words' | 'words_meaning' | 'meaning_to_words' | string>(() => {
    return currentQuestion.value?.questionType || questionType.value;
  });

  const openMeaningHint = () => {
    showMeaningHint.value = true;
    isMeaningHintAutoOpened.value = false;
  };

  const openReadingHint = () => {
    showReadingHint.value = true;
    isReadingHintAutoOpened.value = false;
  };

  const initQuestionHints = () => {
    showReadingHint.value = false;
    showMeaningHint.value = false;
    isReadingHintAutoOpened.value = false;
    isMeaningHintAutoOpened.value = false;

    const current = currentQuestion.value;
    if (!current || !isTypingMode.value) return;

    // Cek apakah kosakata berstatus 'Baru Mulai' (streak 0) atau 'Proses' (streak 1-2)
    const streak = masteryStore.getMasteryStreak(current.character);
    const isNewOrLearning = streak < 3;

    if (!isNewOrLearning) {
      // Kata sudah Kuasai / Mahkota (streak >= 3), semua petunjuk tetap tertutup
      return;
    }

    const effectiveType = activeQuestionType.value;

    if (effectiveType === 'meaning_to_words') {
      // Di konversi Indonesia -> Jepang, terdapat 2 petunjuk visual:
      // 1. Kiri: Dengar Pelafalan (audio speech)
      // 2. Kanan: Petunjuk Huruf (Awal: す / S...)
      // Karena ada 2 petunjuk, petunjuk paling kanan (Petunjuk Huruf) selalu otomatis terbuka
      showReadingHint.value = true;
      isReadingHintAutoOpened.value = true;
    } else if (effectiveType === 'words') {
      // Di konversi Jepang -> Romaji, terdapat 2 petunjuk visual:
      // 1. Kiri: Reading Hint
      // 2. Kanan: Petunjuk Arti
      // Karena ada 2 petunjuk, petunjuk paling kanan (Petunjuk Arti) selalu otomatis terbuka
      showMeaningHint.value = true;
      isMeaningHintAutoOpened.value = true;
    } else if (effectiveType === 'words_meaning') {
      // Di konversi Jepang -> Indonesia:
      // Hanya ada 1 petunjuk (Reading Hint), karena Petunjuk Arti disembunyikan.
      // Sesuai aturan "kecuali hanya ada 1 hints di konversi apapun", petunjuk tetap tertutup!
      showReadingHint.value = false;
      showMeaningHint.value = false;
    }
  };

  const initialQuestionCount = ref<number>(0);
  const selectedAnswer = ref<string | null>(null);
  const isAnswerCorrect = ref<boolean | null>(null);
  const isAnswerTypo = ref<boolean>(false);
  const quizCompleted = ref(false);
  const startTime = ref(0);
  const endTime = ref(0);
  const newRecordAchieved = ref(false);
  const newRecordMessage = ref('');
  const levelBeforeQuiz = ref(1);
  const showLevelUpScreen = ref(false);
  const quizLesson = ref<string>('Pelajaran 1');
  const speedAchievement = ref<{ timeSavedSeconds: number; bonusPoints: number; isFaster: boolean; rankText: string; } | null>(null);
  const userAnswers = ref<any[]>([]);

  // ── Smart Intercept State (Anti-Salah Mode) ────────────────
  const interceptWarningMessage = ref<string>('');
  const isInputShaking = ref<boolean>(false);

  const triggerInputShake = (message?: string) => {
    if (message) {
      interceptWarningMessage.value = message;
    }
    isInputShaking.value = true;
    setTimeout(() => {
      isInputShaking.value = false;
    }, 500);
  };

  const clearInterceptWarning = () => {
    interceptWarningMessage.value = '';
  };

  const masteredChars = ref<Record<string, boolean>>({});
  const attemptedChars = ref<Record<string, boolean>>({});
  const firstTryCorrectCount = ref<number>(0);
  const sessionCharAttempts = ref<Record<string, { attempts: number; failed: boolean; initialStreak: number; streakEvaluated: boolean }>>({});

  // ── Wave Preview Composable ─────────────────────────────────
  const {
    previewMode,
    justClosedPreview,
    previewClosedTimestamp,
    previewedItems,
    fullWaveBatches,
    currentWaveIndex,
    isWavePreviewActive,
    currentWaveItems,
    microPreviewItem,
    showMicroPreviewModal,
    completeWavePreview,
    completeMicroPreview
  } = useQuizPreview(masteryStore, () => {
    startTime.value = Date.now();
    initQuestionHints();
  });

  const initHitunganSession = (totalQuestions: number = 10) => {
    selectedMode.value = 'hitungan';
    currentQuestionIndex.value = 0;
    initialQuestionCount.value = totalQuestions;
    score.value = 0;
    userAnswers.value = [];
    quizCompleted.value = false;
    hitunganStore.isHitunganFinished = false;
  };

  const resetQuizSessionState = async (targetDuration: number, type: string, level: 'basic' | 'n5') => {
    isLoading.value = true;
    questionType.value = type;
    quizLevel.value = level;
    targetDurationMinutes.value = targetDuration;
    currentQuestionIndex.value = 0;
    score.value = 0;
    quizCompleted.value = false;
    selectedAnswer.value = null;
    isAnswerCorrect.value = null;
    isAnswerTypo.value = false;
    userAnswers.value = [];
    userInput.value = '';
    showReadingHint.value = false;
    showMeaningHint.value = false;
    isReadingHintAutoOpened.value = false;
    isMeaningHintAutoOpened.value = false;
    questions.value = [];
    startTime.value = Date.now();
    endTime.value = 0;
    newRecordAchieved.value = false;
    newRecordMessage.value = '';
    levelBeforeQuiz.value = masteryStore.currentUserLevel;
    showLevelUpScreen.value = false;
    speedAchievement.value = null;
    masteredChars.value = {};
    attemptedChars.value = {};
    firstTryCorrectCount.value = 0;
    masteryStore.latestTierTransition = null;
    masteryStore.sessionTierChanges = [];
    sessionCharAttempts.value = {};

    lessonStore.resetLessonSession();
  };

  // ── Start Quiz Gameplay ─────────────────────────────────────
  const startQuiz = async (
    targetDuration: number = 1,
    type: string = 'hiragana',
    level: 'basic' | 'n5' = 'basic',
    kanaCategory: 'all' | 'basic' | 'dakuten' | 'combination' = selectedKanaCategory.value
  ) => {
    selectedKanaCategory.value = kanaCategory;
    await resetQuizSessionState(targetDuration, type, level);

    if (type === 'kaiwa') {
      const data = await lessonStore.startKaiwaSession(lessonStore.currentLessonNumber);
      initialQuestionCount.value = data.lines.length;
      isLoading.value = false;
      return;
    }

    if (type === 'renshuu') {
      const sessionData = await lessonStore.startRenshuuSession(lessonStore.currentLessonNumber);
      initialQuestionCount.value = sessionData.questions.length;
      isLoading.value = false;
      return;
    }

    const res = await prepareStandardQuestions({
      targetDuration,
      type,
      level,
      selectedKanaCategory: selectedKanaCategory.value,
      selectedKanjiLessonNumber: selectedKanjiLessonNumber.value,
      activeKanjiLessonNumber: activeKanjiLessonNumber.value,
      selectedWordLessonNumber: selectedWordLessonNumber.value,
      getMasteryStreak: masteryStore.getMasteryStreak,
      userStreaks: masteryStore.userStreaks,
      introducedChars: masteryStore.introducedChars,
      currentLessonNumber: lessonStore.currentLessonNumber,
      isWordSkipped: masteryStore.isWordSkipped,
      sessionMode: selectedMode.value
    });

    questions.value = res.questions;
    previewMode.value = res.previewMode;
    isWavePreviewActive.value = res.isWavePreviewActive;
    currentWaveItems.value = res.currentWaveItems;
    currentWaveIndex.value = 0;
    initialQuestionCount.value = res.initialQuestionCount;
    isLoading.value = false;
    initQuestionHints();

    // Prefetch kanji sesi aktif ke IndexedDB via 1 batch query
    const sessionKanjis = res.questions.flatMap(q => extractKanjiFromWord(q.character || ''));
    if (sessionKanjis.length > 0) {
      prefetchKanjiForSession(sessionKanjis);
    }
  };

  const startLessonKotobaQuiz = async (
    lessonNumber: number,
    duration: number = 1,
    subType: 'words_mixed' | 'words' | 'words_meaning' | 'meaning_to_words' = 'words_mixed'
  ) => {
    selectedWordLessonNumber.value = lessonNumber;
    selectedMode.value = 'sentence_typing';
    await startQuiz(duration, subType, 'n5', selectedKanaCategory.value);
  };

  const startLessonConjugationQuiz = async (
    lessonNumber: number,
    mode: 'verb' | 'adjective' | 'casual' | 'mixed' = 'verb',
    formFilter: string = 'random',
    count: number = 10
  ) => {
    selectedMode.value = 'conjugation';
    quizCompleted.value = false;
    isLoading.value = false;
    const { useConjugationQuizStore } = await import('./conjugationQuizStore');
    const conjugationStore = useConjugationQuizStore();
    conjugationStore.initSession(mode, formFilter, count, lessonNumber);
  };

  const startWeakItemsQuiz = async (
    targetDuration: number = 1,
    type: string = 'hiragana',
    level: 'basic' | 'n5' = 'basic',
    kanaCategory: 'all' | 'basic' | 'dakuten' | 'combination' = selectedKanaCategory.value
  ) => {
    selectedKanaCategory.value = kanaCategory;
    await resetQuizSessionState(targetDuration, type, level);

    const res = await prepareWeakItemsQuestions({
      targetDuration,
      type,
      level,
      selectedKanaCategory: selectedKanaCategory.value,
      getMasteryStreak: masteryStore.getMasteryStreak,
      introducedChars: masteryStore.introducedChars,
      currentLessonNumber: lessonStore.currentLessonNumber,
      isWordSkipped: masteryStore.isWordSkipped,
      sessionMode: selectedMode.value
    });

    questions.value = res.questions;
    initialQuestionCount.value = res.initialQuestionCount;
    isLoading.value = false;
    initQuestionHints();

    const sessionKanjis = res.questions.flatMap(q => extractKanjiFromWord(q.character || ''));
    if (sessionKanjis.length > 0) {
      prefetchKanjiForSession(sessionKanjis);
    }
  };

  const options = computed(() => {
    if (!currentQuestion.value || isTypingMode.value) return [];
    const correctRomaji = currentQuestion.value.romaji;
    const correctRomajis = Array.isArray(correctRomaji) ? correctRomaji : [correctRomaji];

    let poolData = getFallbackLocalPool(questionType.value, quizLevel.value);
    if (['hiragana', 'katakana', 'mix'].includes(questionType.value) && selectedKanaCategory.value !== 'all') {
      const filtered = poolData.filter(w => w.type === selectedKanaCategory.value);
      if (filtered.length >= 6) poolData = filtered;
    }

    // Contextual distractors for Vocabulary mode if sub_category is present
    let incorrectOptions: string[] = [];
    if (questionType.value === 'words' && currentQuestion.value.sub_category) {
      const currentSubCat = currentQuestion.value.sub_category;
      const themeCandidates = poolData.filter(
        (w: any) => w.sub_category === currentSubCat &&
        !(Array.isArray(w.romaji) ? w.romaji : [w.romaji]).some((r: string) => correctRomajis.includes(r))
      );
      const themePool: string[] = themeCandidates.flatMap((w: any) => Array.isArray(w.romaji) ? w.romaji : [w.romaji]);
      const uniqueThemeDistractors = Array.from(new Set(themePool.filter((r: string) => !correctRomajis.includes(r)))).sort(() => 0.5 - Math.random());
      incorrectOptions = uniqueThemeDistractors.slice(0, 5);
    }

    // Fill remaining slots with general pool candidates if needed
    if (incorrectOptions.length < 5) {
      const generalPool: string[] = poolData.flatMap((w: any) => Array.isArray(w.romaji) ? w.romaji : [w.romaji]);
      const remainingCandidates = Array.from(
        new Set(generalPool.filter((r: string) => !correctRomajis.includes(r) && !incorrectOptions.includes(r)))
      ).sort(() => 0.5 - Math.random());
      incorrectOptions = [...incorrectOptions, ...remainingCandidates.slice(0, 5 - incorrectOptions.length)];
    }

    return [...incorrectOptions, correctRomajis[0]].sort(() => 0.5 - Math.random());
  });

  // ── Answer Submission & Scoring ─────────────────────────────
  const submitAnswer = (romaji: string) => {
    if (quizCompleted.value || selectedAnswer.value !== null) return;
    const current = currentQuestion.value;

    // Smart Intercept: Cegah salah mode (misal ketik Romaji di mode Arti Indonesia)
    if (current && isTypingMode.value && romaji.trim() !== '') {
      const wrongModeCheck = checkIsWrongModeInput(romaji, activeQuestionType.value, current);
      if (wrongModeCheck.isWrongMode) {
        triggerInputShake(wrongModeCheck.message);
        return; // Jangan submit, jangan kurangi streak atau ubah skor!
      }
    }

    clearInterceptWarning();
    const userAnswerClean = romaji.trim().toLowerCase();
    let isCorrectVal = false, isTypo = false;

    if (current) {
      const effectiveType = activeQuestionType.value;
      if (effectiveType === 'words_meaning') {
        isCorrectVal = checkIsMeaningCorrect(userAnswerClean, (current as any).meaning || '');
        isTypo = isTypingMode.value && !isCorrectVal && checkIsMeaningTypo(userAnswerClean, (current as any).meaning || '');
      } else if (effectiveType === 'meaning_to_words') {
        isCorrectVal = checkIsJapaneseCorrect(userAnswerClean, current);
        isTypo = isTypingMode.value && !isCorrectVal && checkIsJapaneseTypo(userAnswerClean, current);
      } else {
        isCorrectVal = checkIsCorrect(userAnswerClean, current.romaji);
        isTypo = isTypingMode.value && !isCorrectVal && checkIsTypo(userAnswerClean, current.romaji);
      }

      let hintsUsed = 0;
      if (showMeaningHint.value && !isMeaningHintAutoOpened.value) hintsUsed++;
      if (showReadingHint.value && !isReadingHintAutoOpened.value) hintsUsed++;

      const isInitialRound = currentQuestionIndex.value < initialQuestionCount.value;

      let pointsEarned = 0;
      let basePoints = 4;
      if (hintsUsed === 1) basePoints = 3;
      else if (hintsUsed >= 2) basePoints = 2;

      if (isCorrectVal) {
        playCorrectSound();
        pointsEarned = basePoints;
        masteredChars.value[current.character] = true;
        if (isInitialRound) {
          firstTryCorrectCount.value++;
        }
      } else if (isTypo) {
        playCorrectSound();
        pointsEarned = Math.max(1, basePoints - 1);
        delete masteredChars.value[current.character];
        if (isInitialRound) {
          firstTryCorrectCount.value++;
        }
      } else {
        playIncorrectSound();
        pointsEarned = 0;
        delete masteredChars.value[current.character];
      }

      score.value += pointsEarned;
      selectedAnswer.value = romaji;
      isAnswerCorrect.value = isCorrectVal;
      isAnswerTypo.value = isTypo;

      const charKey = current.character;
      const oldStreak = masteryStore.userStreaks[charKey] || 0;

      if (!sessionCharAttempts.value[charKey]) {
        sessionCharAttempts.value[charKey] = {
          attempts: 1,
          failed: !isCorrectVal && !isTypo,
          initialStreak: oldStreak,
          streakEvaluated: false
        };
      } else {
        sessionCharAttempts.value[charKey].attempts++;
        if (!isCorrectVal && !isTypo) {
          sessionCharAttempts.value[charKey].failed = true;
        }
      }

      const isWordOrKanji = ['words', 'words_meaning', 'meaning_to_words', 'words_mixed'].includes(questionType.value) || ['words', 'words_meaning', 'meaning_to_words'].includes(effectiveType) || current.type === 'word' || current.type === 'kanji';
      masteryStore.recordAnswerStreak(
        charKey,
        isWordOrKanji,
        isCorrectVal,
        pointsEarned,
        sessionCharAttempts.value[charKey],
        isTypo
      );

      const goalsStore = useGoalsStore();
      import('./authStore').then(({ useAuthStore }) => {
        const authStore = useAuthStore();
        goalsStore.recordAnswer(1, 0, authStore.user?.id);
      });

      userAnswers.value.push({
        character: current.character,
        correctRomaji: effectiveType === 'words_meaning'
          ? ((current as any).meaning || '')
          : (Array.isArray(current.romaji) ? current.romaji.join(' / ') : current.romaji),
        userRomaji: romaji || '(skipped)',
        isCorrect: isCorrectVal,
        kana: (current as any).kana,
        meaning: (current as any).meaning,
        pointsEarned,
        maxPoints: 4,
        isTypo,
        hintsUsed,
        isInitialRound
      });

      if (!isCorrectVal && !isTypo) {
        questions.value = [...questions.value, buildRepeatedQuestion(current)];
      }
    }
  };

  const submitToLeaderboard = async (submissionScore: number = score.value) => {
    const { useAuthStore } = await import('./authStore');
    const authStore = useAuthStore();
    if (!authStore.user) return;

    const durationSeconds = (endTime.value - startTime.value) / 1000;
    const { isNewRecord, recordMessage } = await submitLeaderboardScore({
      userId: authStore.user.id,
      username: authStore.displayUsername || 'Anonymous',
      submissionScore,
      durationSeconds,
      questionType: questionType.value,
      quizLevel: quizLevel.value
    });
    if (isNewRecord) {
      newRecordAchieved.value = true;
      if (recordMessage) newRecordMessage.value = recordMessage;
    }
  };

  const finishQuiz = () => {
    endTime.value = Date.now();
    const durationSeconds = Math.round((endTime.value - startTime.value) / 1000);
    const timeSavedSeconds = (targetDurationMinutes.value * 60) - durationSeconds;
    const finalSubmissionScore = score.value + (timeSavedSeconds > 0 ? Math.round(timeSavedSeconds * 0.5) : 0);

    if (timeSavedSeconds > 0) {
      const bonusPoints = Math.round(timeSavedSeconds * 0.5);
      let rankText = timeSavedSeconds >= 60 ? 'Speed Demon!' : timeSavedSeconds >= 30 ? 'Lightning Fast!' : 'Selesai Lebih Cepat!';
      speedAchievement.value = { timeSavedSeconds, bonusPoints, isFaster: true, rankText };
    } else {
      speedAchievement.value = { timeSavedSeconds: 0, bonusPoints: 0, isFaster: false, rankText: 'Steady & Consistent' };
    }

    submitToLeaderboard(finalSubmissionScore);

    // Auto-sync mastery streaks at end of quiz
    import('./authStore').then(({ useAuthStore }) => {
      const authStore = useAuthStore();
      if (authStore.user) {
        masteryStore.syncWithServer(authStore.user.id).catch(err => {
          console.warn('Auto-sync at finishQuiz failed:', err);
        });
      }
    });

    const goalsStore = useGoalsStore();
    goalsStore.checkAndTriggerCelebration();

    const badgeStore = useBadgeStore();
    if (selectedWordLessonNumber.value) {
      lessonStore.setCategoryCompleted(selectedWordLessonNumber.value, 'vocab', true);
    }
    badgeStore.syncWithMasteryLevel();
    if (badgeStore.hasUnclaimedLevels) {
      showLevelUpScreen.value = true;
    } else {
      quizCompleted.value = true;
    }
  };

  const masteredCount = computed(() => Object.keys(masteredChars.value).length);

  const nextQuestion = () => {
    clearInterceptWarning();
    selectedAnswer.value = null;
    isAnswerCorrect.value = null;
    isAnswerTypo.value = false;
    userInput.value = '';
    showReadingHint.value = false;
    showMeaningHint.value = false;
    isReadingHintAutoOpened.value = false;
    isMeaningHintAutoOpened.value = false;
    masteryStore.latestTierTransition = null;

    const totalAnswered = userAnswers.value.length;
    const isSessionComplete = totalAnswered >= initialQuestionCount.value;

    if (currentQuestionIndex.value < questions.value.length - 1) {
      currentQuestionIndex.value++;
      initQuestionHints();
    } else if (isSessionComplete || masteredCount.value >= initialQuestionCount.value) {
      finishQuiz();
    } else {
      const unmastered = questions.value.filter(q => !masteredChars.value[q.character]);
      if (unmastered.length > 0) {
        questions.value = [...questions.value, ...unmastered.map(q => ({ ...q, questionReason: 'repeat', reasonLabel: 'Babak Perbaikan: Ulang Sampai Benar', isFirstAppearance: false }))];
        currentQuestionIndex.value++;
        initQuestionHints();
      } else {
        finishQuiz();
      }
    }
  };

  watch(
    () => [currentQuestionIndex.value, questions.value],
    () => {
      if (!quizCompleted.value && currentQuestion.value) {
        initQuestionHints();
      }
    }
  );

  const restartQuiz = async () => {
    if (selectedMode.value === 'particle') {
      const { useParticleQuizStore } = await import('./particleQuizStore');
      const particleStore = useParticleQuizStore();
      particleStore.restartQuiz();
      quizCompleted.value = false;
      return;
    }
    if (selectedMode.value === 'conjugation') {
      const { useConjugationQuizStore } = await import('./conjugationQuizStore');
      const conjugationStore = useConjugationQuizStore();
      conjugationStore.restartQuiz();
      quizCompleted.value = false;
      return;
    }
    await startQuiz(targetDurationMinutes.value, questionType.value, quizLevel.value, selectedKanaCategory.value);
  };

  const progressStep = computed(() => {
    const total = initialQuestionCount.value || 1;
    let step = 0;
    for (const ans of userAnswers.value) {
      if (ans.isCorrect || ans.isTypo) {
        step = Math.min(total, step + 1);
      } else {
        step = Math.max(0, step - 1);
      }
    }
    return step;
  });

  const progress = computed(() => {
    if (quizCompleted.value) return 100;
    const total = initialQuestionCount.value || 1;
    return Math.min(100, Math.round((progressStep.value / total) * 100));
  });

  const finalScore = computed(() => {
    const total = initialQuestionCount.value || 1;
    return Math.min(100, Math.round((firstTryCorrectCount.value / total) * 100));
  });

  const isMistakeRound = computed(() => currentQuestionIndex.value >= initialQuestionCount.value);

  const reportAnswers = computed(() => {
    return userAnswers.value;
  });

  const finishSentenceQuiz = (stats: { wpm: number; cpm: number; accuracy: number; errorCount: number; totalKeystrokes: number }) => {
    sentenceStats.value = stats;
    firstTryCorrectCount.value = Math.round((stats.accuracy / 100) * (initialQuestionCount.value || 1));
    score.value = Math.round(stats.accuracy);
    finishQuiz();
  };

  const finishParticleQuiz = (particleResults: {
    score: number;
    accuracy: number;
    answers: Array<{
      character: string;
      meaning: string;
      userRomaji: string;
      correctRomaji: string;
      isCorrect: boolean;
      pointsEarned: number;
    }>;
  }) => {
    score.value = particleResults.score;
    initialQuestionCount.value = particleResults.answers.length;
    firstTryCorrectCount.value = particleResults.answers.filter(a => a.isCorrect).length;
    userAnswers.value = particleResults.answers.map(a => ({
      ...a,
      timeTaken: 2,
      hintsUsed: 0,
      isTypo: false,
      isInitialRound: true
    }));
    finishQuiz();
  };

  const finishConjugationQuiz = (conjugationResults: {
    score: number;
    accuracy: number;
    initialQuestionCount?: number;
    answers: Array<{
      character: string;
      meaning: string;
      userRomaji: string;
      correctRomaji: string;
      isCorrect: boolean;
      pointsEarned: number;
      isInitialRound?: boolean;
    }>;
  }) => {
    score.value = conjugationResults.score;
    initialQuestionCount.value = conjugationResults.initialQuestionCount ?? conjugationResults.answers.filter(a => a.isInitialRound !== false).length;
    firstTryCorrectCount.value = conjugationResults.answers.filter(a => a.isInitialRound !== false && a.isCorrect).length;
    userAnswers.value = conjugationResults.answers.map(a => ({
      ...a,
      timeTaken: 2,
      hintsUsed: 0,
      isTypo: false,
      isInitialRound: a.isInitialRound ?? true
    }));
    finishQuiz();
  };

  return {
    // Configuration & Meta
    isLoading,
    quizLevel,
    questionType,
    selectedKanaCategory,
    selectedMode,
    activeQuestionMode,
    isTypingMode,
    userInput,
    showReadingHint,
    isReadingHintAutoOpened,
    openReadingHint,
    showMeaningHint,
    isMeaningHintAutoOpened,
    openMeaningHint,
    initQuestionHints,

    // Smart Intercept (Anti-Salah Mode)
    interceptWarningMessage,
    isInputShaking,
    triggerInputShake,
    clearInterceptWarning,

    // Active Quiz Session
    currentQuestionIndex,
    score,
    questions,
    selectedAnswer,
    isAnswerCorrect,
    isAnswerTypo,
    quizCompleted,
    startTime,
    endTime,
    newRecordAchieved,
    newRecordMessage,
    levelBeforeQuiz,
    showLevelUpScreen,
    quizLesson,
    targetDurationMinutes,
    speedAchievement,
    userAnswers,
    reportAnswers,
    currentQuestion,
    activeQuestionType,
    options,
    progress,
    progressStep,
    finalScore,
    isMistakeRound,
    masteredCount,
    initialQuestionCount,
    firstTryCorrectCount,
    sentenceStats,

    // Kanji Lesson Panels
    selectedKanjiLessonNumber,
    activeKanjiLessonNumber,
    currentKanjiLessonLabel,
    currentKanjiLessonStats,
    kanjiN5Data,
    kanjiN4Data,

    // Wave Preview
    previewMode,
    previewedItems,
    fullWaveBatches,
    currentWaveIndex,
    isWavePreviewActive,
    currentWaveItems,
    microPreviewItem,
    showMicroPreviewModal,
    justClosedPreview,
    previewClosedTimestamp,
    completeWavePreview,
    completeMicroPreview,

    // Core Actions
    startQuiz,
    startLessonKotobaQuiz,
    startLessonConjugationQuiz,
    startWeakItemsQuiz,
    selectedWordLessonNumber,
    submitAnswer,
    finishSentenceQuiz,
    nextQuestion,
    restartQuiz,

    // Delegated to Mastery Store
    userStreaks: toRef(masteryStore, 'userStreaks'),
    introducedChars: toRef(masteryStore, 'introducedChars'),
    latestTierTransition: toRef(masteryStore, 'latestTierTransition'),
    sessionTierChanges: toRef(masteryStore, 'sessionTierChanges'),
    hiraganaMasteryStats: toRef(masteryStore, 'hiraganaMasteryStats'),
    katakanaMasteryStats: toRef(masteryStore, 'katakanaMasteryStats'),
    wordsMasteryStats: toRef(masteryStore, 'wordsMasteryStats'),
    kanjiMasteryStats: toRef(masteryStore, 'kanjiMasteryStats'),
    kanjiN4MasteryStats: toRef(masteryStore, 'kanjiN4MasteryStats'),
    overallMasteryStats: toRef(masteryStore, 'overallMasteryStats'),
    currentUserLevel: toRef(masteryStore, 'currentUserLevel'),
    getMasteryStreak: masteryStore.getMasteryStreak,
    getMasteryTier: masteryStore.getMasteryTier,
    bulkUpdateMasteryTier: masteryStore.bulkUpdateMasteryTier,
    skippedWords: toRef(masteryStore, 'skippedWords'),
    isWordSkipped: masteryStore.isWordSkipped,
    toggleSkipWord: masteryStore.toggleSkipWord,
    bulkSetSkipWords: masteryStore.bulkSetSkipWords,
    loadStreaksFromServer: masteryStore.loadStreaksFromServer,
    loadStreaksFromStorage: masteryStore.loadStreaksFromStorage,
    getLocalStreaks: masteryStore.getLocalStreaks,
    fetchServerStreaks: masteryStore.fetchServerStreaks,
    syncLocalToServer: masteryStore.syncLocalToServer,
    syncWithServer: masteryStore.syncWithServer,
    isSyncing: toRef(masteryStore, 'isSyncing'),
    lastSyncTime: toRef(masteryStore, 'lastSyncTime'),
    applyServerStreaks: masteryStore.applyServerStreaks,

    // Delegated to Lesson Store
    currentLessonNumber: toRef(lessonStore, 'currentLessonNumber'),
    bunkeiList: toRef(lessonStore, 'bunkeiList'),
    kaiwaData: toRef(lessonStore, 'kaiwaData'),
    renshuuSessionQuestions: toRef(lessonStore, 'renshuuSessionQuestions'),
    renshuuProgressStats: toRef(lessonStore, 'renshuuProgressStats'),
    showLessonMaterial: toRef(lessonStore, 'showLessonMaterial'),
    isLessonMaterialCompleted: toRef(lessonStore, 'isLessonMaterialCompleted'),
    loadRenshuuProgress: lessonStore.loadRenshuuProgress,
    recordRenshuuAnswer: lessonStore.recordRenshuuAnswer,

    // Delegated to Hitungan Store
    selectedHitunganWave: toRef(hitunganStore, 'selectedHitunganWave'),
    selectedHitunganDirection: toRef(hitunganStore, 'selectedHitunganDirection'),
    hitunganProgressMap: toRef(hitunganStore, 'hitunganProgressMap'),
    unlockedHitunganWaveKeys: toRef(hitunganStore, 'unlockedHitunganWaveKeys'),
    loadHitunganProgress: hitunganStore.loadHitunganProgress,
    isHitunganFinished: toRef(hitunganStore, 'isHitunganFinished'),
    initHitunganSession,
    finishParticleQuiz,
    finishConjugationQuiz
  };
});