export function buildScenarioPrompt(toy: string, mode: string, theme: string, age: number): string {
  return [
    'Створи добру інтерактивну казку українською мовою для дитини.',
    'Уникай насильства, страшних сцен, реклами та особистих даних.',
    'Поверни JSON із title, start і steps. Кожен крок має id, type та text.',
    'Типи кроків: story і task можуть мати next, choice має choices із label та next.',
    'Усі посилання мають вести до наявних кроків.',
    JSON.stringify({ toy, mode, theme, age }),
  ].join('\n');
}
