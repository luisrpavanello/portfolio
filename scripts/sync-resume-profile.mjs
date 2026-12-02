import { copyFile, readFile, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const resumeDirectory = resolve(scriptDirectory, '../..');
const resumeFile = resolve(resumeDirectory, 'Resume_Luis_Pavanello.html');
const pdfFile = resolve(resumeDirectory, 'Profile.pdf');
const outputFile = resolve(resumeDirectory, 'portfolio/src/data/resumeProfile.ts');
const outputJsonFile = resolve(resumeDirectory, 'portfolio/public/profile.json');
const outputPdfFile = resolve(resumeDirectory, 'portfolio/public/pdf/resume.pdf');
const require = createRequire(import.meta.url);

try {
  await stat(resumeFile);
  await stat(pdfFile);
} catch {
  console.warn('Resume source files are not available in this checkout; using the committed portfolio profile.');
  process.exit(0);
}

const pdfjsLib = require(resolve(resumeDirectory, 'vendor/pdf.min.js'));
pdfjsLib.GlobalWorkerOptions.workerSrc = resolve(resumeDirectory, 'vendor/pdf.worker.min.js');

function readObjectLiteral(source, name) {
  const declaration = `const ${name}=`;
  const start = source.indexOf(declaration);
  if (start === -1) throw new Error(`Could not find ${name} in Resume_Luis_Pavanello.html.`);

  const objectStart = start + declaration.length;
  let depth = 0;
  let quote = '';
  let escaped = false;

  for (let index = objectStart; index < source.length; index += 1) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      quote = char;
      continue;
    }
    if (char === '{' || char === '[' || char === '(') depth += 1;
    if (char === '}' || char === ']' || char === ')') depth -= 1;
    if (depth === 0 && index > objectStart) {
      return vm.runInNewContext(`(${source.slice(objectStart, index + 1)})`);
    }
  }
  throw new Error(`Could not parse ${name} in Resume_Luis_Pavanello.html.`);
}

async function extractPdfText(file) {
  const task = pdfjsLib.getDocument({ data: new Uint8Array(await readFile(file)) });
  const pdf = await task.promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str).join(' '));
  }
  return pages.join(' ').replace(/\s+/g, ' ').trim();
}

const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const month = { january: 0, jan: 0, janeiro: 0, janeiro: 0, enero: 0, ene: 0, february: 1, feb: 1, fevereiro: 1, fev: 1, febrero: 1, march: 2, mar: 2, marco: 2, abril: 3, abr: 3, april: 3, maio: 4, may: 4, mayo: 4, junho: 5, jun: 5, june: 5, junio: 5, julho: 6, jul: 6, july: 6, julio: 6, agosto: 7, ago: 7, august: 7, aug: 7, setembro: 8, set: 8, september: 8, sep: 8, octubre: 9, oct: 9, outubro: 9, novembro: 10, nov: 10, november: 10, dezembro: 11, dez: 11, december: 11, dec: 11 };
const monthLabel = [['jan.', 'ene.', 'Jan'], ['fev.', 'feb.', 'Feb'], ['mar.', 'mar.', 'Mar'], ['abr.', 'abr.', 'Apr'], ['mai.', 'may.', 'May'], ['jun.', 'jun.', 'Jun'], ['jul.', 'jul.', 'Jul'], ['ago.', 'ago.', 'Aug'], ['set.', 'sept.', 'Sep'], ['out.', 'oct.', 'Oct'], ['nov.', 'nov.', 'Nov'], ['dez.', 'dic.', 'Dec']];

function localizedDate(match, language) {
  const index = { pt: 0, es: 1, en: 2 }[language];
  const start = month[normalize(match[1])];
  const end = match[4] ? month[normalize(match[4])] : null;
  const current = match[3] ? (language === 'pt' ? 'Atual' : language === 'es' ? 'Actual' : 'Present') : null;
  return `${monthLabel[start][index]} ${match[2]} — ${current ?? `${monthLabel[end][index]} ${match[5]}`}`;
}

function applyPdfProfile(profile, text) {
  const name = text.match(/(?:Contato|Contact)\s+([A-ZÀ-Ý][\p{L}'-]+(?:\s+[A-ZÀ-Ý][\p{L}'-]+){1,3})\s+[A-ZÀ-Ý][\p{L}'-]+,\s+[A-ZÀ-Ý]/u);
  if (name) profile.name = name[1];

  const email = text.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/)?.[0];
  const phone = text.match(/\+?\d[\d\s()-]{7,}\d/)?.[0]?.trim();
  const linkedin = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-]+/i)?.[0]?.replace(/^https?:\/\/(www\.)?/i, '');
  const countries = 'Paraguay|Brasil|Brazil|Argentina|Uruguay|Chile|Peru|Bolivia|Colombia|Mexico|Estados Unidos|United States|Spain|España|Espanha|Portugal|United Kingdom|UK';
  const profileStart = text.indexOf(profile.name);
  const profileEnd = text.search(/\b(?:Resumo|About|Acerca de)\b/i);
  const profileBlock = profileStart >= 0 && profileEnd > profileStart ? text.slice(profileStart, profileEnd) : '';
  const currentLocation = profileBlock.match(new RegExp(`(?:Developer|Engineer|Designer|Manager|Consultant|Desenvolvedor|Engenheiro)\\s+([A-ZÀ-Ý][\\p{L}' -]*,\\s*[\\p{L}À-ÿ' -]+,\\s*(?:${countries}))`, 'u'))?.[1];
  const contactBlock = text.match(/(?:Contato|Contact)\s+(.+?)\s+\+?\d/);
  let location = currentLocation ?? contactBlock?.[1]?.trim() ?? '';
  if (location.startsWith(profile.name)) location = location.slice(profile.name.length).trim();
  if (!new RegExp(`,\\s*(?:${countries})$`, 'i').test(location)) location = '';
  profile.contact = [location || profile.contact[0], phone || profile.contact[1], email || profile.contact[2], linkedin || profile.contact[3], 'github.com/luisrpavanello'].filter(Boolean);

  // LinkedIn's About text is useful source material, but is intentionally not
  // copied into the resume. The resume summary is a short, curated statement
  // authored in Resume_Luis_Pavanello.html; importing it verbatim makes a
  // one-page CV verbose and can introduce duplicated or stale claims.

  profile.jobs.forEach((job) => {
    const at = normalize(text).indexOf(normalize(job[1]));
    if (at < 0) return;
    const snippet = text.slice(at, at + 450);
    const range = snippet.match(/([A-Za-zçáéíóúñ]+)\s+(?:de\s+)?(\d{4})\s*[-–]\s*(?:(Present|Atual|Actual)|([A-Za-zçáéíóúñ]+)\s+(?:de\s+)?(\d{4}))/i);
    if (range) job[0] = ['pt', 'es', 'en'].map((language) => localizedDate(range, language)).join('|');
  });
}

function pick(value, language = 'en') {
  return value.split('|')[{ pt: 0, es: 1, en: 2 }[language]];
}

function portfolioData(profile, contractProjects, syncedAt) {
  const contactByKind = {
    location: profile.contact.find((item) => /,\s*(?:Paraguay|Brasil|Brazil|Argentina|Uruguay|Chile|Peru|Bolivia|Colombia|Mexico|Estados Unidos|United States|Spain|España|Espanha|Portugal|United Kingdom|UK)$/i.test(item)) ?? '',
    phone: profile.contact.find((item) => /^\+?\d/.test(item)) ?? '',
    email: profile.contact.find((item) => item.includes('@')) ?? '',
    linkedin: profile.contact.find((item) => item.includes('linkedin.com')) ?? '',
    github: 'github.com/luisrpavanello'
  };
  return {
    name: profile.name,
    role: profile.role.en,
    summary: profile.summary.en,
    intro: profile.summary.en.match(/^.*?[.!?](?:\s|$)/)?.[0]?.trim() ?? profile.summary.en,
    heroSummary: 'Full Stack Developer and independent technology consultant with 9+ years of experience building scalable products across education, fintech, and software. Focused on backend architecture, API integrations, and maintainable full-stack delivery.',
    about: 'Full Stack Developer and independent technology consultant with 9+ years of experience building scalable web products across education, fintech, and software. I specialize in backend architecture, database optimization, API integrations, and maintainable full-stack delivery with PHP/Laravel, Python/Django, React, Node.js, and TypeScript. I have also supported international clients through remote technology consulting and contributed to AI evaluation and training work for coding agents and code-editing models. My approach combines technical rigor, pragmatic problem-solving, and clear collaboration to turn complex requirements into reliable products.',
    contacts: contactByKind,
    links: {
      email: `mailto:${contactByKind.email}`,
      linkedin: `https://${contactByKind.linkedin}`,
      github: `https://${contactByKind.github}`
    },
    skills: profile.skills,
    languages: profile.languages.en,
    experience: profile.jobs.map((job) => ({
      period: pick(job[0]),
      company: job[1],
      location: pick(job[2]),
      title: pick(job[3]),
      techStack: pick(job[4]),
      highlights: job.slice(5).map((item) => pick(item))
    })),
    independentProjects: contractProjects.en.map(([title, organization, description]) => ({ title, organization, description })),
    education: {
      title: profile.education.en[0],
      institution: profile.education.en[1],
      period: profile.education.en[2]
    },
    certifications: profile.certifications.map(([title, issuerAndDate]) => {
      const [issuer, ...date] = issuerAndDate.split(' · ');
      return { title, issuer, date: date.join(' · ') };
    }),
    syncedAt
  };
}

const source = await readFile(resumeFile, 'utf8');
const profile = readObjectLiteral(source, 'p');
profile.summary = readObjectLiteral(source, 'professionalSummary');
const jobStacks = readObjectLiteral(source, 'jobStacks');
profile.jobs.forEach((job, index) => job.splice(4, 0, jobStacks[index]));
profile.jobs[2][3] = 'Desenvolvedor React Sênior — Full Stack (Django / PERN)|Desarrollador React Senior — Full Stack (Django / PERN)|Senior React Developer — Full Stack (Django / PERN)';
const contractProjects = readObjectLiteral(source, 'contractProjects');
applyPdfProfile(profile, await extractPdfText(pdfFile));
const syncedAt = (await stat(pdfFile)).mtime.toISOString();
const data = portfolioData(profile, contractProjects, syncedAt);
const serialized = JSON.stringify(data, null, 2);

await writeFile(outputFile, `// Generated by scripts/sync-resume-profile.mjs. Do not edit manually.\nexport const resumeProfile = ${serialized} as const;\n\nexport type ResumeProfile = typeof resumeProfile;\n`, 'utf8');
await writeFile(outputJsonFile, `${serialized}\n`, 'utf8');
await copyFile(pdfFile, outputPdfFile);
console.log(`Portfolio profile synchronized from ${resumeFile} and ${pdfFile}.`);
