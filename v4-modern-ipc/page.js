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
    const out = await window.api.encryptFile(file.path, password);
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
    const out = await window.api.decryptFile(file.path, password);
    setStatus('Decrypted → ' + out);
  } catch (e) {
    setStatus('Error: ' + e.message, true);
  }
});
