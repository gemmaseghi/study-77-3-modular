export const textStorageRevision = 'single-line-plus-original-json-v1';

export const prepareTextForStorage = (data) => {
  const result = {
    ...data,
    text_storage_revision: textStorageRevision
  };

  Object.keys(data).forEach((key) => {
    const value = data[key];

    // Leave numbers, booleans and ordinary single-line text unchanged.
    if (typeof value !== 'string' || !/[\r\n\t\u2028\u2029]/.test(value)) {
      return;
    }

    const originalKey = key + '_original_json';

    if (Object.prototype.hasOwnProperty.call(data, originalKey)) {
      throw new Error(
        'Reserved text-storage field already exists: ' + originalKey
      );
    }

    // Preserve the original text with escaped line breaks and tabs.
    result[originalKey] = JSON.stringify(value)
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');

    // Make the main response column readable on one line.
    result[key] = value
      .replace(/\r\n|\r|\n|\u2028|\u2029/g, ' | ')
      .replace(/\t/g, ' ');
  });

  return result;
};
