export type DataSource = "BMKG" | "KRL" | "TransJakarta";

export interface PublicDataResponse<T> {
  success: true;
  source: DataSource;
  fetchedAt: string;
  data: T;
}
