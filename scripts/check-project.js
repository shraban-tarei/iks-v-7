'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const required = [
    'src/server.js',
    'public/index.html',
    'public/app.js',
    'public/styles.css',
    'database/schema.sql',
    'database/habitup.sql',
    '.env.example'
];

for (const relative of required) {
    assert.ok(fs.existsSync(path.join(root, relative)), `Missing required project file: ${relative}`);
}

assert.ok(!fs.existsSync(path.join(root, '.env')), 'A live .env file must never be included in a distributable archive.');

for (const file of ['src/server.js', 'public/app.js']) {
    const result = spawnSync(process.execPath, ['--check', path.join(root, file)], {
        encoding: 'utf8'
    });
    assert.equal(result.status, 0, `${file} has a syntax error:\n${result.stderr}`);
}

const server = fs.readFileSync(path.join(root, 'src/server.js'), 'utf8');
const frontend = fs.readFileSync(path.join(root, 'public/app.js'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'public/styles.css'), 'utf8');

assert.match(server, /registrationLimiter/);
assert.match(server, /loginLimiter/);
assert.match(server, /const allowedRegistrationRoles = \['student', 'faculty', 'guest'\]/);
assert.match(server, /ER_DUP_ENTRY/);
assert.match(server, /acceptedUploadTypes/);
assert.match(frontend, /Choose Student, Faculty or Guest/);
assert.match(frontend, /role === 'faculty'/);
assert.match(frontend, /forgotPasswordLink/);
assert.match(frontend, /registrationOtp/);
assert.match(frontend, /resetPhone/);
assert.match(frontend, /password-reset\/request-otp/);
assert.match(server, /auth\/register\/request-otp/);
assert.match(server, /auth\/register\/verify-otp/);
assert.match(server, /email_otp_verifications/);
assert.match(server, /EMAIL_USER/);
assert.match(server, /password-reset\/confirm/);
assert.match(frontend, /resetOtp/);
assert.match(styles, /prefers-reduced-motion/);
assert.match(styles, /:focus-visible/);

console.log('RUIKS project checks passed.');
console.log('Note: these are local structural and syntax checks, not a live database, Cloudinary or deployment integration test.');
