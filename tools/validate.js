/** Checks the data files. Stops the build with a plain explanation if something is wrong. */
const fs = require('fs');
const problems = [];

/** Reads one data file and records a problem if it is not a list. */
function load(name) {
  try {
    const data = JSON.parse(fs.readFileSync(`data/${name}.json`, 'utf8'));
    if (!Array.isArray(data)) throw new Error('the file must contain a list [ ... ]');
    return data;
  } catch (e) {
    problems.push(`data/${name}.json cannot be read: ${e.message}`);
    return [];
  }
}

/** A link must be a full https:// address, or a local path that exists. */
function badLink(value) {
  if (typeof value !== 'string' || !value.trim()) return 'is missing';
  if (/^https?:\/\//.test(value)) {
    try { new URL(value); return /\s/.test(value) ? 'contains a space' : ''; } catch { return 'is not a valid address'; }
  }
  if (/^mailto:/.test(value)) return '';
  return fs.existsSync(value.replace(/^\.?\//, '').split(/[?#]/)[0]) ? '' : `points to a file that does not exist (${value})`;
}

/** True for a real calendar date written as YYYY-MM-DD. */
function validDate(value) {
  const date = new Date(value + 'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** name: [required text fields, required link fields, optional link fields] */
const RULES = {
  blogs: [['file', 'title', 'description', 'date'], [], []],
  projects: [['type', 'title', 'container'], ['url'], ['cover']],
  'featured-projects': [['title', 'description'], ['githubUrl', 'externalUrl'], ['image', 'frameworks']],
  publications: [['name'], ['url'], []],
  career: [['title', 'period'], [], ['url']],
  certificates: [['title', 'imageAlt'], ['imagePath', 'certificateUrl'], []],
  social: [['alt'], ['url', 'icon'], []],
};

for (const [name, [texts, links, optional]] of Object.entries(RULES)) {
  load(name).forEach((entry, i) => {
    const where = `data/${name}.json, entry ${i + 1}${entry.title ? ` ("${entry.title}")` : ''}`;
    texts.forEach((field) => {
      if (typeof entry[field] !== 'string' || !entry[field].trim()) problems.push(`${where}: "${field}" is missing`);
    });
    [...links, ...optional.filter((field) => entry[field])].forEach((field) => {
      const reason = badLink(entry[field]);
      if (reason) problems.push(`${where}: "${field}" ${reason}`);
    });
    if (name === 'blogs') {
      if (entry.date && !validDate(entry.date)) problems.push(`${where}: "date" must be a real date written as YYYY-MM-DD, not "${entry.date}"`);
      if (entry.file && !fs.existsSync('data/blogs/' + entry.file)) problems.push(`${where}: data/blogs/${entry.file} does not exist`);
      if (!Array.isArray(entry.tags)) problems.push(`${where}: "tags" must be a list`);
      const s = entry.series;
      if (s && !(s.name && s.part >= 1 && s.part <= s.total)) problems.push(`${where}: "series" needs a name and a part between 1 and total`);
    }
    if (name === 'projects') {
      if (!['Project', 'Dataset'].includes(entry.type)) problems.push(`${where}: "type" must be "Project" or "Dataset"`);
      if (!Array.isArray(entry.tags) || !entry.tags.length) problems.push(`${where}: "tags" needs at least one tag`);
    }
  });
}

if (problems.length) {
  console.error(`Data check failed (${problems.length}):\n - ${problems.join('\n - ')}`);
  process.exit(1);
}
console.log('Data check passed');
