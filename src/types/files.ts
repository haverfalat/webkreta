export interface Download {
  bytes: Uint8Array;
  contentType: string;
  filename: string | null;
}
