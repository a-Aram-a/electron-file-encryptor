const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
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

ipcMain.handle('encrypt-file', (_event, inputPath, password) => {
  return encryptFile(inputPath, password);
});

ipcMain.handle('decrypt-file', (_event, inputPath, password) => {
  return decryptFile(inputPath, password);
});

function createWindow() {
  const win = new BrowserWindow({
    width: 560,
    height: 460,
    webPreferences: {

      // default from Electron 20
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,

      preload: path.join(__dirname, 'preload.js'),
    },
  });
  win.loadFile('index.html');
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
