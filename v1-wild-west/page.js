const fs = require('fs');
const crypto = require('crypto');

function deriveKey(password) {
  return crypto.createHash('sha256').update(password).digest();
}

function encryptFile(inputPath, password) {
  return new Promise((resolve, reject) => {
    const outputPath = inputPath + '.enc';
    const key = deriveKey(password);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    const readStream = fs.createReadStream(inputPath);
    const writeStream = fs.createWriteStream(outputPath);

    writeStream.write(iv);
    readStream.pipe(cipher).pipe(writeStream);
    writeStream.on('finish', () => resolve(outputPath));
    writeStream.on('error', reject);
    readStream.on('error', reject);
  });
}

function decryptFile(inputPath, password) {
  return new Promise((resolve, reject) => {
    const outputPath = inputPath + '.dec';
    const key = deriveKey(password);
    const ivBuf = Buffer.alloc(16);
    const fd = fs.openSync(inputPath, 'r');
    fs.readSync(fd, ivBuf, 0, 16, 0);
    fs.closeSync(fd);

    const decipher = crypto.createDecipheriv('aes-256-cbc', key, ivBuf);
    const readStream = fs.createReadStream(inputPath, { start: 16 });
    const writeStream = fs.createWriteStream(outputPath);

    readStream.pipe(decipher).pipe(writeStream);
    writeStream.on('finish', () => resolve(outputPath));
    writeStream.on('error', reject);
    readStream.on('error', reject);
  });
}

function setStatus(msg, isError = false) {
  const el = document.getElementById('status');
  el.textContent = msg;
  el.className = isError ? 'error' : 'success';
}

document.getElementById('encryptBtn').addEventListener('click', async () => {
  const file = document.getElementById('fileInput').files[0];
  const password = document.getElementById('password').value;
  if (!file || !password) return setStatus('Select a file and enter a password.', true);
  try {
    const out = await encryptFile(file.path, password);
    setStatus('Encrypted → ' + out);
  } catch (e) {
    setStatus('Error: ' + e.message, true);
  }
});

document.getElementById('decryptBtn').addEventListener('click', async () => {
  const file = document.getElementById('fileInput').files[0];
  const password = document.getElementById('password').value;
  if (!file || !password) return setStatus('Select a file and enter a password.', true);
  try {
    const out = await decryptFile(file.path, password);
    setStatus('Decrypted → ' + out);
  } catch (e) {
    setStatus('Error: ' + e.message, true);
  }
});
