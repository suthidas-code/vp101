const SHEET_ID = '1PZ8Uk2WuEHvFpGgl7gTOmyjCW3HXQ8Qb1QcGezd2QFE';
const DRIVE_FOLDER_ID = '1OINowPQPbI2nNOufoK6cvTQqpO-iKLGg';

function doGet(e) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
  const data = sheet.getDataRange().getValues();
  
  if (data.length <= 1) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'success', data: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const headers = data[0];
  const rows = data.slice(1);
  
  const result = rows.map(row => {
    let obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });

  return ContentService.createTextOutput(JSON.stringify({ status: 'success', data: result }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const params = JSON.parse(e.postData.contents);
    const action = params.action;

    if (action === 'create') {
      return handleCreate(params.data);
    } else if (action === 'update') {
      return handleUpdate(params.data);
    } else if (action === 'delete') {
      return handleDelete(params.data);
    } else {
      return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Invalid action' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function generateWorksheetCode(sheet) {
  const data = sheet.getDataRange().getValues();
  let maxNum = 0;
  for (let i = 1; i < data.length; i++) {
    const code = data[i][0];
    if (code && code.startsWith('VP-')) {
      const numStr = code.replace('VP-', '');
      const num = parseInt(numStr, 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  const nextNum = maxNum + 1;
  return 'VP-' + nextNum.toString().padStart(4, '0');
}

function uploadFile(base64Data, filename, folder) {
  if (!base64Data) return "";
  const parts = base64Data.split(',');
  const contentType = parts[0].split(';')[0].split(':')[1];
  const base64 = parts[1];
  
  const blob = Utilities.newBlob(Utilities.base64Decode(base64), contentType, filename);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file.getUrl();
}

function handleCreate(data) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
  const rootFolder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  
  // Setup Headers if sheet is empty
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Code', 'Name', 'SetName', 'SkillGroups', 'Difficulty', 'Details', 'DateAdded',
      'CoverImage1', 'CoverImage2', 'AnswerImage1', 'AnswerImage2',
      'DownloadFile1', 'DownloadFile2', 'FolderID'
    ]);
  }

  const code = generateWorksheetCode(sheet);
  const dateStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyyMMdd");
  const folderName = `${code}-${dateStr}`;
  const subFolder = rootFolder.createFolder(folderName);
  
  const baseFilename = `${code}-${dateStr}`;
  
  const cover1Url = uploadFile(data.coverImage1, `${baseFilename}-cover1`, subFolder);
  const cover2Url = uploadFile(data.coverImage2, `${baseFilename}-cover2`, subFolder);
  const ansImg1Url = uploadFile(data.answerImage1, `${baseFilename}-answer1`, subFolder);
  const ansImg2Url = uploadFile(data.answerImage2, `${baseFilename}-answer2`, subFolder);
  const file1Url = uploadFile(data.downloadFile1, `${baseFilename}-file1`, subFolder);
  const file2Url = uploadFile(data.downloadFile2, `${baseFilename}-file2`, subFolder);

  sheet.appendRow([
    code,
    data.name,
    data.setName || '',
    (data.skillGroups || []).join(','),
    (data.difficulty || []).join(','),
    data.details || '',
    new Date().toISOString(),
    cover1Url,
    cover2Url,
    ansImg1Url,
    ansImg2Url,
    file1Url,
    file2Url,
    subFolder.getId()
  ]);

  return ContentService.createTextOutput(JSON.stringify({ status: 'success', code: code }))
    .setMimeType(ContentService.MimeType.JSON);
}

function handleUpdate(data) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
  const sheetData = sheet.getDataRange().getValues();
  let rowIndex = -1;
  let folderId = "";

  for (let i = 1; i < sheetData.length; i++) {
    if (sheetData[i][0] === data.code) {
      rowIndex = i + 1; // +1 because rows are 1-indexed
      folderId = sheetData[i][13]; // N column is 13th index
      break;
    }
  }

  if (rowIndex === -1) {
    throw new Error("Worksheet not found");
  }

  let subFolder;
  if (folderId) {
    try {
      subFolder = DriveApp.getFolderById(folderId);
    } catch(e) {}
  }
  
  if (!subFolder) {
    const rootFolder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    const dateStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyyMMdd");
    subFolder = rootFolder.createFolder(`${data.code}-${dateStr}`);
    folderId = subFolder.getId();
    sheet.getRange(rowIndex, 14).setValue(folderId);
  }

  const dateStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyyMMdd");
  const baseFilename = `${data.code}-${dateStr}`;

  // Update logic: if base64 data is provided, upload new file. Otherwise keep existing URL.
  // Data array from frontend should pass existing URLs if no new file is uploaded.
  const cover1Url = data.coverImage1 && data.coverImage1.startsWith('data:') ? uploadFile(data.coverImage1, `${baseFilename}-cover1`, subFolder) : data.coverImage1;
  const cover2Url = data.coverImage2 && data.coverImage2.startsWith('data:') ? uploadFile(data.coverImage2, `${baseFilename}-cover2`, subFolder) : data.coverImage2;
  const ansImg1Url = data.answerImage1 && data.answerImage1.startsWith('data:') ? uploadFile(data.answerImage1, `${baseFilename}-answer1`, subFolder) : data.answerImage1;
  const ansImg2Url = data.answerImage2 && data.answerImage2.startsWith('data:') ? uploadFile(data.answerImage2, `${baseFilename}-answer2`, subFolder) : data.answerImage2;
  const file1Url = data.downloadFile1 && data.downloadFile1.startsWith('data:') ? uploadFile(data.downloadFile1, `${baseFilename}-file1`, subFolder) : data.downloadFile1;
  const file2Url = data.downloadFile2 && data.downloadFile2.startsWith('data:') ? uploadFile(data.downloadFile2, `${baseFilename}-file2`, subFolder) : data.downloadFile2;

  sheet.getRange(rowIndex, 2, 1, 12).setValues([[
    data.name,
    data.setName || '',
    (data.skillGroups || []).join(','),
    (data.difficulty || []).join(','),
    data.details || '',
    sheetData[rowIndex-1][6], // Keep original DateAdded
    cover1Url || '',
    cover2Url || '',
    ansImg1Url || '',
    ansImg2Url || '',
    file1Url || '',
    file2Url || ''
  ]]);

  return ContentService.createTextOutput(JSON.stringify({ status: 'success', code: data.code }))
    .setMimeType(ContentService.MimeType.JSON);
}

function handleDelete(data) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
  const sheetData = sheet.getDataRange().getValues();
  let rowIndex = -1;
  let folderId = "";

  for (let i = 1; i < sheetData.length; i++) {
    if (sheetData[i][0] === data.code) {
      rowIndex = i + 1;
      folderId = sheetData[i][13];
      break;
    }
  }

  if (rowIndex !== -1) {
    sheet.deleteRow(rowIndex);
    if (folderId) {
      try {
        const folder = DriveApp.getFolderById(folderId);
        folder.setTrashed(true);
      } catch(e) {
        // Ignore if folder not found
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Worksheet not found' }))
    .setMimeType(ContentService.MimeType.JSON);
}
