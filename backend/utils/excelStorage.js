const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');

const PENDING_FILE = path.join(__dirname, '..', 'data', 'pending.json');

function loadPending() {
    if (!fs.existsSync(PENDING_FILE)) return [];
    try { return JSON.parse(fs.readFileSync(PENDING_FILE, 'utf8')); }
    catch { return []; }
}

function savePending(queue) {
    if (!fs.existsSync(path.dirname(PENDING_FILE))) {
        fs.mkdirSync(path.dirname(PENDING_FILE), { recursive: true });
    }
    fs.writeFileSync(PENDING_FILE, JSON.stringify(queue, null, 2));
}

function clearPending() {
    if (fs.existsSync(PENDING_FILE)) fs.unlinkSync(PENDING_FILE);
}

const DATA_DIR = path.join(__dirname, '..', 'data');
const EXCEL_FILE = path.join(DATA_DIR, 'submissions.xlsx');

const SHEETS = {
    Contact: {
        name: 'Contacts',
        columns: [
            { header: 'ID', key: '_id', width: 26 },
            { header: 'Name', key: 'name', width: 20 },
            { header: 'Email', key: 'email', width: 28 },
            { header: 'Subject', key: 'subject', width: 30 },
            { header: 'Message', key: 'message', width: 50 },
            { header: 'Created At', key: 'createdAt', width: 22 },
        ],
    },
    'Web Project': {
        name: 'Web Projects',
        columns: [
            { header: 'ID', key: '_id', width: 26 },
            { header: 'Name', key: 'name', width: 20 },
            { header: 'Company', key: 'company', width: 22 },
            { header: 'Email', key: 'email', width: 28 },
            { header: 'Mobile', key: 'mobile', width: 16 },
            { header: 'Address', key: 'address', width: 30 },
            { header: 'Budget', key: 'budget', width: 16 },
            { header: 'Deadline', key: 'deadline', width: 16 },
            { header: 'URL Idea', key: 'urlIdea', width: 20 },
            { header: 'Hosting', key: 'hosting', width: 14 },
            { header: 'Hosting Provider', key: 'hostingProvider', width: 20 },
            { header: 'Buy Domain', key: 'buyDomain', width: 14 },
            { header: 'Domain Name', key: 'domainName', width: 20 },
            { header: 'Reasons', key: 'reasons', width: 30 },
            { header: 'Other Reason', key: 'otherReason', width: 30 },
            { header: 'E-commerce', key: 'ecommerce', width: 14 },
            { header: 'Product Count', key: 'productCount', width: 16 },
            { header: 'Payment Gateways', key: 'paymentGateways', width: 24 },
            { header: 'Training', key: 'training', width: 14 },
            { header: 'Training Type', key: 'trainingType', width: 18 },
            { header: 'Extra Notes', key: 'extra', width: 40 },
            { header: 'Status', key: 'status', width: 12 },
            { header: 'Created At', key: 'createdAt', width: 22 },
        ],
    },
    'Mobile App Project': {
        name: 'Mobile Projects',
        columns: [
            { header: 'ID', key: '_id', width: 26 },
            { header: 'Name', key: 'name', width: 20 },
            { header: 'Company', key: 'company', width: 22 },
            { header: 'Email', key: 'email', width: 28 },
            { header: 'Mobile', key: 'mobile', width: 16 },
            { header: 'Budget', key: 'budget', width: 16 },
            { header: 'Deadline', key: 'deadline', width: 16 },
            { header: 'App Summary', key: 'summary', width: 40 },
            { header: 'App Parts', key: 'parts', width: 30 },
            { header: 'Platforms', key: 'platforms', width: 20 },
            { header: 'Orientation', key: 'orientation', width: 16 },
            { header: 'Target Users', key: 'targetUsers', width: 30 },
            { header: 'Objectives', key: 'objectives', width: 30 },
            { header: 'Phases', key: 'phases', width: 20 },
            { header: 'Free/Paid', key: 'freePaid', width: 14 },
            { header: 'Backend', key: 'backend', width: 16 },
            { header: 'Tech Stack', key: 'tech', width: 20 },
            { header: 'Host', key: 'host', width: 14 },
            { header: 'Host Provider', key: 'hostProvider', width: 20 },
            { header: 'Payment', key: 'payment', width: 14 },
            { header: 'Third Party APIs', key: 'thirdParty', width: 28 },
            { header: 'App Store Launch', key: 'appStoreLaunch', width: 20 },
            { header: 'Maintenance', key: 'maintenance', width: 16 },
            { header: 'Extra Notes', key: 'extra', width: 40 },
            { header: 'Status', key: 'status', width: 12 },
            { header: 'Created At', key: 'createdAt', width: 22 },
        ],
    },
};

const HEADER_STYLE = {
    font: { bold: true, color: { argb: 'FFFFFFFF' } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } },
    alignment: { vertical: 'middle', horizontal: 'center', wrapText: true },
    border: {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
    },
};

const ROW_STYLE = {
    alignment: { vertical: 'middle', wrapText: true },
    border: {
        top: { style: 'thin', color: { argb: 'FFD0D0D0' } },
        left: { style: 'thin', color: { argb: 'FFD0D0D0' } },
        bottom: { style: 'thin', color: { argb: 'FFD0D0D0' } },
        right: { style: 'thin', color: { argb: 'FFD0D0D0' } },
    },
};

async function ensureFile() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    const workbook = new ExcelJS.Workbook();

    if (fs.existsSync(EXCEL_FILE)) {
        await workbook.xlsx.readFile(EXCEL_FILE);
    }

    // Ensure every sheet exists with proper headers
    for (const [, sheetDef] of Object.entries(SHEETS)) {
        let sheet = workbook.getWorksheet(sheetDef.name);
        if (!sheet) {
            sheet = workbook.addWorksheet(sheetDef.name);
            sheet.columns = sheetDef.columns;
            // Style header row
            const headerRow = sheet.getRow(1);
            headerRow.height = 22;
            headerRow.eachCell((cell) => {
                cell.style = HEADER_STYLE;
            });
            headerRow.commit();
        }
    }

    await workbook.xlsx.writeFile(EXCEL_FILE);
    return workbook;
}

async function writeRowToWorkbook(workbook, formType, record) {
    const sheetDef = SHEETS[formType];
    if (!sheetDef) return;

    let sheet = workbook.getWorksheet(sheetDef.name);
    if (!sheet) {
        sheet = workbook.addWorksheet(sheetDef.name);
        sheet.columns = sheetDef.columns;
        const headerRow = sheet.getRow(1);
        headerRow.height = 22;
        headerRow.eachCell((cell) => { cell.style = HEADER_STYLE; });
        headerRow.commit();
    }

    sheet.columns = sheetDef.columns;

    const rowValues = sheetDef.columns.map(col => {
        const val = record[col.key];
        if (Array.isArray(val)) return val.join(', ');
        if (val instanceof Date) return val.toISOString().replace('T', ' ').slice(0, 19);
        if (val !== undefined && val !== null) return String(val);
        return '';
    });

    const newRow = sheet.addRow(rowValues);
    newRow.height = 18;
    const isEven = newRow.number % 2 === 0;
    newRow.eachCell((cell) => {
        cell.style = {
            ...ROW_STYLE,
            fill: isEven
                ? { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F4FA' } }
                : { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } },
        };
    });
    newRow.commit();
}

async function appendToExcel(formType, record) {
    if (!fs.existsSync(path.dirname(EXCEL_FILE))) {
        fs.mkdirSync(path.dirname(EXCEL_FILE), { recursive: true });
    }

    const sheetDef = SHEETS[formType];
    if (!sheetDef) {
        console.warn(`excelStorage: unknown formType "${formType}", skipping.`);
        return;
    }

    // Load any previously pending items + add current one
    const pending = loadPending();
    pending.push({ formType, record });

    try {
        const workbook = new ExcelJS.Workbook();
        if (fs.existsSync(EXCEL_FILE)) {
            await workbook.xlsx.readFile(EXCEL_FILE);
        }

        // Write all pending rows (including the new one)
        for (const item of pending) {
            await writeRowToWorkbook(workbook, item.formType, item.record);
        }

        await workbook.xlsx.writeFile(EXCEL_FILE);

        // Successfully written — clear pending queue
        clearPending();
        if (pending.length > 1) {
            console.log(`✅ Excel: flushed ${pending.length - 1} pending + 1 new row`);
        }
    } catch (err) {
        if (err.code === 'EBUSY') {
            // Excel file is open — save to pending queue, will flush on next submission
            savePending(pending);
            console.warn(`⚠️  Excel file is open in Excel. Submission queued (${pending.length} pending). Will auto-save when Excel is closed.`);
        } else {
            throw err;
        }
    }
}

// Background flush: every 10 seconds, if there are pending items and the file
// is no longer locked (Excel was closed), write them automatically.
async function flushPending() {
    const pending = loadPending();
    if (pending.length === 0) return;

    try {
        const workbook = new ExcelJS.Workbook();
        if (fs.existsSync(EXCEL_FILE)) {
            await workbook.xlsx.readFile(EXCEL_FILE);
        }

        for (const item of pending) {
            await writeRowToWorkbook(workbook, item.formType, item.record);
        }

        await workbook.xlsx.writeFile(EXCEL_FILE);
        clearPending();
        console.log(`✅ Excel: auto-flushed ${pending.length} pending submission(s)`);
    } catch (err) {
        if (err.code !== 'EBUSY') {
            console.error('Excel flush error:', err.message);
        }
        // Still EBUSY → Excel still open, try again in next interval
    }
}

setInterval(flushPending, 10000);

module.exports = { appendToExcel, ensureFile };
