// --- PRIVATE ADMIN CONFIG ---
const ADMIN_USER = "ridwan";  //  Login Username
const ADMIN_PASS = "202620272028"; //  Secret Password (also the encryption key)
// ----------------------------

// 1. AUTHENTICATION
function validateLogin() {
    const userIn = document.getElementById('user-input').value.trim();
    const passIn = document.getElementById('pass-input').value.trim();
    const errorMsg = document.getElementById('login-error');

    if (userIn === ADMIN_USER && passIn === ADMIN_PASS) {
        document.getElementById('login-overlay').style.display = 'none';
        document.getElementById('main-content').classList.remove('hidden');
        sessionStorage.setItem('medi_auth', 'true');
    } else {
        errorMsg.classList.remove('hidden');
        if(navigator.vibrate) navigator.vibrate(200);
    }
}

function logout() {
    sessionStorage.removeItem('medi_auth');
    location.reload();
}

// 2. SECURE DBMS (AES-256)
function getDB() {
    const encryptedData = localStorage.getItem('medi_db_secure_v4');
    if (!encryptedData) return [];
    try {
        const bytes = CryptoJS.AES.decrypt(encryptedData, ADMIN_PASS);
        const decryptedText = bytes.toString(CryptoJS.enc.Utf8);
        return JSON.parse(decryptedText);
    } catch (e) {
        console.error("Encryption Mismatch");
        return [];
    }
}

function saveDB(dbArray) {
    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(dbArray), ADMIN_PASS).toString();
    localStorage.setItem('medi_db_secure_v4', encrypted);
}

// 3. APP LOGIC
function showTab(tab) {
    document.querySelectorAll('section').forEach(s => s.classList.add('hidden'));
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    document.getElementById('tab-' + tab).classList.remove('hidden');
    if(document.getElementById('btn-' + tab)) document.getElementById('btn-' + tab).classList.add('active');
    if (tab === 'records') renderDatabase();
}

function saveNewPatient() {
    const p = {
        id: document.getElementById('reg-id').value.toUpperCase().trim(),
        name: document.getElementById('reg-name').value,
        dob: document.getElementById('reg-dob').value,
        location: document.getElementById('reg-location').value,
        father: document.getElementById('reg-father').value,
        mother: document.getElementById('reg-mother').value,
        blood: document.getElementById('reg-blood').value,
        allergies: document.getElementById('reg-allergies').value,
        heart: document.getElementById('reg-heart').value,
        history: document.getElementById('reg-history').value
    };

    if (!p.id || !p.name) return alert("Error: Patient ID and Name are mandatory.");
    
    let db = getDB();
    db.push(p);
    saveDB(db);
    alert("🔒 Patient Record Encrypted & Stored Successfully.");
    showTab('records');
}

function searchPatient(scannedID = null) {
    const query = scannedID || document.getElementById('manual-search').value.toUpperCase().trim();
    const db = getDB();
    const patient = db.find(p => p.id === query);
    
    if (patient) {
        showTab('profile');
        document.getElementById('view-name').innerText = patient.name;
        document.getElementById('view-id').innerText = "ID: " + patient.id;
        document.getElementById('view-dob').innerText = patient.dob || "Not Provided";
        document.getElementById('view-location').innerText = patient.location || "Not Provided";
        document.getElementById('view-father').innerText = patient.father || "Not Provided";
        document.getElementById('view-mother').innerText = patient.mother || "Not Provided";
        document.getElementById('view-blood').innerText = patient.blood || "N/A";
        document.getElementById('view-allergies').innerText = patient.allergies || "None Reported";
        document.getElementById('view-heart').innerText = patient.heart || "No Reported History";
        document.getElementById('view-history').innerText = patient.history || "No additional notes.";
    } else {
        alert("Patient Record Not Found.");
    }
}

function renderDatabase() {
    const db = getDB();
    const container = document.getElementById('db-list');
    container.innerHTML = db.length ? '' : '<p style="text-align:center; padding:20px;">Database is Empty.</p>';
    
    db.forEach(p => {
        const item = document.createElement('div');
        item.className = "card";
        item.style.cursor = "pointer";
        item.innerHTML = `<strong>${p.name}</strong> <span class="badge" style="float:right">${p.id}</span><br><small>Blood: ${p.blood}</small>`;
        item.onclick = () => searchPatient(p.id);
        container.appendChild(item);
    });
}

// 4. SCANNER
const scanner = new Html5QrcodeScanner("reader", { fps: 10, qrbox: 250 });
scanner.render((text) => searchPatient(text));

// Auto-Login Check
if (sessionStorage.getItem('medi_auth') === 'true') {
    document.getElementById('login-overlay').style.display = 'none';
    document.getElementById('main-content').classList.remove('hidden');
}