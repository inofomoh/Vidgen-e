
const API_BASE = 'http://localhost:5000'; // Change if needed

// Wallet creation
document.getElementById('create-wallet-btn').onclick = async () => {
  const res = await fetch(API_BASE + '/wallet/create', { method: 'POST' });
  const data = await res.json();
  document.getElementById('public-key').value = data.public_key;
  document.getElementById('private-key').value = data.private_key;
  alert('Wallet created! Copy your keys and keep them safe.');
};

// Sign and send transaction
document.getElementById('sign-and-send-tx-btn').onclick = async () => {
  const sender = document.getElementById('tx-sender').value.trim();
  const recipient = document.getElementById('tx-recipient').value.trim();
  const amount = document.getElementById('tx-amount').value.trim();
  const privPem = document.getElementById('private-key').value.trim();

  if (!sender || !recipient || !amount || !privPem) {
    alert('Please fill all transaction fields and have a private key loaded.');
    return;
  }

  // Use forge to sign message (sender+recipient+amount)
  try {
    const pki = forge.pki;
    const privateKey = pki.privateKeyFromPem(privPem);
    const md = forge.md.sha256.create();
    md.update(sender + recipient + amount, 'utf8');
    const signature = privateKey.sign(md);
    const signatureHex = forge.util.bytesToHex(signature);

    const txPayload = { sender, recipient, amount: parseFloat(amount), signature: signatureHex };

    const res = await fetch(API_BASE + '/transaction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(txPayload),
    });
    const result = await res.json();
    document.getElementById('tx-result').textContent = JSON.stringify(result, null, 2);
  } catch (err) {
    alert('Error signing transaction: ' + err.message);
  }
};

// Mine block
document.getElementById('mine-btn').onclick = async () => {
  const miner_address = document.getElementById('miner-address').value.trim();
  if (!miner_address) {
    alert('Please enter your miner address (public key)');
    return;
  }
  const res = await fetch(API_BASE + '/mine', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ miner_address }),
  });
  const data = await res.json();
  document.getElementById('mine-result').textContent = JSON.stringify(data, null, 2);
};

// Refresh blockchain
document.getElementById('refresh-chain-btn').onclick = async () => {
  const res = await fetch(API_BASE + '/blockchain');
  const data = await res.json();
  document.getElementById('chain-display').textContent = JSON.stringify(data.chain, null, 2);
};

// AI text generation
document.getElementById('ai-generate-btn').onclick = async () => {
  const prompt = document.getElementById('ai-prompt').value.trim();
  if (!prompt) return alert('Enter an AI prompt');
  const res = await fetch(API_BASE + '/ai/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  const data = await res.json();
  document.getElementById('ai-result').textContent = data.result;
};

// AI reasoning
document.getElementById('ai-reason-btn').onclick = async () => {
  const problem = document.getElementById('ai-problem').value.trim();
  if (!problem) return alert('Enter a reasoning problem');
  const res = await fetch(API_BASE + '/ai/reason', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ problem }),
  });
  const data = await res.json();
  document.getElementById('ai-reason-result').textContent = data.result;
};
