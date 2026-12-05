// =========================================================
// BOSCH Assistant – wireframe demo behavior
// 1. Open/close the sidebar on phones
// 2. Pick a photo and show a preview
// 3. Send a message and get a canned "Search response" reply
// =========================================================

// ---------- Element references ----------
const sidebar      = document.getElementById('sidebar');
const backdrop     = document.getElementById('backdrop');
const openBtn      = document.getElementById('openSidebar');
const closeBtn     = document.getElementById('closeSidebar');

const messages     = document.getElementById('messages');
const form         = document.getElementById('chatForm');
const input        = document.getElementById('msgInput');

const fileInput    = document.getElementById('fileInput');
const preview      = document.getElementById('attachPreview');
const previewImg   = document.getElementById('previewImg');
const attachName   = document.getElementById('attachName');
const removeAttach = document.getElementById('removeAttach');

let attachedPhotoUrl = null;   // the photo waiting to be sent, if any

// Equipment lookup passes context in the URL so this works without a server.
// Treat query parameters as untrusted text, never as markup.
const lookupParams = new URLSearchParams(window.location.search);
const lookupSerial = (lookupParams.get('serial') || '').slice(0, 200);
const lookupModel = (lookupParams.get('model') || '').slice(0, 100);
const lookupFamily = (lookupParams.get('family') || '').slice(0, 40);
const equipmentContext = lookupSerial ? {
  serial: lookupSerial,
  model: lookupModel,
  family: lookupFamily,
} : null;

if (equipmentContext) {
  messages.replaceChildren();
  const description = equipmentContext.model
    ? equipmentContext.model + ' · ' + equipmentContext.family + ' · Serial: ' + equipmentContext.serial
    : 'Unidentified equipment · Serial: ' + equipmentContext.serial;
  addMessage('bot', description + (lookupParams.get('sample') === '1' ? ' · Sample data' : ''));
  addMessage('bot', equipmentContext.model
    ? 'What would you like to know about this equipment? You can ask about manuals, parts, or warranty.'
    : 'Let’s identify this unit. Send the model number or a clear photo of the nameplate.');
  input.placeholder = equipmentContext.model ? 'Ask about ' + equipmentContext.model + '…' : 'Add a model number or attach a nameplate photo…';
}

// ---------- 1. Sidebar (phone) ----------
function openSidebar() {
  sidebar.classList.add('open');
  backdrop.classList.add('show');
}
function closeSidebar() {
  sidebar.classList.remove('open');
  backdrop.classList.remove('show');
}
openBtn.addEventListener('click', openSidebar);
closeBtn.addEventListener('click', closeSidebar);
backdrop.addEventListener('click', closeSidebar);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSidebar();
});

// ---------- 2. Photo upload + preview ----------
fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (!file) return;
  attachedPhotoUrl = URL.createObjectURL(file);
  previewImg.src = attachedPhotoUrl;
  attachName.textContent = file.name;
  preview.hidden = false;
});

function clearAttachment() {
  attachedPhotoUrl = null;
  fileInput.value = '';
  preview.hidden = true;
}
removeAttach.addEventListener('click', clearAttachment);

// ---------- 3. Sending messages ----------

// Build one message row and add it to the chat
function addMessage(sender, text, photoUrl) {
  const row = document.createElement('div');
  row.className = 'msg ' + sender;

  if (sender === 'bot') {
    const avatar = document.createElement('div');
    avatar.className = 'bot-avatar';
    avatar.textContent = 'B';
    row.appendChild(avatar);
  }

  const bubble = document.createElement('div');
  bubble.className = 'bubble';

  if (photoUrl) {
    const img = document.createElement('img');
    img.src = photoUrl;
    img.alt = 'Attached photo';
    bubble.appendChild(img);
  }
  if (text) {
    bubble.appendChild(document.createTextNode(text)); // textContent = safe from HTML injection
  }

  row.appendChild(bubble);
  messages.appendChild(row);
  messages.scrollTop = messages.scrollHeight;
  return row;
}

// Show "typing..." dots, then replace them with the canned reply
function botReply() {
  const row = addMessage('bot', '');
  const bubble = row.querySelector('.bubble');
  bubble.innerHTML = '<span class="typing"><span></span><span></span><span></span></span>';

  setTimeout(() => {
    bubble.textContent = equipmentContext
      ? (equipmentContext.model
        ? 'For ' + equipmentContext.model + ' (serial ' + equipmentContext.serial + '), which resource would you like to explore: manuals, parts, or warranty?'
        : 'I have serial ' + equipmentContext.serial + '. Please add the equipment model or a nameplate photo to continue identifying the unit.')
      : 'Search response';   // placeholder reply
    messages.scrollTop = messages.scrollHeight;
  }, 900);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text && !attachedPhotoUrl) return;   // nothing to send

  addMessage('user', text, attachedPhotoUrl);
  input.value = '';
  autoGrow();
  clearAttachment();
  botReply();
});

// Enter = send, Shift+Enter = new line
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    form.requestSubmit();
  }
});

// Text box grows with the text (up to the max height set in CSS)
function autoGrow() {
  input.style.height = 'auto';
  input.style.height = input.scrollHeight + 'px';
}
input.addEventListener('input', autoGrow);
