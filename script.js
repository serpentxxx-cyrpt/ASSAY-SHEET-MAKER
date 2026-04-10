// 1. Authentication
(function authenticate() {
    const pass = prompt("SYSTEM ACCESS PASSWORD:");
    if (pass === "JITENDRA") {
        document.body.classList.remove('locked');
        document.getElementById('auth-overlay').style.display = 'none';
        window.scrollTo(0, 0);
    } else {
        alert("ACCESS DENIED.");
        window.location.reload();
    }
})();

// 2. Block Inspect Element
document.onkeydown = (e) => {
    if (e.keyCode == 123 || (e.ctrlKey && e.shiftKey && [73, 67, 74].includes(e.keyCode)) || (e.ctrlKey && e.keyCode == 85)) return false;
};

// 3. Initialize Input List (Rows 3-26)
const listBody = document.getElementById('input-list-body');
for (let i = 3; i <= 26; i++) {
    const tr = document.createElement('tr');
    const guess = (750 + Math.random()).toFixed(1);
    tr.innerHTML = `
        <td style="background: #f3f4f6;">${i}</td>
        <td><input type="text" id="sn_${i}" class="cell-input" placeholder="--" oninput="handleAutoIncrement(${i})"></td>
        <td><input type="number" step="0.001" id="m1_${i}" class="cell-input" placeholder="M1"></td>
        <td><input type="number" step="0.1" id="fr_${i}" class="cell-input input-guess" value="${guess}" onclick="markManual(this)" oninput="handleFRChange(this)" data-manual="false"></td>
    `;
    listBody.appendChild(tr);
}

function handleAutoIncrement(index) {
    const currentInput = document.getElementById(`sn_${index}`);
    const val = parseInt(currentInput.value);
    if (!isNaN(val)) {
        let cur = val;
        for (let i = index + 1; i <= 26; i++) {
            cur++;
            document.getElementById(`sn_${i}`).value = cur;
        }
    }
}

function markManual(el) {
    if (el.dataset.manual === "false") {
        el.classList.replace('input-guess', 'input-manual');
        el.dataset.manual = "true";
    }
}

function handleFRChange(el) {
    if (el.value.trim() === "") {
        el.classList.replace('input-manual', 'input-guess');
        el.dataset.manual = "false";
    } else markManual(el);
}

// 4. Global Data Extraction & Math
function generateSheet() {
    const fireNo = document.getElementById('in-fireNo').value;
    const date = document.getElementById('in-date').value;
    const silver = document.getElementById('in-silver').value;
    const cu = document.getElementById('in-cu').value;
    const lead = document.getElementById('in-lead').value;

    const cg1 = parseFloat(document.getElementById('in-cg1').value) || 0;
    const cg2 = parseFloat(document.getElementById('in-cg2').value) || 0;
    const cg3 = parseFloat(document.getElementById('in-cg3').value) || 0;
    const cg4 = parseFloat(document.getElementById('in-cg4').value) || 0;

    const deltaTotal = (cg1 + cg2) - (cg3 + cg4);
    const deltaAvg = deltaTotal / 2;

    document.getElementById('out-fireNo').innerText = fireNo;
    document.getElementById('out-date').innerText = date ? new Date(date).toLocaleDateString('en-GB') : "--/--/--";
    document.getElementById('out-delta').innerText = deltaAvg >= 0 ? "+" + deltaAvg.toFixed(3) : deltaAvg.toFixed(3);
    document.getElementById('out-timestamp').innerText = new Date().toLocaleDateString('en-GB');

    const outBody = document.getElementById('out-tableBody');
    outBody.innerHTML = '';

    for (let i = 1; i <= 26; i++) {
        const tr = document.createElement('tr');
        let m1 = 0, m2 = 0, fr = 0, sn = "", rowSilver = "", rowCu = "", rowLead = "";

        if (i <= 2) {
            sn = i === 1 ? "CG-1" : "CG-2";
            m1 = i === 1 ? cg1 : cg2;
            m2 = i === 1 ? cg3 : cg4;
            rowSilver = silver; rowCu = cu; rowLead = lead;
        } else {
            sn = document.getElementById(`sn_${i}`).value || "";
            m1 = parseFloat(document.getElementById(`m1_${i}`).value) || 0;
            const frEl = document.getElementById(`fr_${i}`);
            fr = frEl.dataset.manual === "true" ? parseFloat(frEl.value) : 0;

            if (m1 > 0) {
                rowSilver = silver; rowCu = cu; rowLead = lead;
                if (fr > 0) {
                    if (deltaTotal > 0) m2 = (m1 - deltaTotal) * (fr / 1000);
                    else if (deltaTotal < 0) {
                        const frMod = (i % 2 === 0) ? fr + 0.1 : fr;
                        m2 = (m1 + deltaTotal) * (frMod / 1000);
                    } else m2 = m1 * (fr / 1000);
                }
            }
        }

        tr.innerHTML = `
            <td>${i}</td><td>${sn}</td><td>${m1 ? m1.toFixed(3) : ""}</td><td>${m2 ? parseFloat(m2).toFixed(3) : ""}</td>
            <td>${rowSilver}</td><td>${rowCu}</td><td>${rowLead}</td><td>${fr ? fr.toFixed(1) : ""}</td><td></td><td></td>
        `;
        outBody.appendChild(tr);
    }

    document.getElementById('ui-panel').style.display = 'none';
    document.getElementById('print-area').style.display = 'block';
    document.getElementById('actions-panel').style.display = 'block';
    window.scrollTo(0, 0);
}

function goBack() {
    document.getElementById('ui-panel').style.display = 'block';
    document.getElementById('print-area').style.display = 'none';
    document.getElementById('actions-panel').style.display = 'none';
    window.scrollTo(0, 0);
}

function downloadAsJPG() {
    window.scrollTo(0, 0);
    const area = document.getElementById('print-area');
    const actions = document.getElementById('actions-panel');
    actions.style.display = 'none';

    html2canvas(area, { 
        scale: 3, 
        useCORS: true, 
        backgroundColor: "#fff",
        height: area.scrollHeight + 50,
        windowHeight: area.scrollHeight + 50
    }).then(canvas => {
        const link = document.createElement('a');
        const fldName = document.getElementById('in-jobName').value || 'Assay_Sheet';
        link.download = `${fldName}.jpg`;
        link.href = canvas.toDataURL('image/jpeg', 1.0);
        link.click();
        actions.style.display = 'block';
    });
}

function openGoogleSheet() {
    let tsv = "SL NO\tSAMPLE NO\tM1 (MG)\tM2 (MG)\tSILVER MG\tCU MG\tLEAD GM\tFINENESS\tMEAN\tREMARKS\n";
    document.querySelectorAll('#out-tableBody tr').forEach(row => {
        const rowData = [];
        row.querySelectorAll('td').forEach(td => rowData.push(td.innerText.trim()));
        tsv += rowData.join('\t') + '\n';
    });
    navigator.clipboard.writeText(tsv).then(() => {
        alert("Pasting ready for A1 cell.");
        window.open('https://docs.google.com/spreadsheets/create', '_blank');
    });
}
