export interface ItemContentResource {
  body: Buffer;
  headers: {
    "Content-Disposition": string;
    "Content-Type": string;
    "X-Content-Type-Options": "nosniff";
  };
}
