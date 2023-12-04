import fs from 'fs';
import process from 'process';

const cwd = process.cwd();

const version = process.argv[3];

console.log('current working directory', cwd);

const indexFile = fs.readFileSync(`${cwd}/temp/index.html`, 'utf8');

const newIndexFile = indexFile.replace(
  '<!-- latest_versions -->',
  `<li><a href="versions/v${version}">Version ${version}</a></li>
      <!-- latest_versions -->`,
);

fs.writeFileSync(`${cwd}/temp/index.html`, newIndexFile);
