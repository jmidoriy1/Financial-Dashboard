import { exec } from 'child_process';
import fs from 'fs';

exec('npm run build', (error, stdout, stderr) => {
    const output = `STDOUT:\n${stdout}\n\nSTDERR:\n${stderr}\n\nERROR:\n${error ? error.message : ''}`;
    fs.writeFileSync('build_debug.log', output);
    console.log('Build finished. Log written to build_debug.log');
});
