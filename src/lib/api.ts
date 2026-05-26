// This URL will be replaced by the user after deploying GAS
export const GAS_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbxpUVGsR3l9uvwA2FHXdr9imHSQJJYG7j9LSTIKhhtzviEqgI5rvvHZMfnmBkElRf3osg/exec";

export async function fetchWorksheets() {
  try {
    const response = await fetch(GAS_WEBAPP_URL);
    if (!response.ok) throw new Error('Network response was not ok');
    const result = await response.json();
    return result.data || [];
  } catch (error) {
    console.error("Error fetching data:", error);
    return [];
  }
}

export async function saveWorksheet(data, action = 'create') {
  try {
    const response = await fetch(GAS_WEBAPP_URL, {
      method: "POST",
      body: JSON.stringify({ action, data }),
    });
    return await response.json();
  } catch (error) {
    console.error("Error saving data:", error);
    return { status: "error", message: error.toString() };
  }
}

export async function deleteWorksheet(code) {
  try {
    const response = await fetch(GAS_WEBAPP_URL, {
      method: "POST",
      body: JSON.stringify({ action: 'delete', data: { code } }),
    });
    return await response.json();
  } catch (error) {
    console.error("Error deleting data:", error);
    return { status: "error", message: error.toString() };
  }
}
