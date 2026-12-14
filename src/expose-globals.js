/**
 * Ponte para o HTML: registra as funções que os atributos data-onclick / data-onchange /
 * data-oninput / data-onerror podem chamar (ver src/core/dom-actions.js). Nada vai para o `window`.
 * Ao criar um novo handler no HTML, exporte a função e adicione-a aqui.
 */

import { registerActions } from "./core/dom-actions.js";
import {
  forceCloudSyncNow,
  handleEmailCloudSyncLogin,
  handleGoogleAuthAction,
  closeCloudLoginModal,
  logoutOrSwitchAccount,
  saveQuickProfileMeasures
} from "./features/cloud-sync.js";
import {
  closePwaInstallModal,
  openPwaInstallModal,
  triggerNativePwaInstall
} from "./features/pwa.js";
import { imageFailedShowNext, imageFallbackPlaceholder } from "./features/demo/image-fallbacks.js";
import {
  toggleSound
} from "./core/audio.js";
import {
  applyThemePreset,
  resetUserThemeDefaults,
  setUserThemeOption
} from "./core/theme.js";
import {
  closeCustomDialog,
  switchTab
} from "./core/ui.js";
import {
  changeAdminAuditPage,
  clearAdminAuditFlags,
  closeAdminAuditModal,
  copyAdminAuditTxt,
  exportAdminAuditTxt,
  openAdminAuditModal,
  renderAdminAuditList,
  toggleAdminAuditFlag,
  toggleAdminInlineVideo,
  updateAdminAuditNote
} from "./features/admin-audit.js";
import {
  saveQuickCatalogWeight
} from "./features/catalog.js";
import {
  closeDemoModal,
  forceInlineYoutubeIframe,
  openDemoModal,
  resetCustomVideoForExercise,
  saveCustomVideoForExercise,
  setBioSpeed,
  switchDemoBisetPart,
  switchDemoView,
  toggleCustomVideoInput
} from "./features/demo/demo-modal.js";
import {
  onHiitCustomConfigChange,
  randomizeHiitSelection,
  selectTabataBlocks,
  setHiitMode,
  skipHiitStep,
  startHiitWorkout,
  stopHiitWorkout,
  toggleHiitExercise,
  togglePauseHiit
} from "./features/hiit.js";
import {
  selectModuleAndGo
} from "./features/modules-tab.js";
import {
  confirmClearAllData,
  confirmReconfigureProgressionTrack,
  exportBackupJSON,
  importBackupFromFile,
  importBackupFromText
} from "./features/report/backup.js";
import {
  closeEditWorkoutModal,
  confirmDeleteWorkoutSession,
  openEditWorkoutModal,
  saveEditedWorkoutSession
} from "./features/report/edit-sessions.js";
import {
  addExerciseLoadPointFromChart,
  renderExerciseLoadProgressionChart
} from "./features/report/load-chart.js";
import {
  renderHistoryTab
} from "./features/report/report-tab.js";
import {
  addNewBodyWeightEntry,
  deleteWeightTimelineEntry
} from "./features/report/weight-timeline.js";
import {
  closeOnboardingWizard,
  finishOnboardingWizard,
  goToWizardStep,
  openOnboardingWizard,
  selectWizardGender,
  selectWizardGoal,
  selectWizardLevel,
  selectWizardStartDay,
  toggleProfileWeekday,
  toggleWizardWeekday,
  updateWizardBmiPreview
} from "./features/wizard.js";
import {
  stepSetWeight,
  toggleCollapseCard,
  toggleFocusMode
} from "./features/workout/active-workout.js";
import {
  toggleCardioCheck
} from "./features/workout/cardio.js";
import {
  confirmResetDay,
  finishWorkoutSession
} from "./features/workout/finish-session.js";
import {
  confirmCancelWorkoutClock,
  startWorkoutSession
} from "./features/workout/session-clock.js";
import {
  bumpAllSetsWeight,
  completeAllSetsForSlot,
  copyFirstSetWeightToAll,
  scrollToNextPendingExercise,
  toggleWakeLock
} from "./features/workout/quick-actions.js";
import {
  handleDayChange,
  handleSetInputChange,
  lockTodayPreview,
  toggleSetCheck,
  unlockNextDayPreview
} from "./features/workout/set-interactions.js";
import {
  closeSwapModal,
  openSwapModal,
  renderSwapAllList,
  restoreOriginalExercise,
  selectSubstitution
} from "./features/workout/swap-modal.js";
import {
  adjustTimer,
  startExerciseExecutionTimer,
  startRestTimer,
  stopTimer,
  togglePauseTimer
} from "./features/workout/timers.js";

registerActions({
  forceCloudSyncNow,
  handleGoogleAuthAction,
  closeCloudLoginModal,
  saveQuickProfileMeasures,
  logoutOrSwitchAccount,
  handleEmailCloudSyncLogin,
  openPwaInstallModal,
  closePwaInstallModal,
  triggerNativePwaInstall,
  imageFallbackPlaceholder,
  imageFailedShowNext,
  addExerciseLoadPointFromChart,
  addNewBodyWeightEntry,
  adjustTimer,
  applyThemePreset,
  bumpAllSetsWeight,
  changeAdminAuditPage,
  clearAdminAuditFlags,
  closeAdminAuditModal,
  closeCustomDialog,
  closeDemoModal,
  closeEditWorkoutModal,
  closeOnboardingWizard,
  closeSwapModal,
  completeAllSetsForSlot,
  confirmCancelWorkoutClock,
  confirmClearAllData,
  confirmDeleteWorkoutSession,
  confirmReconfigureProgressionTrack,
  confirmResetDay,
  copyAdminAuditTxt,
  copyFirstSetWeightToAll,
  deleteWeightTimelineEntry,
  exportAdminAuditTxt,
  exportBackupJSON,
  finishOnboardingWizard,
  finishWorkoutSession,
  startWorkoutSession,
  forceInlineYoutubeIframe,
  goToWizardStep,
  handleDayChange,
  handleSetInputChange,
  importBackupFromFile,
  importBackupFromText,
  lockTodayPreview,
  onHiitCustomConfigChange,
  openAdminAuditModal,
  openDemoModal,
  openEditWorkoutModal,
  openOnboardingWizard,
  openSwapModal,
  randomizeHiitSelection,
  renderAdminAuditList,
  renderExerciseLoadProgressionChart,
  renderHistoryTab,
  renderSwapAllList,
  resetCustomVideoForExercise,
  resetUserThemeDefaults,
  restoreOriginalExercise,
  saveCustomVideoForExercise,
  saveEditedWorkoutSession,
  saveQuickCatalogWeight,
  scrollToNextPendingExercise,
  selectModuleAndGo,
  selectSubstitution,
  selectTabataBlocks,
  selectWizardGender,
  selectWizardGoal,
  selectWizardLevel,
  selectWizardStartDay,
  setBioSpeed,
  setHiitMode,
  setUserThemeOption,
  skipHiitStep,
  startExerciseExecutionTimer,
  startHiitWorkout,
  startRestTimer,
  stepSetWeight,
  stopHiitWorkout,
  stopTimer,
  switchDemoBisetPart,
  switchDemoView,
  switchTab,
  toggleAdminAuditFlag,
  toggleAdminInlineVideo,
  toggleCardioCheck,
  toggleCollapseCard,
  toggleCustomVideoInput,
  toggleFocusMode,
  toggleHiitExercise,
  togglePauseHiit,
  togglePauseTimer,
  toggleProfileWeekday,
  toggleSetCheck,
  toggleSound,
  toggleWakeLock,
  toggleWizardWeekday,
  unlockNextDayPreview,
  updateAdminAuditNote,
  updateWizardBmiPreview
});
