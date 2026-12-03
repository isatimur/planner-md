// Printed words on the pages ("Notes", "Priorities"...). Month and weekday
// names come from Intl, so they need no table. A document can override any
// word with its "labels" object.

const EN = {
  week: 'Week',
  month: 'Month',
  notes: 'Notes',
  priorities: 'Priorities',
  schedule: 'Schedule',
  todo: 'To do',
  habits: 'Habits',
  goals: 'Goals',
  goal: 'Goal',
  why: 'Why it matters',
  steps: 'Steps',
  progress: 'Progress',
  dates: 'Dates',
  due: 'Due',
  focus: 'Focus',
  countdown: '{n} days to {label}',
  countdownOne: '1 day to {label}',
  countdownToday: '{label} is today',
};

const TABLE = {
  en: EN,
  de: { week: 'Woche', month: 'Monat', notes: 'Notizen', priorities: 'Prioritäten', schedule: 'Termine', todo: 'Aufgaben', habits: 'Gewohnheiten', goals: 'Ziele', goal: 'Ziel', why: 'Warum es zählt', steps: 'Schritte', progress: 'Fortschritt', dates: 'Daten', due: 'Fällig', focus: 'Fokus', countdown: 'Noch {n} Tage bis {label}', countdownOne: 'Noch 1 Tag bis {label}', countdownToday: '{label} ist heute' },
  fr: { week: 'Semaine', month: 'Mois', notes: 'Notes', priorities: 'Priorités', schedule: 'Horaires', todo: 'À faire', habits: 'Habitudes', goals: 'Objectifs', goal: 'Objectif', why: 'Pourquoi', steps: 'Étapes', progress: 'Progrès', dates: 'Dates', due: 'Pour le', focus: 'Priorité', countdown: '{n} jours avant {label}', countdownOne: '1 jour avant {label}', countdownToday: '{label}, c’est aujourd’hui' },
  es: { week: 'Semana', month: 'Mes', notes: 'Notas', priorities: 'Prioridades', schedule: 'Horario', todo: 'Pendientes', habits: 'Hábitos', goals: 'Metas', goal: 'Meta', why: 'Por qué importa', steps: 'Pasos', progress: 'Progreso', dates: 'Fechas', due: 'Para el', focus: 'Enfoque', countdown: 'Faltan {n} días para {label}', countdownOne: 'Falta 1 día para {label}', countdownToday: '{label} es hoy' },
  pt: { week: 'Semana', month: 'Mês', notes: 'Notas', priorities: 'Prioridades', schedule: 'Horário', todo: 'A fazer', habits: 'Hábitos', goals: 'Metas', goal: 'Meta', why: 'Porque importa', steps: 'Passos', progress: 'Progresso', dates: 'Datas', due: 'Para', focus: 'Foco', countdown: 'Faltam {n} dias para {label}', countdownOne: 'Falta 1 dia para {label}', countdownToday: '{label} é hoje' },
  ru: { week: 'Неделя', month: 'Месяц', notes: 'Заметки', priorities: 'Главное', schedule: 'Расписание', todo: 'Дела', habits: 'Привычки', goals: 'Цели', goal: 'Цель', why: 'Зачем это нужно', steps: 'Шаги', progress: 'Прогресс', dates: 'Даты', due: 'Срок', focus: 'Фокус', countdown: 'До «{label}» дней: {n}', countdownOne: 'До «{label}» остался 1 день', countdownToday: '«{label}» сегодня' },
  ja: { week: '週', month: '月', notes: 'メモ', priorities: '優先事項', schedule: '予定', todo: 'やること', habits: '習慣', goals: '目標', goal: '目標', why: '理由', steps: 'ステップ', progress: '進み具合', dates: '日付', due: '期限', focus: '今週の焦点', countdown: '{label}まであと{n}日', countdownOne: '{label}まであと1日', countdownToday: '今日は{label}' },
  ar: { week: 'الأسبوع', month: 'الشهر', notes: 'ملاحظات', priorities: 'الأولويات', schedule: 'الجدول', todo: 'المهام', habits: 'العادات', goals: 'الأهداف', goal: 'الهدف', why: 'لماذا يهم', steps: 'الخطوات', progress: 'التقدم', dates: 'التواريخ', due: 'الموعد', focus: 'التركيز', countdown: 'باقي {n} يومًا على {label}', countdownOne: 'باقي يوم واحد على {label}', countdownToday: '{label} اليوم' },
};

export const LABEL_KEYS = Object.keys(EN);
export const LABEL_LANGS = Object.keys(TABLE);

/** The labels for a language tag, with the document's overrides on top. */
export function labelsFor(lang, overrides = {}) {
  const base = TABLE[String(lang || 'en').toLowerCase().split('-')[0]] || EN;
  return { ...EN, ...base, ...overrides };
}

/** Fill {n} and {label} in a template. */
export const fill = (template, values) => String(template).replace(/\{(\w+)\}/g, (_, k) => (k in values ? values[k] : `{${k}}`));
