import { getStore } from "@netlify/blobs";

const metadataStore = getStore("studyvault-metadata");
const fileStore = getStore("studyvault-files");
const MAX_UPLOAD_SIZE = 4 * 1024 * 1024;

function normalizeText(value) {
  return String(value || "").trim();
}

function filePrefix(userId) {
  return `users/${userId}/files/`;
}

function contentKey(userId, fileId) {
  return `users/${userId}/binary/${fileId}`;
}

function metadataKey(userId, fileId) {
  return `${filePrefix(userId)}${fileId}.json`;
}

function canPreview(mimeType) {
  return Boolean(
    mimeType &&
      (mimeType.startsWith("image/") ||
        mimeType.startsWith("text/") ||
        mimeType === "application/pdf")
  );
}

export async function listUserFiles(userId) {
  const { blobs } = await metadataStore.list({ prefix: filePrefix(userId) });
  const records = await Promise.all(
    blobs.map(async (entry) => metadataStore.get(entry.key, { type: "json" }))
  );

  return records
    .filter(Boolean)
    .sort((left, right) => new Date(right.uploadedAt) - new Date(left.uploadedAt));
}

export async function createUserFile(userId, formData) {
  const title = normalizeText(formData.get("title"));
  const subject = normalizeText(formData.get("subject"));
  const examType = normalizeText(formData.get("examType"));
  const notes = normalizeText(formData.get("notes"));
  const tags = normalizeText(formData.get("tags"))
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  const studyFile = formData.get("studyFile");

  if (!title || !subject || !examType) {
    throw new Error("Title, subject, and exam type are required.");
  }

  if (!(studyFile instanceof File)) {
    throw new Error("Please choose a file to upload.");
  }

  if (studyFile.size === 0) {
    throw new Error("The selected file is empty.");
  }

  if (studyFile.size > MAX_UPLOAD_SIZE) {
    throw new Error("Please upload a file smaller than 4 MB for this Netlify setup.");
  }

  const id = crypto.randomUUID();
  const uploadedAt = new Date().toISOString();
  const binaryKey = contentKey(userId, id);

  await fileStore.set(binaryKey, studyFile, {
    metadata: {
      originalName: studyFile.name
    }
  });

  const record = {
    id,
    title,
    subject,
    examType,
    tags,
    notes,
    originalName: studyFile.name,
    mimeType: studyFile.type || "application/octet-stream",
    sizeBytes: studyFile.size,
    uploadedAt,
    binaryKey,
    canPreview: canPreview(studyFile.type || "")
  };

  await metadataStore.setJSON(metadataKey(userId, id), record);
  return record;
}

export async function getUserFile(userId, fileId) {
  const record = await metadataStore.get(metadataKey(userId, fileId), { type: "json" });
  return record || null;
}

export async function deleteUserFile(userId, fileId) {
  const record = await getUserFile(userId, fileId);
  if (!record) return false;

  await Promise.all([
    metadataStore.delete(metadataKey(userId, fileId)),
    fileStore.delete(record.binaryKey)
  ]);

  return true;
}

export async function getUserFileContent(userId, fileId) {
  const record = await getUserFile(userId, fileId);
  if (!record) return null;

  const blob = await fileStore.get(record.binaryKey, { type: "blob" });
  if (!blob) return null;

  return { record, blob };
}
