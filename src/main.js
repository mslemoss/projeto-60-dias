/**
 * Ponto de entrada do app. Importa estilos, dados, núcleo e funcionalidades
 * (a ordem de importação preserva a ordem de carga dos scripts originais).
 */

// Ordem importa: vendors primeiro, para os utilitários do Tailwind virem por último
// na cascata (como no CDN anterior) e vencerem o line-height dos ícones Phosphor.
import "./vendor.js";
import "./styles/main.css";

import "./data/exercises.js";
import "./data/progression-rules.js";
import "./data/videos.js";
import "./data/biomechanical-profiles.js";
import "./data/substitutions.js";
import "./data/workout-modules.js";
import "./data/exercise-guides.js";
import "./core/state.js";
import "./core/storage.js";
import "./core/utils.js";
import "./core/schedule.js";
import "./core/profile.js";
import "./core/theme.js";
import "./core/audio.js";
import "./core/ui.js";
import "./features/workout/header.js";
import "./features/workout/weekly-tracker.js";
import "./features/workout/active-workout.js";
import "./features/workout/cardio.js";
import "./features/workout/set-interactions.js";
import "./features/workout/quick-actions.js";
import "./features/workout/timers.js";
import "./features/workout/swap-modal.js";
import "./features/workout/finish-session.js";
import "./features/modules-tab.js";
import "./features/catalog.js";
import "./features/report/report-tab.js";
import "./features/report/weight-timeline.js";
import "./features/report/backup.js";
import "./features/report/load-chart.js";
import "./features/report/edit-sessions.js";
import "./features/demo/bio-svg.js";
import "./features/demo/biomechanics.js";
import "./features/demo/demo-modal.js";
import "./features/wizard.js";
import "./features/hiit.js";
import "./features/cloud-sync.js";
import "./features/pwa.js";
import "./features/admin-audit.js";
import "./app.js";

// Ações chamadas pelo HTML (data-onclick="...") e o ouvinte único que as dispara
import "./expose-globals.js";
import { installDialogA11y } from "./core/a11y.js";
import { installDomActions } from "./core/dom-actions.js";

installDomActions();
installDialogA11y();
