export interface Point {
  x: number;
  y: number;
}

export interface DrawOptions {
  ctx: CanvasRenderingContext2D;
  currentPoint: Point;
  prevPoint: Point | null;
  color: string;
  lineWidth: number;
}

export interface HiggsfieldResponse {
  status: 'queued' | 'in_progress' | 'completed' | 'failed' | 'nsfw';
  request_id: string;
  status_url: string;
  cancel_url: string;
  images?: { url: string }[];
  error?: string;
}

export interface ApiKeys {
  apiKey: string;
  apiSecret: string;
}
