export type MediaPresignedUrlData = {
  uploadUrl: string;
  storageKey: string;
};

export type MediaActionError = {
  code: "VALIDATION_FAILED" | "UNAUTHORIZED" | "SERVICE_UNAVAILABLE" | "MEDIA_ALREADY_EXISTS";
  message: string;
  details?: Array<{
    field: string;
    reason: string;
  }>;
};

export type MediaPresignedUrlActionResult =
  | {
      ok: true;
      data: MediaPresignedUrlData;
    }
  | {
      ok: false;
      error: MediaActionError;
    };

export type MediaRegisterActionResult =
  | {
      ok: true;
      data: MediaRegisterResponseItem[];
    }
  | {
      ok: false;
      error: MediaActionError;
    };

export type MediaStatus = "TEMP" | "ATTACHED";

export type MediaRegisterResponseItem = {
  mediaUuid: string;
  mediaUrl: string;
  status: MediaStatus;
};

export type MediaRegisterResponse = {
  success: true;
  data: MediaRegisterResponseItem[];
  error: null;
};
