export type Rating = "high" | "medium" | "low";
export type Channel = "dm" | "email";
export type MessageType = "first_time" | "follow_up";

export interface Creator {
  id: number;
  name: string;
  instagram_handle: string | null;
  instagram_link: string | null;
  email: string | null;
  followers: number | null;
  engagement_rate: number | null;
  niche: string | null;
  rating: Rating;
  created_at: string;
}

export interface CreatorNote {
  id: number;
  creator_id: number;
  note: string;
  created_at: string;
}

export interface OutreachEvent {
  id: number;
  creator_id: number;
  date: string;
  channel: Channel;
  message_type: MessageType;
  responded: 0 | 1;
  response_date: string | null;
  call_booked: 0 | 1;
  call_booked_date: string | null;
  created_at: string;
}

export interface Todo {
  id: number;
  date: string;
  creator_id: number;
  message_type: MessageType;
  channel: Channel;
  done: 0 | 1;
  outreach_event_id: number | null;
  created_at: string;
}

export interface CreatorWithStats extends Creator {
  total_outreach: number;
  total_responses: number;
  total_calls_booked: number;
  last_outreach_date: string | null;
}

export interface TodoWithCreator extends Todo {
  creator_name: string;
  instagram_handle: string | null;
  rating: Rating;
}

export interface DayStat {
  date: string;
  sent: number;
  responses: number;
  calls_booked: number;
}

export interface Totals {
  total_sent: number;
  total_responses: number;
  total_calls_booked: number;
  response_rate: number;
  booking_rate: number;
}
