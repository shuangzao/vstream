export interface Report {
  id: string;
  reporterId: string;
  videoId: string | null;
  reason: string;
  status: string;
}
