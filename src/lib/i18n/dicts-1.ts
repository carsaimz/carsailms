// Carsai Academy — v2.158 (DJ): shim de compatibilidade — os dicionários vivem agora
// em módulos próprios (dict-*.ts) para o cliente carregar só o idioma activo.
// O servidor (páginas SSR: /status, /t, /press, error/not-found) continua a
// importar tudo através de ./dicts.
export { PT } from './dict-pt'
export { EN } from './dict-en'
export { ES } from './dict-es'
