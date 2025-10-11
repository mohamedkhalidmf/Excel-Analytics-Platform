/**
 * Form Persistence Utility
 * Saves and loads form data to/from localStorage to prevent data loss on page refresh
 */

const STORAGE_PREFIX = 'sheetora_form_';

/**
 * Save form data to localStorage
 * @param {string} formName - Unique identifier for the form
 * @param {object} formData - Form data object to save
 */
export const saveFormData = (formName, formData) => {
  try {
    const key = `${STORAGE_PREFIX}${formName}`;
    localStorage.setItem(key, JSON.stringify(formData));
  } catch (error) {
    console.warn('Failed to save form data:', error);
  }
};

/**
 * Load form data from localStorage
 * @param {string} formName - Unique identifier for the form
 * @param {object} defaultData - Default form data if nothing is saved
 * @returns {object} Saved form data or default data
 */
export const loadFormData = (formName, defaultData = {}) => {
  try {
    const key = `${STORAGE_PREFIX}${formName}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      return { ...defaultData, ...JSON.parse(saved) };
    }
  } catch (error) {
    console.warn('Failed to load form data:', error);
  }
  return defaultData;
};

/**
 * Clear saved form data
 * @param {string} formName - Unique identifier for the form
 */
export const clearFormData = (formName) => {
  try {
    const key = `${STORAGE_PREFIX}${formName}`;
    localStorage.removeItem(key);
  } catch (error) {
    console.warn('Failed to clear form data:', error);
  }
};

/**
 * Clear all saved form data
 */
export const clearAllFormData = () => {
  try {
    const keys = Object.keys(localStorage).filter(key => 
      key.startsWith(STORAGE_PREFIX)
    );
    keys.forEach(key => localStorage.removeItem(key));
  } catch (error) {
    console.warn('Failed to clear all form data:', error);
  }
};

/**
 * Get all saved form names
 * @returns {string[]} Array of form names that have saved data
 */
export const getSavedFormNames = () => {
  try {
    return Object.keys(localStorage)
      .filter(key => key.startsWith(STORAGE_PREFIX))
      .map(key => key.replace(STORAGE_PREFIX, ''));
  } catch (error) {
    console.warn('Failed to get saved form names:', error);
    return [];
  }
};

/**
 * Auto-save form data with debouncing
 * @param {string} formName - Unique identifier for the form
 * @param {object} formData - Form data object to save
 * @param {number} delay - Debounce delay in milliseconds (default: 500ms)
 */
export const autoSaveFormData = (() => {
  const timeouts = new Map();
  
  return (formName, formData, delay = 500) => {
    // Clear existing timeout for this form
    if (timeouts.has(formName)) {
      clearTimeout(timeouts.get(formName));
    }
    
    // Set new timeout
    const timeoutId = setTimeout(() => {
      saveFormData(formName, formData);
      timeouts.delete(formName);
    }, delay);
    
    timeouts.set(formName, timeoutId);
  };
})();

export default {
  saveFormData,
  loadFormData,
  clearFormData,
  clearAllFormData,
  getSavedFormNames,
  autoSaveFormData
};
