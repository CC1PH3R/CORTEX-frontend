const ts = require('typescript');
const path = require('path');

const configPath = ts.findConfigFile('./', ts.sys.fileExists, 'tsconfig.app.json');
if (!configPath) {
  console.error('Could not find tsconfig.app.json');
  process.exit(1);
}

const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
const parsedConfig = ts.parseJsonConfigFileContent(configFile.config, ts.sys, path.dirname(configPath));

const program = ts.createProgram(parsedConfig.fileNames, parsedConfig.options);
const diagnostics = ts.getPreEmitDiagnostics(program);

const errorsByFile = {};
diagnostics.forEach(d => {
  if (d.file) {
    const fileName = path.relative(process.cwd(), d.file.fileName);
    if (!errorsByFile[fileName]) errorsByFile[fileName] = [];
    const { line } = d.file.getLineAndCharacterOfPosition(d.start);
    const message = ts.flattenDiagnosticMessageText(d.messageText, '\n');
    errorsByFile[fileName].push(`  L${line + 1}: ${message}`);
  }
});

const sortedFiles = Object.entries(errorsByFile).sort((a, b) => b[1].length - a[1].length);
let total = 0;
sortedFiles.forEach(([file, errors]) => {
  console.log(`\n${file} (${errors.length} errors):`);
  errors.forEach(e => console.log(e));
  total += errors.length;
});

console.log(`\nTotal errors: ${total}`);
