export type EmptyObject = Record<string, never>;

export type EmptyArray = readonly never[];

export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;

export interface NameFields {
  first_name: string;
  last_name: string;
}

export interface UserInfo 
  extends NameFields {
  id: number;
  username: string;
  email: string;
  full_name: string;
  avatar?: string | null;
  bio?: string | null;
}
